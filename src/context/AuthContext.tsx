import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { UserRole, LandlordProfile } from '../types/models';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export type NotificationStatus = 'default' | 'granted' | 'denied' | 'dismissed';

export interface UserSession {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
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
  school_id?: string | null;
  onboarding_completed?: boolean;
  notification_status?: NotificationStatus;
}

interface AuthContextType {
  user: UserSession | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  login: (email: string, password: string, role?: UserRole) => Promise<UserSession | null>;
  signup: (
    fullName: string,
    email: string,
    password: string,
    role: UserRole,
    phone?: string,
    extra?: StudentProfileUpdate
  ) => Promise<UserSession | null>;
  signInWithGoogle: (role?: UserRole) => Promise<void>;
  updateStudentProfile: (updates: StudentProfileUpdate) => Promise<void>;
  logout: () => Promise<void>;
  switchRole: (role: UserRole) => void;
}

const PUBLIC_SIGNUP_ROLES: UserRole[] = ['student', 'landlord'];

export const sanitizePublicRole = (role?: string | null): UserRole => {
  if (role && (PUBLIC_SIGNUP_ROLES as string[]).includes(role)) {
    return role as UserRole;
  }
  return 'student';
};

// Demo users kept only for offline/fallback when Supabase is not configured
const DEMO_STUDENT: UserSession = {
  id: 'usr_student_demo_1',
  email: 'student@unn.edu.ng',
  full_name: 'Chidubem Okafor',
  role: 'student',
  phone: '+2348012345678',
  school_id: 'school-unn',
  onboarding_completed: true,
  notification_status: 'default',
  auth_provider: 'email'
};

const DEMO_LANDLORD: UserSession = {
  id: 'usr_landlord_demo_1',
  email: 'okey.mgbechi@gmail.com',
  full_name: 'Chief Okey Mgbechi',
  role: 'landlord',
  phone: '+2348031234567',
  onboarding_completed: true,
  notification_status: 'default',
  auth_provider: 'email',
  landlordProfile: {
    id: 'landlord-1',
    user_id: 'usr_landlord_demo_1',
    display_name: 'Chief Okey Mgbechi',
    phone: '+2348031234567',
    whatsapp_number: '+2348031234567',
    declaration_agreed: true,
    verification_status: 'verified'
  }
};

