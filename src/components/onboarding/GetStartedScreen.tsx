import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { UserRole } from "../../types/models";
import { Wordmark } from "../common/Wordmark";
import {
  Mail,
  Lock,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Building2,
  GraduationCap,
  User
} from "lucide-react";

interface GetStartedScreenProps {
  onStartEmailOnboarding: (email: string) => void;
  onBrowsePublic: () => void;
  onOpenLandlordAuth: () => void;
  onBackToIntro?: () => void;
  onNavigateLegal?: (path: string) => void;
}

const REGISTRATION_ROLES: { id: Exclude<UserRole, "admin">; label: string; icon: React.ReactNode }[] = [
  { id: "student", label: "Student", icon: <GraduationCap size={15} /> },
  { id: "landlord", label: "Landlord", icon: <Building2 size={15} /> }
];

export const GetStartedScreen: React.FC<GetStartedScreenProps> = ({
  onStartEmailOnboarding,
  onBrowsePublic,
  onOpenLandlordAuth,
  onBackToIntro,
  onNavigateLegal
}) => {
  const { signInWithGoogle, login, signup, authError, clearAuthError } = useAuth();
  const [selectedRole, setSelectedRole] = useState<Exclude<UserRole, "admin">>("student");
  const [emailPanelOpen, setEmailPanelOpen] = useState(false);
  const [emailMode, setEmailMode] = useState<"signin" | "signup">("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [consentAgreed, setConsentAgreed] = useState(false);

  useEffect(() => {
    if (authError) {
      setError(authError);
      clearAuthError();
    }
  }, [authError, clearAuthError]);

  const handleGoogleContinue = async () => {
    setError("");
    setLoading(true);
    try {
      await signInWithGoogle(selectedRole);
    } catch (err: any) {
      setLoading(false);
      setError(err?.message || "Unable to start Google sign-in. Please try again.");
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    if (emailMode === "signup" && !consentAgreed) {
      setError("Please agree to the Terms of Service and Privacy Policy.");
      return;
    }

    if (emailMode === "signup" && selectedRole === "student") {
      setError("");
      onStartEmailOnboarding(cleanEmail);
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (emailMode === "signup") {
      const cleanName = fullName.trim();
      if (cleanName.length < 2) {
        setError("Please enter your full name (at least 2 characters).");
        return;
      }

      setError("");
      setLoading(true);
      try {
        await signup(cleanName, cleanEmail, password, selectedRole);
      } catch (err: any) {
        setLoading(false);
        const msg = err?.message || "Unable to create account.";
        if (msg.includes("User already registered")) {
          setError("An account with this email already exists. Switch to Sign In instead.");
        } else {
          setError(msg);
        }
      }
      return;
    }

    setError("");
    setLoading(true);
    try {
      await login(cleanEmail, password, selectedRole);
    } catch (err: any) {
      setLoading(false);
      const msg = err?.message || "Unable to sign in.";
      if (msg.includes("Invalid login credentials")) {
        setError("Incorrect email or password. Please check and try again.");
      } else {
        setError(msg);
      }
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col justify-between p-5 sm:p-8 max-w-md mx-auto w-full">
      {/* Header */}
      <div className="flex items-center justify-between pt-1">
        {onBackToIntro ? (
          <button
            type="button"
            onClick={onBackToIntro}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-brand-charcoal py-1"
          >
            <ArrowLeft size={15} />
            <span>Back</span>
          </button>
        ) : (
          <Wordmark size="sm" />
        )}

        <button
          type="button"
          onClick={onBrowsePublic}
          className="text-xs font-semibold text-gray-500 hover:text-brand-charcoal"
        >
          Browse first
        </button>
      </div>

      {/* Main Auth Choices */}
      <div className="my-auto py-6 space-y-5">
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-widest text-brand-orange">
            Get Started
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal tracking-tight">
            Sign in or create your account.
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
            Save lodges, set your campus gate as home, and contact landlords directly.
          </p>
        </div>

        {/* Account Type Selector (Student, Landlord) */}
        <div className="space-y-1.5">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-gray-500">
            Account Type
          </span>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Account type">
            {REGISTRATION_ROLES.map((item) => {
              const active = selectedRole === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setSelectedRole(item.id);
                    setError("");
                  }}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    active
                      ? "border-brand-orange bg-brand-orange-light text-brand-orange shadow-sm"
                      : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-3">
          {/* 1. Primary Option: Continue with Google */}
          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleContinue}
            className="w-full py-3.5 px-4 rounded-2xl bg-brand-charcoal hover:bg-brand-charcoal-light text-white font-bold text-sm flex items-center justify-center gap-3 shadow-sm transition-colors disabled:opacity-60"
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

          {/* 2. Secondary Option: Continue with Email */}
          {!emailPanelOpen ? (
            <button
              type="button"
              disabled={loading}
              onClick={() => setEmailPanelOpen(true)}
              className="w-full py-3.5 px-4 rounded-2xl bg-gray-100 hover:bg-gray-200/80 text-brand-charcoal font-bold text-sm flex items-center justify-center gap-2.5 transition-colors"
            >
              <Mail size={17} />
              <span>Continue with Email</span>
            </button>
          ) : (
            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-3.5">
              <div className="grid grid-cols-2 p-1 bg-white rounded-xl border border-gray-200/80">
                <button
                  type="button"
                  onClick={() => {
                    setEmailMode("signin");
                    setError("");
                  }}
                  className={`py-2 text-xs font-bold rounded-lg transition-colors ${
                    emailMode === "signin"
                      ? "bg-brand-charcoal text-white"
                      : "text-gray-500 hover:text-brand-charcoal"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEmailMode("signup");
                    setError("");
                  }}
                  className={`py-2 text-xs font-bold rounded-lg transition-colors ${
                    emailMode === "signup"
                      ? "bg-brand-charcoal text-white"
                      : "text-gray-500 hover:text-brand-charcoal"
                  }`}
                >
                  New {selectedRole === "student" ? "Student" : "Landlord"}
                </button>
              </div>

              <form onSubmit={handleEmailSubmit} className="space-y-3">
                {emailMode === "signup" && selectedRole !== "student" && (
                  <div>
                    <label htmlFor="get-started-name" className="block text-xs font-semibold text-brand-charcoal mb-1">
                      Full Name
                    </label>
                    <div className="relative">
                      <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        id="get-started-name"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Chief Okey Mgbechi"
                        className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/40"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label htmlFor="get-started-email" className="block text-xs font-semibold text-brand-charcoal mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      id="get-started-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@university.edu.ng"
                      className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/40"
                    />
                  </div>
                </div>

                {(emailMode === "signin" || selectedRole !== "student") && (
                  <div>
                    <label htmlFor="get-started-password" className="block text-xs font-semibold text-brand-charcoal mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        id="get-started-password"
                        type="password"
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={emailMode === "signup" ? "Create a password (min 6 chars)" : "Enter your password"}
                        className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/40"
                      />
                    </div>
                  </div>
                )}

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
                        onClick={() => onNavigateLegal?.("/terms")}
                        className="font-semibold text-brand-orange-text underline"
                      >
                        Terms of Service
                      </button>{" "}
                      and{" "}
                      <button
                        type="button"
                        onClick={() => onNavigateLegal?.("/privacy")}
                        className="font-semibold text-brand-orange-text underline"
                      >
                        Privacy Policy
                      </button>.
                    </span>
                  </label>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                >
                  <span>
                    {loading
                      ? "Please wait..."
                      : emailMode === "signup"
                      ? selectedRole === "student"
                        ? "Continue"
                        : "Create Account"
                      : "Sign In"}
                  </span>
                  <ArrowRight size={15} />
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Landlord Separate Entry */}
      <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-xs">
        <span className="text-gray-500">Are you a property owner?</span>
        <button
          type="button"
          onClick={onOpenLandlordAuth}
          className="inline-flex items-center gap-1.5 font-bold text-brand-charcoal hover:text-brand-orange transition-colors"
        >
          <Building2 size={14} />
          <span>List Your Property</span>
        </button>
      </div>
    </div>
  );
};