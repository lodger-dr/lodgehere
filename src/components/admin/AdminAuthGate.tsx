import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { logAdminSecurityEvent } from '../../lib/adminApi';
import { Wordmark } from '../common/Wordmark';
import {
  ShieldCheck,
  ShieldAlert,
  Lock,
  KeyRound,
  Loader2,
  LogOut,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  Copy
} from 'lucide-react';

interface AdminAuthGateProps {
  children: React.ReactNode;
  onNavigateOwnDashboard: (role: 'student' | 'landlord') => void;
}

type MfaGateState = 'checking' | 'needs_enroll' | 'needs_verify' | 'verified';

export const AdminAuthGate: React.FC<AdminAuthGateProps> = ({
  children,
  onNavigateOwnDashboard
}) => {
  const { user, isAuthenticated, isLoading, login, logout, authError, clearAuthError } = useAuth();

  // Sign-in form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  // MFA state
  const [mfaState, setMfaState] = useState<MfaGateState>('checking');
  const [factorId, setFactorId] = useState<string>('');
  const [qrCodeSvg, setQrCodeSvg] = useState<string>('');
  const [totpSecret, setTotpSecret] = useState<string>('');
  const [totpCode, setTotpCode] = useState('');
  const [mfaBusy, setMfaBusy] = useState(false);
  const [mfaError, setMfaError] = useState<string | null>(null);
  const [copiedSecret, setCopiedSecret] = useState(false);

  const checkMfaAssurance = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setMfaState('verified');
      return;
    }

    setMfaState('checking');
    setMfaError(null);
    try {
      const { data: aalData, error: aalErr } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aalErr) throw aalErr;

      const { data: factorsData, error: factorsErr } = await supabase.auth.mfa.listFactors();
      if (factorsErr) throw factorsErr;

      const verifiedTotp = (factorsData?.totp || []).find((f: any) => f.status === 'verified');

      if (!verifiedTotp) {
        const unverified = (factorsData?.all || []).filter((f: any) => f.factor_type === 'totp' && f.status === 'unverified');
        for (const f of unverified) {
          await supabase.auth.mfa.unenroll({ factorId: f.id });
        }
        // Admin must enroll in TOTP MFA before accessing the dashboard
        const { data: enrollData, error: enrollErr } = await supabase.auth.mfa.enroll({
          factorType: 'totp',
          friendlyName: `LodgeHere Admin TOTP ${Date.now().toString().slice(-4)}`
        });
        if (enrollErr) throw enrollErr;
        setFactorId(enrollData.id);
        setQrCodeSvg(enrollData.totp.qr_code);
        setTotpSecret(enrollData.totp.secret);
        setMfaState('needs_enroll');
        return;
      }

      setFactorId(verifiedTotp.id);
      if (aalData?.currentLevel === 'aal2') {
        setMfaState('verified');
        await logAdminSecurityEvent('admin_session_verified', 'info', { aal: 'aal2' });
      } else {
        setMfaState('needs_verify');
      }
    } catch (err: any) {
      setMfaError(err?.message || 'Unable to verify MFA status.');
      setMfaState('needs_verify');
    }
  }, []);

  useEffect(() => {
    if (!isLoading && isAuthenticated && user) {
      if (user.role === 'admin') {
        checkMfaAssurance();
      } else {
        logAdminSecurityEvent('unauthorized_admin_route_attempt', 'warning', {
          attempted_role: user.role
        });
      }
    }
  }, [isLoading, isAuthenticated, user, checkMfaAssurance]);

  const handleGoogleAdminSignIn = async () => {
    setLocalError(null);
    clearAuthError();
    if (!isSupabaseConfigured()) {
      setLocalError('Supabase is not configured.');
      return;
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin + '/oluwaferanmitheadmin'
      }
    });
    if (error) setLocalError(error.message);
  };
  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearAuthError();

    if (!email.trim() || !password) {
      setLocalError('Please enter your administrator email and password.');
      return;
    }

    setSigningIn(true);
    try {
      const session = await login(email.trim(), password, 'admin');
      if (!session) {
        setLocalError('Authentication failed. Check your credentials.');
      }
    } catch (err: any) {
      setLocalError(err?.message || 'Sign-in failed.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleVerifyTotp = async (e: React.FormEvent) => {
    e.preventDefault();
    setMfaError(null);
    const code = totpCode.replace(/\s+/g, '');
    if (code.length !== 6) {
      setMfaError('Enter the 6-digit code from your authenticator app.');
      return;
    }

    setMfaBusy(true);
    try {
      const { error } = await supabase.auth.mfa.challengeAndVerify({
        factorId,
        code
      });
      if (error) throw error;

      await logAdminSecurityEvent(
        mfaState === 'needs_enroll' ? 'admin_mfa_enrolled' : 'admin_mfa_verified',
        'info',
        { factor_id: factorId }
      );
      setTotpCode('');
      setMfaState('verified');
    } catch (err: any) {
      setMfaError(err?.message || 'Invalid verification code. Please try again.');
      await logAdminSecurityEvent('admin_mfa_failed', 'warning', { factor_id: factorId });
    } finally {
      setMfaBusy(false);
    }
  };

  const handleCopySecret = () => {
    if (!totpSecret) return;
    navigator.clipboard.writeText(totpSecret);
    setCopiedSecret(true);
    setTimeout(() => setCopiedSecret(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-brand-charcoal flex flex-col items-center justify-center p-6 text-white">
        <Wordmark size="lg" />
        <div className="mt-4 flex items-center gap-2 text-xs text-gray-300">
          <Loader2 size={15} className="animate-spin text-brand-orange" />
          <span>Verifying administrator session...</span>
        </div>
      </div>
    );
  }

  // 1. Unauthenticated -> Dedicated Admin Sign-In
  if (!isAuthenticated || !user) {
    const displayError = localError || authError;
    return (
      <div className="min-h-screen bg-brand-charcoal flex items-center justify-center p-4 font-sans">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden">
          <div className="bg-brand-charcoal-dark px-6 py-5 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-brand-orange flex items-center justify-center text-white">
                <ShieldCheck size={20} />
              </div>
              <div>
                <h1 className="text-sm font-bold text-white tracking-tight">LodgeHere Admin</h1>
                <p className="text-[11px] text-gray-400">Restricted Administrative Environment</p>
              </div>
            </div>
            <Lock size={16} className="text-gray-400" />
          </div>

          <form onSubmit={handleAdminSignIn} className="p-6 space-y-4">
            <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-600 leading-relaxed">
              Only provisioned administrators with verified email and MFA may sign in. Public registration is disabled.
            </div>

            {displayError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-start gap-2">
                <AlertTriangle size={15} className="shrink-0 mt-0.5" />
                <span>{displayError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-brand-charcoal mb-1.5">
                Administrator Email
              </label>
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@lodgehere.com"
                className="w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-brand-charcoal mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
              />
            </div>

            <button
              type="submit"
              disabled={signingIn}
              className="w-full py-2.5 px-4 rounded-lg bg-brand-orange hover:bg-brand-orange-hover disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              {signingIn ? <Loader2 size={16} className="animate-spin" /> : <KeyRound size={16} />}
              <span>{signingIn ? 'Signing in...' : 'Sign In to Admin Console'}</span>
            </button>
            <div className="relative my-2">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center text-[11px] uppercase">
                <span className="bg-white px-2 text-gray-400 font-semibold">or</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGoogleAdminSignIn}
              className="w-full py-2.5 px-4 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-brand-charcoal font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <span>Continue with Google</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  // 2. Authenticated non-admin -> Strict Access Denied
  if (user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-5 font-sans">
        <div className="max-w-md w-full bg-white rounded-2xl border border-gray-200 shadow-xl p-6 sm:p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
            <ShieldAlert size={28} />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-bold text-brand-charcoal">Access Denied</h1>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              Your account (<strong className="capitalize">{user.role}</strong>) is not authorized to access the LodgeHere Administrator Console. This attempt has been logged.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <button
              type="button"
              onClick={() => onNavigateOwnDashboard(user.role === 'landlord' ? 'landlord' : 'student')}
              className="flex-1 py-2.5 px-4 rounded-lg bg-brand-orange hover:bg-brand-orange-hover text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>My Dashboard</span>
              <ArrowRight size={14} />
            </button>
            <button
              type="button"
              onClick={logout}
              className="py-2.5 px-4 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <LogOut size={14} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Checking MFA assurance
  if (mfaState === 'checking') {
    return (
      <div className="min-h-screen bg-brand-charcoal flex flex-col items-center justify-center p-6 text-white">
        <Loader2 size={24} className="animate-spin text-brand-orange mb-3" />
        <p className="text-xs text-gray-300">Checking Multi-Factor Authentication assurance...</p>
      </div>
    );
  }

  // 4. MFA Enrollment or Verification Challenge
  if (mfaState === 'needs_enroll' || mfaState === 'needs_verify') {
    return (
      <div className="min-h-screen bg-brand-charcoal flex items-center justify-center p-4 font-sans">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden">
          <div className="bg-brand-charcoal-dark px-6 py-4 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-brand-orange flex items-center justify-center text-white">
                <KeyRound size={18} />
              </div>
              <div>
                <h1 className="text-sm font-bold text-white">
                  {mfaState === 'needs_enroll' ? 'Enroll Authenticator (MFA Required)' : 'Two-Factor Verification'}
                </h1>
                <p className="text-[11px] text-gray-400">{user.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={logout}
              className="text-xs text-gray-400 hover:text-white flex items-center gap-1"
            >
              <LogOut size={14} />
              <span>Sign out</span>
            </button>
          </div>

          <form onSubmit={handleVerifyTotp} className="p-6 space-y-4">
            {mfaState === 'needs_enroll' && (
              <div className="space-y-3">
                <p className="text-xs text-gray-600 leading-relaxed">
                  Administrator accounts require TOTP Multi-Factor Authentication. Scan this QR code with Google Authenticator, Authy, or 1Password, then enter the 6-digit code below.
                </p>
                {qrCodeSvg && (
                  <div className="flex justify-center p-3 bg-gray-50 border border-gray-200 rounded-xl">
                    <img src={qrCodeSvg} alt="TOTP MFA QR Code" className="w-40 h-40" />
                  </div>
                )}
                {totpSecret && (
                  <div className="flex items-center justify-between gap-2 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs">
                    <code className="font-mono text-brand-charcoal truncate">{totpSecret}</code>
                    <button
                      type="button"
                      onClick={handleCopySecret}
                      className="text-brand-orange-text hover:underline font-semibold flex items-center gap-1 shrink-0"
                    >
                      {copiedSecret ? <CheckCircle2 size={13} /> : <Copy size={13} />}
                      <span>{copiedSecret ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {mfaState === 'needs_verify' && (
              <p className="text-xs text-gray-600 leading-relaxed">
                Enter the 6-digit verification code from your authenticator app to unlock the administrator console.
              </p>
            )}

            {mfaError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-start gap-2">
                <AlertTriangle size={15} className="shrink-0 mt-0.5" />
                <span>{mfaError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-brand-charcoal mb-1.5">
                6-Digit Authenticator Code
              </label>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                className="w-full px-3 py-2.5 text-center tracking-[0.35em] font-mono text-lg bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
              />
            </div>

            <button
              type="submit"
              disabled={mfaBusy || totpCode.length !== 6}
              className="w-full py-2.5 px-4 rounded-lg bg-brand-orange hover:bg-brand-orange-hover disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              {mfaBusy && <Loader2 size={16} className="animate-spin" />}
              <span>{mfaState === 'needs_enroll' ? 'Verify & Complete Enrollment' : 'Verify & Enter Console'}</span>
            </button>
            <div className="relative my-2">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center text-[11px] uppercase">
                <span className="bg-white px-2 text-gray-400 font-semibold">or</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGoogleAdminSignIn}
              className="w-full py-2.5 px-4 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-brand-charcoal font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <span>Continue with Google</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
