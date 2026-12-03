import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { UserRole, LandlordProfile, LandlordRelationship, LandlordAccountType, KycStatus } from '../types/models';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export type NotificationStatus = 'default' | 'granted' | 'denied' | 'dismissed';

export interface RoleConflict {
  existingRole: UserRole;
  attemptedRole: UserRole;
}

export interface UserSession {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  role_confirmed: boolean;
  phone?: string;
  avatar_url?: string;
  school_id?: string | null;
  onboarding_completed: boolean;
  notification_status: NotificationStatus;
  auth_provider?: 'google' | 'email';
  landlordProfile?: LandlordProfile;
}

export interface StudentProfileUpdate {
  full_name?: string;
  avatar_url?: string;
  school_id?: string | null;
  role_confirmed?: boolean;
  onboarding_completed?: boolean;
  notification_status?: NotificationStatus;
}

export interface LandlordProfileUpdate {
  full_name?: string;
  phone?: string;
  whatsapp_number?: string | null;
  relationship_type?: LandlordRelationship;
  business_name?: string | null;
  owner_name?: string | null;
  authorisation_confirmed?: boolean;
  profile_completed?: boolean;
  declaration_agreed?: boolean;
  onboarding_completed?: boolean;
  account_type?: LandlordAccountType;
  kyc_status?: KycStatus;
  kyc_submitted_at?: string | null;
  kyc_rejection_reason?: string | null;
  notification_status?: NotificationStatus;
}

interface AuthContextType {
  user: UserSession | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  authError: string | null;
  roleConflict: RoleConflict | null;
  clearAuthError: () => void;
  clearRoleConflict: () => void;
  login: (email: string, password: string, role?: UserRole) => Promise<UserSession | null>;
  signup: (
    fullName: string,
    email: string,
    password: string,
    role: UserRole,
    phone?: string,
    extra?: StudentProfileUpdate
  ) => Promise<UserSession | null>;
  signInWithGoogle: (role?: UserRole | null) => Promise<void>;
  confirmInitialRole: (role: 'student' | 'landlord') => Promise<UserSession | null>;
  updateStudentProfile: (updates: StudentProfileUpdate) => Promise<void>;
  updateLandlordProfile: (updates: LandlordProfileUpdate) => Promise<void>;
  logout: () => Promise<void>;
  switchRole: (role: UserRole) => void;
  refreshUserSession: () => Promise<void>;
}

const PUBLIC_SIGNUP_ROLES: UserRole[] = ['student', 'landlord'];

export const sanitizePublicRole = (role?: string | null): UserRole => {
  if (role && (PUBLIC_SIGNUP_ROLES as string[]).includes(role)) {
    return role as UserRole;
  }
  return 'student';
};

