import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserRole, LandlordProfile } from '../types/models';

export interface UserSession {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  phone?: string;
  landlordProfile?: LandlordProfile;
}

interface AuthContextType {
  user: UserSession | null;
  isAuthenticated: boolean;
  login: (email: string, role?: UserRole) => Promise<void>;
  signup: (fullName: string, email: string, role: UserRole, phone?: string) => Promise<void>;
  logout: () => void;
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
    // Start with student session by default for instant smooth discovery
    return saved ? JSON.parse(saved) : DEMO_STUDENT;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('lh_auth_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('lh_auth_user');
    }
  }, [user]);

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

  const logout = () => {
    setUser(null);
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
        login,
        signup,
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
