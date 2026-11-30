import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { UserRole } from '../../types/models';
import { Mail, User, Phone, CheckCircle, GraduationCap, Building2, AlertCircle } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultRole?: UserRole;
  promptMessage?: string;
}

const GoogleIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
    />
  </svg>
);

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  defaultRole = 'student',
  promptMessage
}) => {
  const { login, signup, signInWithGoogle } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [role, setRole] = useState<UserRole>(defaultRole);

  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    setErrorMessage('');
    try {
      await signInWithGoogle(role);
      setSuccessMessage(`Redirecting to Google as ${role === 'landlord' ? 'Landlord' : 'Student'}...`);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Could not connect with Google. Please try again.');
      setIsGoogleLoading(false);
    }
  };

  const handleQuickDemoLogin = async (demoRole: UserRole) => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const demoEmails: Record<UserRole, string> = {
        student: 'student@unn.edu.ng',
        landlord: 'okey.mgbechi@gmail.com',
        admin: 'admin@lodgehere.ng'
      };
      await login(demoEmails[demoRole], demoRole);
      setSuccessMessage(`Signed in as ${demoRole.toUpperCase()}`);
      setTimeout(() => {
        setSuccessMessage('');
        setIsLoading(false);
        onClose();
      }, 700);
    } catch {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');

    try {
      if (mode === 'signin') {
        await login(email, role);
        setSuccessMessage('Welcome back!');
      } else {
        await signup(fullName, email, role, phone);
        setSuccessMessage('Account created successfully!');
      }

      setTimeout(() => {
        setSuccessMessage('');
        setIsLoading(false);
        onClose();
      }, 800);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Authentication error. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'signin' ? 'Sign In to LodgeHere' : 'Create an Account'}
      maxWidth="sm"
    >
      {successMessage ? (
        <div className="py-8 text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle size={28} />
          </div>
          <h4 className="font-semibold text-base text-brand-charcoal">{successMessage}</h4>
        </div>
      ) : (
        <div className="space-y-4">
          {promptMessage && (
            <div className="p-3 bg-brand-orange-light/50 border border-brand-orange/30 rounded-xl text-xs text-brand-charcoal">
              {promptMessage}
            </div>
          )}

          {errorMessage && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0 text-red-500" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Account Role Selector */}
          <div>
            <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
              I am a:
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole('student')}
                className={`p-2.5 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-all ${
                  role === 'student'
                    ? 'border-brand-orange bg-brand-orange-light text-brand-orange font-semibold shadow-sm'
                    : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                <GraduationCap size={15} />
                <span>Student</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('landlord')}
                className={`p-2.5 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-all ${
                  role === 'landlord'
                    ? 'border-brand-orange bg-brand-orange-light text-brand-orange font-semibold shadow-sm'
                    : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Building2 size={15} />
                <span>Landlord</span>
              </button>
            </div>
          </div>

          {/* Primary Action: Continue with Google */}
          <div>
            <button
              type="button"
              disabled={isLoading || isGoogleLoading}
              onClick={handleGoogleSignIn}
              className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 bg-white hover:bg-gray-50 text-brand-charcoal text-xs font-semibold rounded-xl border border-gray-300 shadow-sm transition-all duration-150 active:scale-[0.99] disabled:opacity-60"
            >
              <GoogleIcon className="w-4 h-4 shrink-0" />
              <span>
                {isGoogleLoading
                  ? 'Connecting to Google...'
                  : `Continue with Google (${role === 'landlord' ? 'Landlord' : 'Student'})`}
              </span>
            </button>
          </div>

          {/* Divider */}
          <div className="relative flex items-center justify-center pt-1 pb-1">
            <div className="border-t border-gray-200 w-full" />
            <span className="bg-white px-2.5 text-[10px] uppercase font-bold text-gray-400 tracking-wider absolute">
              or with email
            </span>
          </div>

          {/* Tab Selector: Sign In vs Sign Up */}
          <div className="grid grid-cols-2 p-1 bg-gray-100 rounded-xl">
            <button
              type="button"
              onClick={() => setMode('signin')}
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                mode === 'signin'
                  ? 'bg-white text-brand-charcoal shadow-sm'
                  : 'text-gray-500 hover:text-brand-charcoal'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                mode === 'signup'
                  ? 'bg-white text-brand-charcoal shadow-sm'
                  : 'text-gray-500 hover:text-brand-charcoal'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Email / Password Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-brand-charcoal mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Chidubem Okafor"
                    className="w-full pl-9 pr-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-brand-charcoal mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@school.edu.ng"
                  className="w-full pl-9 pr-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange"
                />
              </div>
            </div>

            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-brand-charcoal mb-1">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+234 800 000 0000"
                    className="w-full pl-9 pr-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange"
                  />
                </div>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="md"
              fullWidth
              disabled={isLoading || isGoogleLoading}
              className="mt-2"
            >
              {isLoading ? 'Processing...' : mode === 'signin' ? 'Sign In' : 'Create Account'}
            </Button>
          </form>

          {/* Fast One-Click Demo Mode */}
          <div className="pt-3 border-t border-gray-100">
            <span className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wider text-center mb-2">
              Instant Demo Access
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickDemoLogin('student')}
                className="py-1.5 px-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl text-xs font-medium text-brand-charcoal flex items-center justify-center gap-1"
              >
                <GraduationCap size={13} className="text-brand-orange" />
                <span>Demo Student</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemoLogin('landlord')}
                className="py-1.5 px-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl text-xs font-medium text-brand-charcoal flex items-center justify-center gap-1"
              >
                <Building2 size={13} className="text-brand-charcoal" />
                <span>Demo Landlord</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
};
