import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserRole, LandlordProfile } from '../types/models';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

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
  login: (email: string, role?: UserRole) => Promise<void>;
  signup: (fullName: string, email: string, role: UserRole, phone?: string) => Promise<void>;
  signInWithGoogle: (role?: UserRole) => Promise<void>;
  logout: () => Promise<void>;
  switchRole: (role: UserRole) => void;
}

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
  const [user, setUser] = useState<UserSession | null>(() => {
    const saved = localStorage.getItem('lh_auth_user');
    return saved ? JSON.parse(saved) : DEMO_STUDENT;
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Sync Supabase Auth User with public.users and state
  const syncSupabaseUser = async (sbUser: any) => {
    try {
      const pendingRole = (localStorage.getItem('lh_pending_oauth_role') as UserRole) || null;

      // 1. Fetch user record from public.users table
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

      // If user profile is missing in public table, upsert it
      if (!profile) {
        await (supabase.from('users') as any).upsert({
          id: sbUser.id,
          email: sbUser.email,
          full_name: fullName,
          avatar_url: avatarUrl,
          role: userRole
        });
      }

      // 2. If landlord role, load or create landlord profile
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
    } catch (err) {
      console.error('Error synchronizing Supabase user profile:', err);
    }
  };

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setIsLoading(false);
      return;
    }

    // Check existing Supabase session on initialization
    supabase.auth
      .getSession()
      .then(({ data: { session } }) => {
        if (session?.user) {
          syncSupabaseUser(session.user).finally(() => setIsLoading(false));
        } else {
          setIsLoading(false);
        }
      })
      .catch((err) => {
        console.error('Failed to get Supabase session:', err);
        setIsLoading(false);
      });

    // Listen to Supabase auth events (OAuth callback, refresh, signout)
    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if ((event === 'SIGNED_IN' || event === 'USER_UPDATED') && session?.user) {
        await syncSupabaseUser(session.user);
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        localStorage.removeItem('lh_auth_user');
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (user) {
      localStorage.setItem('lh_auth_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('lh_auth_user');
    }
  }, [user]);

  // Sign in with Google OAuth
  const signInWithGoogle = async (role: UserRole = 'student') => {
    if (!isSupabaseConfigured()) {
      console.warn('Supabase not fully configured. Using demo student session.');
      await login('google.user@gmail.com', role);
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
      console.error('Supabase Google OAuth initiation error:', error);
      throw error;
    }
  };

  const login = async (email: string, role: UserRole = 'student') => {
    let sessionUser: UserSession;
    if (role === 'admin') {
      sessionUser = { ...DEMO_ADMIN, email };
    } else if (role === 'landlord') {
      sessionUser = { ...DEMO_LANDLORD, email };
    } else {
      sessionUser = { ...DEMO_STUDENT, email };
    }
    setUser(sessionUser);
  };

  const signup = async (fullName: string, email: string, role: UserRole, phone?: string) => {
    const newUser: UserSession = {
      id: 'usr_' + Math.random().toString(36).substr(2, 9),
      email,
      full_name: fullName,
      role,
      phone: phone || '+2348000000000',
      ...(role === 'landlord'
        ? {
            landlordProfile: {
              id: 'landlord_' + Math.random().toString(36).substr(2, 9),
              user_id: 'usr_' + Math.random().toString(36).substr(2, 9),
              display_name: fullName,
              phone: phone || '+2348000000000',
              whatsapp_number: phone || null,
              declaration_agreed: true,
              verification_status: 'unverified'
            }
          }
        : {})
    };
    setUser(newUser);
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      if (isSupabaseConfigured()) {
        await supabase.auth.signOut();
      }
    } catch (err) {
      console.error('Error during signOut:', err);
    } finally {
      setUser(null);
      localStorage.removeItem('lh_auth_user');
      localStorage.removeItem('lh_pending_oauth_role');
      setIsLoading(false);
    }
  };

  const switchRole = async (newRole: UserRole) => {
    if (user && isSupabaseConfigured() && !user.id.startsWith('usr_')) {
      try {
        await (supabase.from('users') as any).update({ role: newRole }).eq('id', user.id);

        let landlordProfile = user.landlordProfile;
        if (newRole === 'landlord' && !landlordProfile) {
          const { data: newLp } = await (supabase.from('landlord_profiles') as any)
            .insert({
              user_id: user.id,
              display_name: user.full_name,
              phone: user.phone || '',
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

        setUser((prev) => (prev ? { ...prev, role: newRole, landlordProfile } : null));
        return;
      } catch (err) {
        console.error('Error updating role in database:', err);
      }
    }

    if (newRole === 'admin') setUser(DEMO_ADMIN);
    else if (newRole === 'landlord') setUser(DEMO_LANDLORD);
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