const DEMO_ADMIN: UserSession = {
  id: 'usr_admin_demo_1',
  email: 'admin@lodgehere.ng',
  full_name: 'LodgeHere Operations Team',
  role: 'admin',
  phone: '+2348000000000',
  onboarding_completed: true,
  notification_status: 'default',
  auth_provider: 'email'
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserSession | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const syncSupabaseUser = useCallback(
    async (sbUser: any, isExplicitSignIn = false): Promise<UserSession | null> => {
      try {
        const pendingRole = localStorage.getItem('lh_pending_oauth_role');

        const { data: profile } = await (supabase.from('users') as any)
          .select('*')
          .eq('id', sbUser.id)
          .maybeSingle();

        // Authoritative DB role takes precedence; new signups can only receive public roles
        const userRole: UserRole = profile?.role
          ? (profile.role as UserRole)
          : sanitizePublicRole(pendingRole || sbUser.user_metadata?.role);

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

        // Returning users who already have a completed profile, both name+school,
        // or explicitly signed in should never be forced to repeat signup/onboarding
        const hasCoreProfile = Boolean(fullName.trim() && schoolId);
        const onboardingCompleted: boolean =
          userRole !== 'student' ||
          profile?.onboarding_completed === true ||
          hasCoreProfile ||
          (isExplicitSignIn && Boolean(profile));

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
            school_id: schoolId,
            onboarding_completed: onboardingCompleted,
            notification_status: notificationStatus
          });
        } else if (onboardingCompleted && profile.onboarding_completed === false) {
          // Backfill onboarding_completed for existing returning users
          await (supabase.from('users') as any)
            .update({
              onboarding_completed: true,
              ...(schoolId && !profile.school_id ? { school_id: schoolId } : {})
            })
            .eq('id', sbUser.id);
        }

        let landlordProfile: LandlordProfile | undefined = undefined;
        if (userRole === 'landlord') {
          const { data: lp } = await (supabase.from('landlord_profiles') as any)
            .select('*')
            .eq('user_id', sbUser.id)
            .maybeSingle();

          if (lp) {
            landlordProfile = {
              id: lp.id,
              user_id: lp.user_id,
              display_name: lp.display_name,
              phone: lp.phone,
              whatsapp_number: lp.whatsapp_number,
              declaration_agreed: lp.declaration_agreed,
              verification_status: lp.verification_status as any
            };
          } else {
            const { data: newLp } = await (supabase.from('landlord_profiles') as any)
              .insert({
                user_id: sbUser.id,
                display_name: fullName || 'Landlord',
                phone: phone || '',
                declaration_agreed: true,
                verification_status: 'unverified'
              })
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
                verification_status: newLp.verification_status as any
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
          phone,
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
        return null;
      }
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

        // Explicitly complete PKCE code exchange if redirected back from Google OAuth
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

        const {
          data: { session }
        } = await supabase.auth.getSession();
        if (!isMounted) return;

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

  const signInWithGoogle = async (role: UserRole = 'student') => {
    const safeRole = sanitizePublicRole(role);
    setAuthError(null);

    if (!isSupabaseConfigured()) {
      if (safeRole === 'landlord') {
        setUser(DEMO_LANDLORD);
      } else {
        setUser({
          ...DEMO_STUDENT,
          auth_provider: 'google',
          onboarding_completed: true
        });
      }
      return;
    }

    setIsLoading(true);
    localStorage.setItem('lh_pending_oauth_role', safeRole);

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
    role: UserRole = 'student'
  ): Promise<UserSession | null> => {
    const cleanEmail = email.trim().toLowerCase();
    setAuthError(null);

    if (!isSupabaseConfigured()) {
      let sessionUser: UserSession;
      if (role === 'admin') {
        sessionUser = { ...DEMO_ADMIN, email: cleanEmail };
      } else if (role === 'landlord') {
        sessionUser = { ...DEMO_LANDLORD, email: cleanEmail };
      } else {
        sessionUser = { ...DEMO_STUDENT, email: cleanEmail, onboarding_completed: true };
      }
      setUser(sessionUser);
      return sessionUser;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password
    });

    if (error) {
      throw error;
    }

    if (data.user) {
      return await syncSupabaseUser(data.user, true);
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

    if (!isSupabaseConfigured()) {
      const newUser: UserSession = {
        id: 'usr_' + Math.random().toString(36).substr(2, 9),
        email: cleanEmail,
        full_name: cleanName,
        role: safeRole,
        phone: phone || '',
        school_id: extra?.school_id ?? null,
        onboarding_completed: extra?.onboarding_completed ?? (safeRole !== 'student'),
        notification_status: extra?.notification_status ?? 'default',
        auth_provider: 'email',
        ...(safeRole === 'landlord'
          ? {
              landlordProfile: {
                id: 'landlord_' + Math.random().toString(36).substr(2, 9),
                user_id: 'usr_' + Math.random().toString(36).substr(2, 9),
                display_name: cleanName,
                phone: phone || '',
                whatsapp_number: phone || null,
                declaration_agreed: true,
                verification_status: 'unverified'
              }
            }
          : {})
      };
      setUser(newUser);
      return newUser;
    }

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          full_name: cleanName,
          role: safeRole,
          phone: phone || '',
          school_id: extra?.school_id ?? null
        }
      }
    });

    if (error) {
      throw error;
    }

    if (data.user) {
      if (
        extra &&
        (extra.school_id !== undefined ||
          extra.onboarding_completed !== undefined ||
          extra.notification_status !== undefined)
      ) {
        await (supabase.from('users') as any).upsert({
          id: data.user.id,
          email: cleanEmail,
          full_name: cleanName,
          role: safeRole,
          school_id: extra.school_id ?? null,
          onboarding_completed: extra.onboarding_completed ?? false,
          notification_status: extra.notification_status ?? 'default'
        });
      }
      return await syncSupabaseUser(data.user);
    }
    return null;
  };

  const updateStudentProfile = async (updates: StudentProfileUpdate) => {
    if (!user) return;

    if (isSupabaseConfigured()) {
      const { error } = await (supabase.from('users') as any)
        .update({
          ...(updates.full_name !== undefined ? { full_name: updates.full_name.trim() } : {}),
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

  const logout = async () => {
    if (isSupabaseConfigured()) {
      try {
        await supabase.auth.signOut();
      } catch {
        // ignore
      }
    }
    setUser(null);
    localStorage.removeItem('lh_auth_user');
    localStorage.removeItem('lh_pending_oauth_role');
  };

  const switchRole = (role: UserRole) => {
    if (isSupabaseConfigured()) return;
    if (role === 'admin') setUser(DEMO_ADMIN);
    else if (role === 'landlord') setUser(DEMO_LANDLORD);
    else setUser(DEMO_STUDENT);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        authError,
        clearAuthError,
        login,
        signup,
        signInWithGoogle,
        updateStudentProfile,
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