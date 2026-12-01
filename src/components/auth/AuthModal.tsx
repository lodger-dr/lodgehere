import React, { useState, useEffect } from 'react';
import { useAuth, sanitizePublicRole } from '../../context/AuthContext';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { UserRole } from '../../types/models';
import {
  Mail,
  User,
  Phone,
  CheckCircle,
  GraduationCap,
  Building2,
  Lock,
  AlertCircle
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultRole?: UserRole;
  promptMessage?: string;
  onNavigateLegal?: (path: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  defaultRole = 'student',
  promptMessage,
  onNavigateLegal
}) => {
  const { login, signup, signInWithGoogle } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [role, setRole] = useState<UserRole>(sanitizePublicRole(defaultRole));

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [consentAgreed, setConsentAgreed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      setRole(sanitizePublicRole(defaultRole));
      setErrorMessage('');
      setSuccessMessage('');
    }
  }, [isOpen, defaultRole]);

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setFullName('');
    setPhone('');
    setConsentAgreed(false);
    setErrorMessage('');
    setSuccessMessage('');
  };

  const handleModeSwitch = (newMode: 'signin' | 'signup') => {
    setMode(newMode);
    setErrorMessage('');
  };

  const handleGoogleAuth = async () => {
    setErrorMessage('');
    setIsLoading(true);
    try {
      await signInWithGoogle(sanitizePublicRole(role));
    } catch (err: any) {
      setIsLoading(false);
      setErrorMessage(err?.message || 'Unable to start Google sign-in. Please try again.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'signup' && !fullName.trim()) {
      setErrorMessage('Full name is required.');
      return;
    }
    if (mode === 'signup' && !consentAgreed) {
      setErrorMessage('Please agree to the Terms of Service and Privacy Policy.');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      const safeRole = sanitizePublicRole(role);
      if (mode === 'signin') {
        await login(email, password, safeRole);
        setSuccessMessage('Signed in successfully');
      } else {
        await signup(fullName, email, password, safeRole, phone);
        setSuccessMessage('Account created successfully');
      }

      setTimeout(() => {
        resetForm();
        setIsLoading(false);
        onClose();
      }, 700);
    } catch (err: any) {
      setIsLoading(false);
      const msg = err?.message || 'An error occurred. Please try again.';
      if (msg.includes('Invalid login credentials')) {
        setErrorMessage('Incorrect email or password. Please try again.');
      } else if (msg.includes('User already registered')) {
        setErrorMessage('An account with this email already exists. Try signing in instead.');
      } else if (msg.includes('Email address') && msg.includes('invalid')) {
        setErrorMessage('Please enter a valid email address.');
      } else if (msg.includes('Password should be at least')) {
        setErrorMessage('Password must be at least 6 characters.');
      } else {
        setErrorMessage(msg);
      }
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
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Account Role Selector (Student, Landlord) */}
          <div>
            <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
              Account Type:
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

          {/* Primary Option: Continue with Google */}
          <button
            type="button"
            disabled={isLoading}
            onClick={handleGoogleAuth}
            className="w-full py-2.5 px-4 rounded-xl bg-brand-charcoal hover:bg-brand-charcoal-light text-white font-bold text-xs flex items-center justify-center gap-2.5 shadow-sm transition-colors disabled:opacity-60"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 5c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.75 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.91 6.16-4.91z"
              />
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-gray-200 w-full" />
            <span className="bg-white px-2.5 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
              or email
            </span>
            <div className="border-t border-gray-200 w-full" />
          </div>

          {/* Tab Selector: Sign In vs Sign Up */}
          <div className="grid grid-cols-2 p-1 bg-gray-100 rounded-xl">
            <button
              type="button"
              onClick={() => handleModeSwitch('signin')}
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
              onClick={() => handleModeSwitch('signup')}
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                mode === 'signup'
                  ? 'bg-white text-brand-charcoal shadow-sm'
                  : 'text-gray-500 hover:text-brand-charcoal'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Email Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-brand-charcoal mb-1">
                  Full Name *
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
                Email Address *
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-9 pr-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-brand-charcoal mb-1">
                Password *
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'signup' ? 'Create a password (min 6 chars)' : 'Enter your password'}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange"
                />
              </div>
            </div>

            {mode === 'signup' && role === 'landlord' && (
              <div>
                <label className="block text-xs font-medium text-brand-charcoal mb-1">
                  Contact Phone / WhatsApp *
                </label>
                <div className="relative">
                  <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+234 800 000 0000"
                    className="w-full pl-9 pr-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-orange"
                  />
                </div>
              </div>
            )}

            {mode === 'signup' && (
              <label className="flex items-start gap-2 text-[11px] text-gray-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentAgreed}
                  onChange={(e) => setConsentAgreed(e.target.checked)}
                  className="mt-0.5 rounded border-gray-300 text-brand-orange focus:ring-brand-orange"
                />
                <span>
                  I agree to the{' '}
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigateLegal?.('/terms');
                    }}
                    className="font-semibold text-brand-orange-text underline"
                  >
                    Terms of Service
                  </button>{' '}
                  and{' '}
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigateLegal?.('/privacy');
                    }}
                    className="font-semibold text-brand-orange-text underline"
                  >
                    Privacy Policy
                  </button>.
                </span>
              </label>
            )}

            <Button
              type="submit"
              variant="primary"
              size="md"
              fullWidth
              disabled={isLoading || !email.trim() || !password.trim()}
              className="mt-2"
            >
              {isLoading ? 'Processing...' : mode === 'signin' ? 'Sign In' : 'Create Account'}
            </Button>
          </form>
        </div>
      )}
    </Modal>
  );
};