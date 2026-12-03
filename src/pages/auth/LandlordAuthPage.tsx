import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { Wordmark } from "../../components/common/Wordmark";
import { ArrowLeft, Mail, Lock, User, AlertCircle, Building2 } from "lucide-react";

interface LandlordAuthPageProps {
  onBack: () => void;
  onNavigateLegal: (path: string) => void;
  onStudentSignIn: () => void;
}

export const LandlordAuthPage: React.FC<LandlordAuthPageProps> = ({
  onBack,
  onNavigateLegal,
  onStudentSignIn
}) => {
  const { signInWithGoogle, login, signup, authError, clearAuthError } = useAuth();
  const [emailMode, setEmailMode] = useState<"signup" | "signin">("signup");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [consentAgreed, setConsentAgreed] = useState(false);
  const [localError, setLocalError] = useState("");
  const [loading, setLoading] = useState(false);

  const errorMessage = localError || authError || "";

  const handleGoogleAuth = async () => {
    setLocalError("");
    clearAuthError();
    setLoading(true);
    try {
      await signInWithGoogle("landlord");
    } catch (err: any) {
      setLoading(false);
      setLocalError(err?.message || "Unable to start Google sign-in. Please try again.");
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError("");
    clearAuthError();

    if (!email.trim() || !password.trim()) {
      setLocalError("Please enter your email and password.");
      return;
    }

    if (password.length < 6) {
      setLocalError("Password must be at least 6 characters.");
      return;
    }

    if (emailMode === "signup") {
      if (fullName.trim().length < 2) {
        setLocalError("Please enter your full name (at least 2 characters).");
        return;
      }
      if (!consentAgreed) {
        setLocalError("Please agree to the Terms of Service and Privacy Policy.");
        return;
      }
    }

    setLoading(true);
    try {
      if (emailMode === "signin") {
        await login(email, password, "landlord");
      } else {
        await signup(fullName, email, password, "landlord", undefined, {
          role_confirmed: true,
          onboarding_completed: false
        });
      }
    } catch (err: any) {
      setLoading(false);
      const msg = err?.message || "Authentication failed. Please try again.";
      if (msg.includes("Invalid login credentials")) {
        setLocalError("Incorrect email or password. Please try again.");
      } else if (msg.includes("User already registered")) {
        setLocalError("An account with this email already exists. Switch to Sign In instead.");
      } else {
        setLocalError(msg);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-brand-charcoal transition-colors"
          >
            <ArrowLeft size={16} />
            <span>Back</span>
          </button>
          <Wordmark size="sm" />
          <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-orange-50 text-brand-orange border border-orange-200/60">
            Landlord
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-7 space-y-5">
          <div className="space-y-2 text-center">
            <div className="w-11 h-11 rounded-xl bg-orange-50 text-brand-orange flex items-center justify-center mx-auto">
              <Building2 size={22} />
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-brand-charcoal tracking-tight">
              Register as a Landlord
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              Create your landlord account in seconds. You can add your property listings whenever
              you&apos;re ready.
            </p>
          </div>

          {errorMessage && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Primary Option: Continue with Google */}
          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleAuth}
            className="w-full py-3 px-4 rounded-xl bg-brand-charcoal hover:bg-brand-charcoal-light text-white font-bold text-sm flex items-center justify-center gap-2.5 shadow-sm transition-colors disabled:opacity-60"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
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
            <span className="bg-white px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400 whitespace-nowrap">
              or continue with email
            </span>
            <div className="border-t border-gray-200 w-full" />
          </div>

          {/* Email Mode Toggle */}
          <div className="grid grid-cols-2 p-1 bg-gray-100 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setEmailMode("signup");
                setLocalError("");
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                emailMode === "signup"
                  ? "bg-white text-brand-charcoal shadow-sm"
                  : "text-gray-500 hover:text-brand-charcoal"
              }`}
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={() => {
                setEmailMode("signin");
                setLocalError("");
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                emailMode === "signin"
                  ? "bg-white text-brand-charcoal shadow-sm"
                  : "text-gray-500 hover:text-brand-charcoal"
              }`}
            >
              Sign In
            </button>
          </div>

          <form onSubmit={handleEmailSubmit} className="space-y-3.5">
            {emailMode === "signup" && (
              <div>
                <label className="block text-xs font-bold text-brand-charcoal mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Chidi Okafor"
                    className="w-full pl-9 pr-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-brand-charcoal mb-1">
                Email Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-charcoal mb-1">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    emailMode === "signup" ? "Create a password (min 6 chars)" : "Enter your password"
                  }
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
                />
              </div>
            </div>

            {emailMode === "signup" && (
              <label className="flex items-start gap-2 text-xs text-gray-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentAgreed}
                  onChange={(e) => setConsentAgreed(e.target.checked)}
                  className="mt-0.5 rounded border-gray-300 text-brand-orange focus:ring-brand-orange"
                />
                <span>
                  I agree to the{" "}
                  <button
                    type="button"
                    onClick={() => onNavigateLegal("/terms")}
                    className="font-semibold text-brand-orange-text underline"
                  >
                    Terms of Service
                  </button>{" "}
                  and{" "}
                  <button
                    type="button"
                    onClick={() => onNavigateLegal("/privacy")}
                    className="font-semibold text-brand-orange-text underline"
                  >
                    Privacy Policy
                  </button>
                  .
                </span>
              </label>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-sm transition-colors disabled:opacity-60"
            >
              {loading
                ? "Please wait..."
                : emailMode === "signup"
                ? "Continue with Email"
                : "Sign In as Landlord"}
            </button>
          </form>

          <div className="pt-3 border-t border-gray-100 text-center space-y-2">
            <p className="text-[11px] text-gray-500">
              No property details or photos needed right now — you can list properties later from
              your dashboard.
            </p>
            <p className="text-xs text-gray-500">
              Looking for student housing?{" "}
              <button
                type="button"
                onClick={onStudentSignIn}
                className="font-semibold text-brand-charcoal hover:text-brand-orange underline"
              >
                Student Sign In
              </button>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};
