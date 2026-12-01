import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { UserRole, LandlordProfile } from '../types/models';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export interface UserSession {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  phone?: string;
  avatar_url?: string;
  landlordProfile?: LandlordProfile;
}

interface AuthContextType {
  user: UserSession | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string, role?: UserRole) => Promise<void>;
  signup: (fullName: string, email: string, password: string, role: UserRole, phone?: string) => Promise<void>;
  signInWithGoogle: (role?: UserRole) => Promise<void>;
  logout: () => Promise<void>;
  switchRole: (role: UserRole) => void;
}

// Demo users kept only for offline/fallback and switchRole preview
const DEMO_STUDENT: UserSession = {
  id: 'usr_student_demo_1',
  email: 'student@unn.edu.ng',
  full_name: 'Chidubem Okafor',
  role: 'student',
  phone: '+2348012345678'
};

const DEMO_LANDLORD: UserSession = {
  id: 'usr_landlord_demo_1',
  email: 'okey.mgbechi@gmail.com',
  full_name: 'Chief Okey Mgbechi',
  role: 'landlord',
  phone: '+2348031234567',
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
  phone: '+2348000000000'
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Start with null � no user is assumed until session resolves
  const [user, setUser] = useState<UserSession | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Sync Supabase Auth user to local state + public.users profile
  const syncSupabaseUser = useCallback(async (sbUser: any): Promise<UserSession | null> => {
    try {
      const pendingRole = (localStorage.getItem('lh_pending_oauth_role') as UserRole) || null;

      const { data: profile } = await (supabase.from('users') as any)
        .select('*')
        .eq('id', sbUser.id)
        .maybeSingle();

      const userRole: UserRole =
        (profile?.role as UserRole) ||
        pendingRole ||
        (sbUser.user_metadata?.role as UserRole) ||
        'student';

      const fullName: string =
        profile?.full_name ||
        sbUser.user_metadata?.full_name ||
        sbUser.user_metadata?.name ||
        sbUser.email?.split('@')[0] ||
        'User';

      const avatarUrl: string =
        profile?.avatar_url ||
        sbUser.user_metadata?.avatar_url ||
        sbUser.user_metadata?.picture ||
        '';

      const phone: string | undefined =
        profile?.phone || sbUser.user_metadata?.phone || undefined;

      // Upsert public.users row if missing
      if (!profile) {
        await (supabase.from('users') as any).upsert({
          id: sbUser.id,
          email: sbUser.email,
          full_name: fullName,
          avatar_url: avatarUrl,
          role: userRole
        });
      }

      // Landlord profile sync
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
              display_name: fullName,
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
        landlordProfile
      };

      setUser(sessionUser);
      return sessionUser;
    } catch (err) {
      console.warn('Error syncing Supabase user:', err);
      return null;
    }
  }, []);

  // Bootstrap: restore session from Supabase on mount
  useEffect(() => {
    if (!isSupabaseConfigured()) {
      // Offline / placeholder mode � stay as null (unauthenticated)
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    supabase.auth
      .getSession()
      .then(({ data: { session } }) => {
        if (!isMounted) return;
        if (session?.user) {
          syncSupabaseUser(session.user).finally(() => {
            if (isMounted) setIsLoading(false);
          });
        } else {
          // No session � user is unauthenticated
          setUser(null);
          localStorage.removeItem('lh_auth_user');
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setIsLoading(false);
      });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!isMounted) return;
      if (
        (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') &&
        session?.user
      ) {
        await syncSupabaseUser(session.user);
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

  // Persist user to localStorage for instant hydration hint (not for auth)
  useEffect(() => {
    if (user) {
      localStorage.setItem('lh_auth_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('lh_auth_user');
    }
  }, [user]);

  // ---- Auth Actions ----

  const signInWithGoogle = async (role: UserRole = 'student') => {
    if (!isSupabaseConfigured()) {
      // Offline fallback
      setUser(role === 'landlord' ? DEMO_LANDLORD : DEMO_STUDENT);
      return;
    }

    setIsLoading(true);
    localStorage.setItem('lh_pending_oauth_role', role);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
        queryParams: {
          access_type: 'offline',
          prompt: 'select_account',
          role
        }
      }
    });

    if (error) {
      setIsLoading(false);
      throw error;
    }
  };

  const login = async (email: string, password: string, role: UserRole = 'student') => {
    const cleanEmail = email.trim().toLowerCase();

    if (!isSupabaseConfigured()) {
      // Offline fallback using demo accounts
      let sessionUser: UserSession;
      if (role === 'admin') {
        sessionUser = { ...DEMO_ADMIN, email: cleanEmail };
      } else if (role === 'landlord') {
        sessionUser = { ...DEMO_LANDLORD, email: cleanEmail };
      } else {
        sessionUser = { ...DEMO_STUDENT, email: cleanEmail };
      }
      setUser(sessionUser);
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password
    });

    if (error) {
      throw error;
    }

    // onAuthStateChange will fire SIGNED_IN and call syncSupabaseUser
    // But we also sync immediately for a snappy UX
    if (data.user) {
      await syncSupabaseUser(data.user);
    }
  };

  const signup = async (
    fullName: string,
    email: string,
    password: string,
    role: UserRole,
    phone?: string
  ) => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = fullName.trim();

    if (!isSupabaseConfigured()) {
      // Offline fallback
      const newUser: UserSession = {
        id: 'usr_' + Math.random().toString(36).substr(2, 9),
        email: cleanEmail,
        full_name: cleanName,
        role,
        phone: phone || '',
        ...(role === 'landlord'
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
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: { full_name: cleanName, role, phone: phone || '' }
      }
    });

    if (error) {
      throw error;
    }

    // The auth trigger will create public.users + landlord_profiles rows
    // onAuthStateChange fires SIGNED_IN; also sync immediately
    if (data.user) {
      await syncSupabaseUser(data.user);
    }
  };

  const logout = async () => {
    if (isSupabaseConfigured()) {
      try {
        await supabase.auth.signOut();
      } catch {
        // ignore signout errors
      }
    }
    setUser(null);
    localStorage.removeItem('lh_auth_user');
    localStorage.removeItem('lh_pending_oauth_role');
  };

  const switchRole = (role: UserRole) => {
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
        login,
        signup,
        signInWithGoogle,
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
