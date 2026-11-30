import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { UserRole } from '../../types/models';
import { Mail, User, Phone, CheckCircle, GraduationCap, Building2 } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultRole?: UserRole;
  promptMessage?: string;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  defaultRole = 'student',
  promptMessage
}) => {
  const { login, signup } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [role, setRole] = useState<UserRole>(defaultRole);

  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const handleQuickDemoLogin = async (demoRole: UserRole) => {
    setIsLoading(true);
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
    } catch {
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

          {/* Form */}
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
              disabled={isLoading}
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