const getCachedUserSession = (userId: string): UserSession | null => {
  try {
    const raw = localStorage.getItem('lh_auth_user');
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserSession;
    if (parsed && parsed.id === userId) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserSession | null>(null);
  const syncInFlightRef = useRef<Map<string, Promise<UserSession | null>>>(new Map());
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [roleConflict, setRoleConflict] = useState<RoleConflict | null>(null);

  const clearAuthError = useCallback(() => setAuthError(null), []);
  const clearRoleConflict = useCallback(() => setRoleConflict(null), []);

  const syncSupabaseUser = useCallback(
    async (sbUser: any, isExplicitSignIn = false, attemptedRole?: UserRole | null): Promise<UserSession | null> => {
      const existingSync = syncInFlightRef.current.get(sbUser.id);
      if (existingSync && !isExplicitSignIn && !attemptedRole) {
        return existingSync;
      }

      const runSync = async (): Promise<UserSession | null> => {
      try {
        const pendingRoleRaw = attemptedRole ?? localStorage.getItem('lh_pending_oauth_role');
        const hasPendingRole = Boolean(pendingRoleRaw && (PUBLIC_SIGNUP_ROLES as string[]).includes(pendingRoleRaw));
        const pendingRole = hasPendingRole ? (pendingRoleRaw as UserRole) : null;

        const { data: profile, error: profileError } = await (supabase.from('users') as any)
          .select('*')
          .eq('id', sbUser.id)
          .maybeSingle();

        if (profileError) {
          const cached = getCachedUserSession(sbUser.id);
          if (cached) {
            setUser(cached);
            return cached;
          }
          throw profileError;
        }

        if (profile?.account_status === 'suspended') {
          await supabase.auth.signOut();
          setAuthError('Your account has been suspended. Please contact LodgeHere support.');
          return null;
        }

        // Check for account-role conflict: existing confirmed user attempting to sign in under a different role
        if (profile && pendingRole && profile.role_confirmed !== false && profile.role !== pendingRole) {
          setRoleConflict({
            existingRole: profile.role as UserRole,
            attemptedRole: pendingRole
          });
        } else if (
          profile &&
          pendingRole &&
          profile.role_confirmed === false &&
          !profile.onboarding_completed
        ) {
          const { error: confirmErr } = await (supabase as any).rpc("confirm_initial_account_role", {
            selected_role: pendingRole
          });
          if (!confirmErr) {
            profile.role = pendingRole;
            profile.role_confirmed = true;
          }
        }

        // Authoritative DB role takes precedence; new signups can only receive public roles
        const userRole: UserRole = profile?.role
          ? (profile.role as UserRole)
          : sanitizePublicRole(pendingRole || sbUser.user_metadata?.role);

        const roleConfirmed: boolean =
          profile?.role_confirmed !== undefined
            ? Boolean(profile.role_confirmed)
            : Boolean(pendingRole || sbUser.user_metadata?.role);

        const fullName: string =
          profile?.full_name ||
          sbUser.user_metadata?.full_name ||
          sbUser.user_metadata?.name ||
          sbUser.email?.split('@')[0] ||
          '';

        const avatarUrl: string =
          profile?.avatar_url ||
          sbUser.user_metadata?.avatar_url ||
          sbUser.user_metadata?.picture ||
          '';

        const phone: string | undefined =
          profile?.phone || sbUser.user_metadata?.phone || undefined;

        const savedLocalSchoolId = localStorage.getItem('lh_selected_school_id');
        const schoolId: string | null =
          profile?.school_id ??
          sbUser.user_metadata?.school_id ??
          (isExplicitSignIn && savedLocalSchoolId ? savedLocalSchoolId : null);

        // Determine onboarding completion per role
        const hasStudentCoreProfile = Boolean(fullName.trim() && schoolId);
        let onboardingCompleted: boolean;
        if (userRole === 'admin') {
          onboardingCompleted = true;
        } else if (userRole === 'landlord') {
          onboardingCompleted = profile?.onboarding_completed === true;
        } else {
          onboardingCompleted =
            profile?.onboarding_completed === true ||
            hasStudentCoreProfile ||
            (isExplicitSignIn && Boolean(profile));
        }

        const notificationStatus: NotificationStatus =
          (profile?.notification_status as NotificationStatus) || 'default';

        const providerRaw = sbUser.app_metadata?.provider;
        const authProvider: 'google' | 'email' =
          providerRaw === 'google' ? 'google' : 'email';

        if (!profile) {
          const safeInsertRole = sanitizePublicRole(userRole);
          await (supabase.from('users') as any).upsert({
            id: sbUser.id,
            email: sbUser.email,
            full_name: fullName || sbUser.email?.split('@')[0] || 'User',
            avatar_url: avatarUrl,
            role: safeInsertRole,
            role_confirmed: roleConfirmed,
            school_id: schoolId,
            onboarding_completed: onboardingCompleted,
            notification_status: notificationStatus
          });
        } else if (
          userRole === 'student' &&
          onboardingCompleted &&
          profile.onboarding_completed === false
        ) {
          await (supabase.from('users') as any)
            .update({
              onboarding_completed: true,
              ...(schoolId && !profile.school_id ? { school_id: schoolId } : {})
            })
            .eq('id', sbUser.id);
        }

        let landlordProfile: LandlordProfile | undefined = undefined;
        if (userRole === 'landlord') {
          const { data: lp, error: lpError } = await (supabase.from('landlord_profiles') as any)
            .select('*')
            .eq('user_id', sbUser.id)
            .maybeSingle();

          if (lpError) {
            const cached = getCachedUserSession(sbUser.id);
            if (cached?.landlordProfile) {
              landlordProfile = cached.landlordProfile;
            }
          } else

          if (lp) {
            landlordProfile = {
              id: lp.id,
              user_id: lp.user_id,
              display_name: lp.display_name,
              phone: lp.phone,
              whatsapp_number: lp.whatsapp_number,
              declaration_agreed: lp.declaration_agreed,
              verification_status: lp.verification_status as any,
              relationship_type: lp.relationship_type || 'owner',
              business_name: lp.business_name || null,
              owner_name: lp.owner_name || null,
              authorisation_confirmed: Boolean(lp.authorisation_confirmed),
              profile_completed: Boolean(lp.profile_completed),
              full_name: lp.full_name || lp.display_name || null,
              phone_number: lp.phone_number || lp.phone || null,
              account_type: (lp.account_type as LandlordAccountType) || (lp.relationship_type === 'agent' ? 'agent' : 'individual'),
              kyc_status: (lp.kyc_status as KycStatus) || (lp.verification_status === 'verified' ? 'approved' : 'not_started'),
              kyc_submitted_at: lp.kyc_submitted_at || null,
              kyc_reviewed_at: lp.kyc_reviewed_at || null,
              kyc_rejection_reason: lp.kyc_rejection_reason || null
            };
          } else {
            const { data: newLp } = await (supabase.from('landlord_profiles') as any)
              .upsert({
                user_id: sbUser.id,
                display_name: fullName || 'Landlord',
                phone: phone || '',
                declaration_agreed: true,
                verification_status: 'unverified',
                relationship_type: 'owner',
                profile_completed: false
              }, { onConflict: 'user_id' })
              .select()
              .maybeSingle();

            if (newLp) {
              landlordProfile = {
                id: newLp.id,
                user_id: newLp.user_id,
                display_name: newLp.display_name,
                phone: newLp.phone,
                whatsapp_number: newLp.whatsapp_number,
                declaration_agreed: newLp.declaration_agreed,
                verification_status: newLp.verification_status as any,
              relationship_type: newLp.relationship_type || 'owner',
              business_name: newLp.business_name || null,
              owner_name: newLp.owner_name || null,
              authorisation_confirmed: Boolean(newLp.authorisation_confirmed),
              profile_completed: Boolean(newLp.profile_completed),
              full_name: newLp.full_name || newLp.display_name || null,
              phone_number: newLp.phone_number || newLp.phone || null,
              account_type: (newLp.account_type as LandlordAccountType) || (newLp.relationship_type === 'agent' ? 'agent' : 'individual'),
              kyc_status: (newLp.kyc_status as KycStatus) || (newLp.verification_status === 'verified' ? 'approved' : 'not_started'),
              kyc_submitted_at: newLp.kyc_submitted_at || null,
              kyc_reviewed_at: newLp.kyc_reviewed_at || null,
              kyc_rejection_reason: newLp.kyc_rejection_reason || null
              };
            }
          }
        }

        localStorage.removeItem('lh_pending_oauth_role');

        const sessionUser: UserSession = {
          id: sbUser.id,
          email: sbUser.email || '',
          full_name: fullName,
          role: userRole,
          role_confirmed: roleConfirmed,
          phone: phone || landlordProfile?.phone || undefined,
          avatar_url: avatarUrl,
          school_id: schoolId,
          onboarding_completed: onboardingCompleted,
          notification_status: notificationStatus,
          auth_provider: authProvider,
          landlordProfile
        };

        setUser(sessionUser);
        return sessionUser;
      } catch (err) {
        console.warn('Error syncing Supabase user:', err);
        const cached = getCachedUserSession(sbUser.id);
        if (cached) {
          setUser(cached);
          return cached;
        }
        return null;
      }
      };

      const promise = runSync().finally(() => {
        if (syncInFlightRef.current.get(sbUser.id) === promise) {
          syncInFlightRef.current.delete(sbUser.id);
        }
      });
      syncInFlightRef.current.set(sbUser.id, promise);
      return promise;
    },
    []
  );

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    const initAuth = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const oauthError = params.get('error_description') || params.get('error');
        if (oauthError) {
          if (isMounted) setAuthError(decodeURIComponent(oauthError.replace(/\+/g, ' ')));
        }

        const authCode = params.get('code');
        if (authCode && window.location.pathname.startsWith('/app/auth/callback')) {
          const { data: existing } = await supabase.auth.getSession();
          if (!existing.session) {
            const { data: exchanged, error: exchangeErr } =
              await supabase.auth.exchangeCodeForSession(authCode);
            if (exchangeErr && isMounted) {
              setAuthError(exchangeErr.message || 'Google sign-in could not be completed.');
            }
            if (exchanged?.session?.user && isMounted) {
              await syncSupabaseUser(exchanged.session.user);
              if (isMounted) setIsLoading(false);
              return;
            }
          }
        }

        let {
          data: { session }
        } = await supabase.auth.getSession();
        if (!isMounted) return;

        if (session?.expires_at && session.expires_at * 1000 <= Date.now() + 60_000) {
          const { data: refreshed, error: refreshErr } = await supabase.auth.refreshSession();
          if (!isMounted) return;
          if (!refreshErr && refreshed?.session) {
            session = refreshed.session;
          }
        }

        if (session?.user) {
          await syncSupabaseUser(session.user);
        } else {
          setUser(null);
          localStorage.removeItem('lh_auth_user');
        }
      } catch {
        // ignore and finish loading
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    initAuth();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!isMounted) return;
      if (
        (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') &&
        session?.user
      ) {
        await syncSupabaseUser(session.user);
        if (isMounted) setIsLoading(false);
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setRoleConflict(null);
        localStorage.removeItem('lh_auth_user');
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [syncSupabaseUser]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('lh_auth_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('lh_auth_user');
    }
  }, [user]);

  const signInWithGoogle = async (role?: UserRole | null) => {
    setAuthError(null);
    setRoleConflict(null);

    if (!isSupabaseConfigured()) {
      throw new Error('Google sign-in is not configured. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
    }

    setIsLoading(true);
    if (role && (PUBLIC_SIGNUP_ROLES as string[]).includes(role)) {
      localStorage.setItem('lh_pending_oauth_role', role);
    } else {
      localStorage.removeItem('lh_pending_oauth_role');
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/app/auth/callback`,
        queryParams: {
          access_type: 'offline',
          prompt: 'select_account'
        }
      }
    });

    if (error) {
      setIsLoading(false);
      throw error;
    }
  };

  const login = async (
    email: string,
    password: string,
    intendedRole?: UserRole
  ): Promise<UserSession | null> => {
    const cleanEmail = email.trim().toLowerCase();
    setAuthError(null);
    setRoleConflict(null);

    if (!isSupabaseConfigured()) {
      throw new Error('Sign-in is not configured. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password
    });

    if (error) {
      throw error;
    }

    if (data.user) {
      return await syncSupabaseUser(data.user, true, intendedRole);
    }
    return null;
  };

  const signup = async (
    fullName: string,
    email: string,
    password: string,
    role: UserRole,
    phone?: string,
    extra?: StudentProfileUpdate
  ): Promise<UserSession | null> => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = fullName.trim();
    const safeRole = sanitizePublicRole(role);
    setAuthError(null);
    setRoleConflict(null);

    if (!isSupabaseConfigured()) {
      throw new Error('Account creation is not configured. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
    }

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          full_name: cleanName,
          ...(extra?.role_confirmed === false ? {} : { role: safeRole }),
          phone: phone || '',
          school_id: extra?.school_id ?? null
        }
      }
    });

    if (error) {
      throw error;
    }

    if (data.user) {
      await (supabase.from('users') as any).upsert({
        id: data.user.id,
        email: cleanEmail,
        full_name: cleanName,
        role: safeRole,
        role_confirmed: extra?.role_confirmed ?? true,
        phone: phone || null,
        school_id: extra?.school_id ?? null,
        onboarding_completed: extra?.onboarding_completed ?? false,
        notification_status: extra?.notification_status ?? 'default'
      });
      return await syncSupabaseUser(data.user);
    }
    return null;
  };

  const confirmInitialRole = async (role: 'student' | 'landlord'): Promise<UserSession | null> => {
    if (!user) return null;
    const safeRole = sanitizePublicRole(role);
    if (safeRole !== 'student' && safeRole !== 'landlord') {
      throw new Error('Invalid account role.');
    }

    if (isSupabaseConfigured()) {
      const { error } = await (supabase as any).rpc('confirm_initial_account_role', {
        selected_role: safeRole
      });
      if (error) {
        throw new Error(error.message || 'Unable to confirm account type.');
      }

      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData.session?.user) {
        return await syncSupabaseUser(sessionData.session.user);
      }
    }

    const updated: UserSession = {
      ...user,
      role: safeRole,
      role_confirmed: true
    };
    setUser(updated);
    return updated;
  };

  const updateStudentProfile = async (updates: StudentProfileUpdate) => {
    if (!user) return;

    if (isSupabaseConfigured()) {
      const { error } = await (supabase.from('users') as any)
        .update({
          ...(updates.full_name !== undefined ? { full_name: updates.full_name.trim() } : {}),
          ...(updates.avatar_url !== undefined ? { avatar_url: updates.avatar_url } : {}),
          ...(updates.school_id !== undefined ? { school_id: updates.school_id } : {}),
          ...(updates.onboarding_completed !== undefined
            ? { onboarding_completed: updates.onboarding_completed }
            : {}),
          ...(updates.notification_status !== undefined
            ? { notification_status: updates.notification_status }
            : {}),
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (error) {
        console.warn('Failed to update profile in Supabase:', error.message);
      }
    }

    setUser((prev) =>
      prev
        ? {
            ...prev,
            ...(updates.full_name !== undefined ? { full_name: updates.full_name.trim() } : {}),
            ...(updates.avatar_url !== undefined ? { avatar_url: updates.avatar_url } : {}),
            ...(updates.school_id !== undefined ? { school_id: updates.school_id } : {}),
            ...(updates.onboarding_completed !== undefined
              ? { onboarding_completed: updates.onboarding_completed }
              : {}),
            ...(updates.notification_status !== undefined
              ? { notification_status: updates.notification_status }
              : {})
          }
        : null
    );
  };

  const updateLandlordProfile = async (updates: LandlordProfileUpdate) => {
    if (!user) return;

    const cleanName = updates.full_name?.trim();
    const cleanPhone = updates.phone?.trim();

    if (isSupabaseConfigured()) {
      const userUpdates: Record<string, any> = { updated_at: new Date().toISOString() };
      if (cleanName !== undefined) userUpdates.full_name = cleanName;
      if (cleanPhone !== undefined) userUpdates.phone = cleanPhone;
      if (updates.onboarding_completed !== undefined) {
        userUpdates.onboarding_completed = updates.onboarding_completed;
      }
      if (updates.notification_status !== undefined) {
        userUpdates.notification_status = updates.notification_status;
      }

      const { error: userErr } = await (supabase.from('users') as any)
        .update(userUpdates)
        .eq('id', user.id);
      if (userErr) {
        console.warn('Failed to update user record:', userErr.message);
      }

      const lpPayload: Record<string, any> = {
        user_id: user.id,
        display_name: cleanName ?? user.landlordProfile?.display_name ?? (user.full_name || 'Landlord'),
        phone: cleanPhone ?? user.landlordProfile?.phone ?? user.phone ?? '',
        updated_at: new Date().toISOString()
      };
      if (updates.whatsapp_number !== undefined) lpPayload.whatsapp_number = updates.whatsapp_number;
      if (updates.relationship_type !== undefined) lpPayload.relationship_type = updates.relationship_type;
      if (updates.account_type !== undefined) lpPayload.account_type = updates.account_type;
      if (cleanName !== undefined) lpPayload.full_name = cleanName;
      if (cleanPhone !== undefined) lpPayload.phone_number = cleanPhone;
      if (updates.business_name !== undefined) lpPayload.business_name = updates.business_name;
      if (updates.owner_name !== undefined) lpPayload.owner_name = updates.owner_name;
      if (updates.authorisation_confirmed !== undefined) {
        lpPayload.authorisation_confirmed = updates.authorisation_confirmed;
      }
      if (updates.profile_completed !== undefined) lpPayload.profile_completed = updates.profile_completed;
      if (updates.declaration_agreed !== undefined) lpPayload.declaration_agreed = updates.declaration_agreed;

      const { data: upsertedLp, error: lpErr } = await (supabase.from('landlord_profiles') as any)
        .upsert(lpPayload, { onConflict: 'user_id' })
        .select()
        .maybeSingle();

      if (lpErr) {
        console.warn('Failed to update landlord_profiles:', lpErr.message);
      }

      setUser((prev) =>
        prev
          ? {
              ...prev,
              ...(cleanName !== undefined ? { full_name: cleanName } : {}),
              ...(cleanPhone !== undefined ? { phone: cleanPhone } : {}),
              ...(updates.onboarding_completed !== undefined
                ? { onboarding_completed: updates.onboarding_completed }
                : {}),
              ...(updates.notification_status !== undefined
                ? { notification_status: updates.notification_status }
                : {}),
              landlordProfile: upsertedLp
                ? {
                    id: upsertedLp.id,
                    user_id: upsertedLp.user_id,
                    display_name: upsertedLp.display_name,
                    phone: upsertedLp.phone,
                    whatsapp_number: upsertedLp.whatsapp_number,
                    declaration_agreed: upsertedLp.declaration_agreed,
                    verification_status: upsertedLp.verification_status,
              relationship_type: upsertedLp.relationship_type || 'owner',
              business_name: upsertedLp.business_name || null,
              owner_name: upsertedLp.owner_name || null,
              authorisation_confirmed: Boolean(upsertedLp.authorisation_confirmed),
              profile_completed: Boolean(upsertedLp.profile_completed),
              full_name: upsertedLp.full_name || upsertedLp.display_name || null,
              phone_number: upsertedLp.phone_number || upsertedLp.phone || null,
              account_type: (upsertedLp.account_type as LandlordAccountType) || (upsertedLp.relationship_type === 'agent' ? 'agent' : 'individual'),
              kyc_status: (upsertedLp.kyc_status as KycStatus) || (upsertedLp.verification_status === 'verified' ? 'approved' : 'not_started'),
              kyc_submitted_at: upsertedLp.kyc_submitted_at || null,
              kyc_reviewed_at: upsertedLp.kyc_reviewed_at || null,
              kyc_rejection_reason: upsertedLp.kyc_rejection_reason || null
                  }
                : prev.landlordProfile
            }
          : null
      );
      return;
    }

    // Local fallback when Supabase is not configured
    setUser((prev) =>
      prev
        ? {
            ...prev,
            ...(cleanName !== undefined ? { full_name: cleanName } : {}),
            ...(cleanPhone !== undefined ? { phone: cleanPhone } : {}),
            ...(updates.onboarding_completed !== undefined
              ? { onboarding_completed: updates.onboarding_completed }
              : {}),
            ...(updates.notification_status !== undefined
              ? { notification_status: updates.notification_status }
              : {}),
            landlordProfile: {
              id: prev.landlordProfile?.id || `lp-${prev.id}`,
              user_id: prev.id,
              display_name: cleanName ?? prev.landlordProfile?.display_name ?? prev.full_name,
              phone: cleanPhone ?? prev.landlordProfile?.phone ?? prev.phone ?? '',
              whatsapp_number:
                updates.whatsapp_number !== undefined
                  ? updates.whatsapp_number
                  : prev.landlordProfile?.whatsapp_number ?? null,
              declaration_agreed:
                updates.declaration_agreed ?? prev.landlordProfile?.declaration_agreed ?? true,
              verification_status: prev.landlordProfile?.verification_status ?? 'unverified',
              relationship_type:
                updates.relationship_type ?? prev.landlordProfile?.relationship_type ?? 'owner',
              business_name:
                updates.business_name !== undefined
                  ? updates.business_name
                  : prev.landlordProfile?.business_name ?? null,
              owner_name:
                updates.owner_name !== undefined
                  ? updates.owner_name
                  : prev.landlordProfile?.owner_name ?? null,
              authorisation_confirmed:
                updates.authorisation_confirmed ??
                prev.landlordProfile?.authorisation_confirmed ??
                false,
              profile_completed:
                updates.profile_completed ?? prev.landlordProfile?.profile_completed ?? false
            }
          }
        : null
    );
  };

  const refreshUserSession = useCallback(async () => {
    if (!isSupabaseConfigured()) return;
    const { data: sessionData } = await supabase.auth.getSession();
    if (sessionData.session?.user) {
      await syncSupabaseUser(sessionData.session.user);
    }
  }, [syncSupabaseUser]);

  const logout = async () => {
    if (isSupabaseConfigured()) {
      try {
        await supabase.auth.signOut();
      } catch {
        // ignore
      }
    }
    setUser(null);
    setRoleConflict(null);
    localStorage.removeItem('lh_auth_user');
    localStorage.removeItem('lh_pending_oauth_role');
  };

  const switchRole = (_role: UserRole) => {
    // Role switching is disabled; roles are strictly governed by authenticated database profiles.
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        authError,
        roleConflict,
        clearAuthError,
        clearRoleConflict,
        login,
        signup,
        signInWithGoogle,
        confirmInitialRole,
        updateStudentProfile,
        updateLandlordProfile,
        refreshUserSession,
        logout,
        switchRole
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
