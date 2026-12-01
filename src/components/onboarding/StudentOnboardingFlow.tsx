import React, { useState, useMemo, useEffect } from "react";
import { useAuth, NotificationStatus } from "../../context/AuthContext";
import { useSchool } from "../../context/SchoolContext";
import { isSupabaseConfigured, supabase } from "../../lib/supabase";
import { calculateDistanceMiles } from "../../lib/mapUtils";
import { School } from "../../types/models";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  GraduationCap,
  Lock,
  Mail,
  MapPin,
  Search,
  User,
  AlertCircle,
  Building2,
  Loader2
} from "lucide-react";

export type OnboardingStep = "name" | "email" | "school" | "password" | "notifications";

interface StudentOnboardingFlowProps {
  initialStep?: OnboardingStep;
  pendingEmail?: string;
  onStepChange?: (step: OnboardingStep) => void;
  onBackToGetStarted: () => void;
  onComplete: () => void;
}

export const StudentOnboardingFlow: React.FC<StudentOnboardingFlowProps> = ({
  initialStep,
  pendingEmail,
  onStepChange,
  onBackToGetStarted,
  onComplete
}) => {
  const { user, signup, updateStudentProfile } = useAuth();
  const { schools, selectSchool, isSchoolLocationValid } = useSchool();

  const isEmailNewSignup = !user && Boolean(pendingEmail);
  const isGoogleUser = user?.auth_provider === "google";

  // Determine active sequence of steps
  const steps: OnboardingStep[] = useMemo(() => {
    if (isEmailNewSignup && !isGoogleUser) {
      return ["name", "email", "school", "password", "notifications"];
    }
    return ["name", "email", "school", "notifications"];
  }, [isEmailNewSignup, isGoogleUser]);

  const computeFirstIncompleteStep = (): OnboardingStep => {
    if (initialStep && steps.includes(initialStep)) return initialStep;
    if (!user) return "name";
    if (!user.full_name || !user.full_name.trim()) return "name";
    if (!user.school_id) return "school";
    if (!user.onboarding_completed) return "notifications";
    return "notifications";
  };

  const [currentStep, setCurrentStep] = useState<OnboardingStep>(computeFirstIncompleteStep);
  const [fullName, setFullName] = useState<string>(user?.full_name || "");
  const [email] = useState<string>(user?.email || pendingEmail || "");
  const [schoolSearch, setSchoolSearch] = useState<string>("");
  const [chosenSchoolId, setChosenSchoolId] = useState<string>(user?.school_id || "");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [saving, setSaving] = useState<boolean>(false);
  const [liveLodgeCount, setLiveLodgeCount] = useState<number | null>(null);
  const [loadingLodgeCount, setLoadingLodgeCount] = useState<boolean>(false);

  // Sync URL route when step changes
  useEffect(() => {
    onStepChange?.(currentStep);
  }, [currentStep, onStepChange]);

  // Keep fullName synced if user object finishes hydrating
  useEffect(() => {
    if (user?.full_name && !fullName) {
      setFullName(user.full_name);
    }
    if (user?.school_id && !chosenSchoolId) {
      setChosenSchoolId(user.school_id);
    }
  }, [user, fullName, chosenSchoolId]);

  const stepIndex = steps.indexOf(currentStep);
  const progressPercent = Math.round(((stepIndex + 1) / steps.length) * 100);

  const filteredSchools = useMemo(() => {
    const q = schoolSearch.trim().toLowerCase();
    if (!q) return schools;
    return schools.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.short_name.toLowerCase().includes(q) ||
        s.city_state.toLowerCase().includes(q)
    );
  }, [schools, schoolSearch]);

  const chosenSchool = useMemo(
    () => schools.find((s) => s.id === chosenSchoolId) || null,
    [schools, chosenSchoolId]
  );

  // Fetch & subscribe to realtime lodge count in the selected school area
  useEffect(() => {
    if (!chosenSchool || !isSchoolLocationValid(chosenSchool)) {
      setLiveLodgeCount(null);
      return;
    }
    if (!isSupabaseConfigured()) {
      setLiveLodgeCount(0);
      return;
    }

    let active = true;

    const fetchCount = async () => {
      setLoadingLodgeCount(true);
      try {
        let { data, error } = await (supabase.from("listings") as any)
          .select("id, latitude, longitude, listing_schools(school_id)")
          .eq("status", "published")
          .eq("availability", "available");

        if (error) {
          const fallback = await (supabase.from("listings") as any)
            .select("id, latitude, longitude")
            .eq("status", "published")
            .eq("availability", "available");
          data = fallback.data;
          error = fallback.error;
        }

        if (!active) return;
        if (error || !Array.isArray(data)) {
          setLiveLodgeCount(0);
          setLoadingLodgeCount(false);
          return;
        }

        const count = data.filter((item: any) => {
          const linkedToSchool = Array.isArray(item.listing_schools)
            ? item.listing_schools.some((s: any) => s.school_id === chosenSchool.id)
            : false;
          if (linkedToSchool) return true;
          if (typeof item.latitude === "number" && typeof item.longitude === "number") {
            const dist = calculateDistanceMiles(
              chosenSchool.campus_latitude,
              chosenSchool.campus_longitude,
              item.latitude,
              item.longitude
            );
            return dist <= 10;
          }
          return false;
        }).length;

        if (active) {
          setLiveLodgeCount(count);
          setLoadingLodgeCount(false);
        }
      } catch {
        if (active) setLoadingLodgeCount(false);
      }
    };

    fetchCount();

    const channel = supabase
      .channel(`school-lodge-count-${chosenSchool.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "listings" },
        () => {
          fetchCount();
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [chosenSchool, isSchoolLocationValid]);

  const handleBack = () => {
    setError("");
    if (stepIndex > 0) {
      setCurrentStep(steps[stepIndex - 1]);
    } else {
      onBackToGetStarted();
    }
  };

  const handleNameContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = fullName.trim();
    if (clean.length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }
    setError("");
    if (user) {
      setSaving(true);
      await updateStudentProfile({ full_name: clean });
      setSaving(false);
    }
    setCurrentStep("email");
  };

  const handleEmailContinue = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setCurrentStep("school");
  };

  const handleSelectSchool = (school: School) => {
    if (!isSchoolLocationValid(school)) {
      setError(`${school.short_name} does not have campus coordinates configured yet. Please select another campus.`);
      return;
    }
    setError("");
    setChosenSchoolId(school.id);
  };

  const handleSchoolContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chosenSchool || !isSchoolLocationValid(chosenSchool)) {
      setError("Please select your university campus to continue.");
      return;
    }
    setError("");
    // Apply selected school's stored coordinates as default discovery reference
    selectSchool(chosenSchool);

    if (user) {
      setSaving(true);
      await updateStudentProfile({ school_id: chosenSchool.id });
      setSaving(false);
      setCurrentStep("notifications");
    } else if (steps.includes("password")) {
      setCurrentStep("password");
    } else {
      setCurrentStep("notifications");
    }
  };

  const handlePasswordContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!chosenSchool) {
      setError("Please go back and select your school.");
      return;
    }

    setError("");
    setSaving(true);
    try {
      await signup(fullName.trim(), email, password, "student", "", {
        school_id: chosenSchool.id,
        onboarding_completed: false,
        notification_status: "default"
      });
      setSaving(false);
      setCurrentStep("notifications");
    } catch (err: any) {
      setSaving(false);
      const msg = err?.message || "Unable to create your account.";
      if (msg.includes("User already registered")) {
        setError("An account with this email already exists. Go back to Sign In instead.");
      } else {
        setError(msg);
      }
    }
  };

  const finishOnboarding = async (status: NotificationStatus) => {
    setSaving(true);
    if (chosenSchool) {
      selectSchool(chosenSchool);
    }
    await updateStudentProfile({
      full_name: fullName.trim() || user?.full_name,
      school_id: chosenSchool?.id || user?.school_id || null,
      notification_status: status,
      onboarding_completed: true
    });
    setSaving(false);
    onComplete();
  };

  const handleAllowNotifications = async () => {
    let finalStatus: NotificationStatus = "dismissed";
    if (typeof window !== "undefined" && "Notification" in window) {
      try {
        const result = await window.Notification.requestPermission();
        if (result === "granted") finalStatus = "granted";
        else if (result === "denied") finalStatus = "denied";
      } catch {
        finalStatus = "dismissed";
      }
    }
    await finishOnboarding(finalStatus);
  };

  const handleDismissNotifications = async () => {
    await finishOnboarding("dismissed");
  };

  return (
    <div className="min-h-screen bg-white flex flex-col justify-between p-5 sm:p-8 max-w-md mx-auto w-full">
      {/* Top Progress Bar */}
      <div className="space-y-4 pt-1">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-brand-charcoal py-1"
          >
            <ArrowLeft size={15} />
            <span>Back</span>
          </button>

          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
            Step {stepIndex + 1} of {steps.length}
          </span>
        </div>

        <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-brand-orange transition-all duration-300 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Step Content */}
      <div className="my-auto py-8">
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* STEP 1: NAME */}
        {currentStep === "name" && (
          <form onSubmit={handleNameContinue} className="space-y-6 animate-fade-in">
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-widest text-brand-orange">
                Your Profile
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal tracking-tight">
                What should we call you?
              </h1>
              <p className="text-xs sm:text-sm text-gray-600">
                Landlords will see this name when you send an enquiry.
              </p>
            </div>

            <div>
              <label htmlFor="onboarding-name" className="block text-xs font-semibold text-brand-charcoal mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  id="onboarding-name"
                  type="text"
                  required
                  autoFocus
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Chidubem Okafor"
                  className="w-full pl-10 pr-4 py-3 text-sm bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-orange/40 focus:bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving || !fullName.trim()}
              className="w-full py-3.5 rounded-2xl bg-brand-charcoal hover:bg-brand-orange text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              <span>{saving ? "Saving..." : "Continue"}</span>
              <ArrowRight size={16} />
            </button>
          </form>
        )}

        {/* STEP 2: EMAIL CONFIRMATION */}
        {currentStep === "email" && (
          <form onSubmit={handleEmailContinue} className="space-y-6 animate-fade-in">
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-widest text-brand-orange">
                Account Email
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal tracking-tight">
                Confirm your email
              </h1>
              <p className="text-xs sm:text-sm text-gray-600">
                We will use this email for your LodgeHere account and saved lodges.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-brand-orange shrink-0">
                <Mail size={18} />
              </div>
              <div className="min-w-0 flex-1">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  Verified Email
                </span>
                <p className="text-sm font-bold text-brand-charcoal truncate">{email}</p>
              </div>
              <Check size={18} className="text-emerald-600 shrink-0" />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-brand-charcoal hover:bg-brand-orange text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <span>Continue</span>
              <ArrowRight size={16} />
            </button>
          </form>
        )}

        {/* STEP 3: SCHOOL SELECTION (MANDATORY, SEARCHABLE, NO GPS) */}
        {currentStep === "school" && (
          <form onSubmit={handleSchoolContinue} className="space-y-5 animate-fade-in">
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-widest text-brand-orange">
                Campus Location
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal tracking-tight">
                Which school do you attend?
              </h1>
              <p className="text-xs sm:text-sm text-gray-600">
                We centre your lodge map on your campus gate—no device GPS required.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="search"
                value={schoolSearch}
                onChange={(e) => setSchoolSearch(e.target.value)}
                placeholder="Search university (e.g. UNN, FUTO, IMSU)..."
                aria-label="Search university"
                className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/40 focus:bg-white"
              />
            </div>

            {/* Canonical School List */}
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {filteredSchools.length === 0 ? (
                <p className="text-xs text-gray-500 text-center py-6">
                  No matching campus found. Try another search term.
                </p>
              ) : (
                filteredSchools.map((school) => {
                  const selected = chosenSchoolId === school.id;
                  const validCoords = isSchoolLocationValid(school);
                  return (
                    <button
                      key={school.id}
                      type="button"
                      disabled={!validCoords}
                      onClick={() => handleSelectSchool(school)}
                      className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all ${
                        selected
                          ? "border-brand-orange bg-brand-orange-light/50 shadow-sm"
                          : validCoords
                          ? "border-gray-200 bg-white hover:border-gray-300"
                          : "border-gray-100 bg-gray-50 opacity-60 cursor-not-allowed"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            selected
                              ? "bg-brand-orange text-white"
                              : "bg-gray-100 text-brand-charcoal"
                          }`}
                        >
                          <GraduationCap size={18} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-bold text-brand-charcoal truncate">
                            {school.name} ({school.short_name})
                          </div>
                          <div className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                            <MapPin size={11} className="shrink-0" />
                            <span className="truncate">
                              {validCoords ? school.city_state : "Location coordinates pending"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {selected && (
                        <div className="w-5 h-5 rounded-full bg-brand-orange text-white flex items-center justify-center shrink-0">
                          <Check size={12} />
                        </div>
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {chosenSchool && (
              <div className="p-3.5 rounded-2xl border border-brand-orange/35 bg-brand-orange-light/60 flex items-center gap-3 shadow-sm">
                <div className="w-9 h-9 rounded-xl bg-brand-orange-light text-brand-orange flex items-center justify-center shrink-0">
                  {loadingLodgeCount ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Building2 size={16} />
                  )}
                </div>
                <div className="text-xs text-brand-charcoal">
                  {loadingLodgeCount ? (
                    <span>Checking available lodges near {chosenSchool.short_name}...</span>
                  ) : liveLodgeCount !== null ? (
                    <span>
                      <strong>{liveLodgeCount}</strong>{" "}
                      {liveLodgeCount === 1 ? "lodge" : "lodges"} currently available in the{" "}
                      <strong>{chosenSchool.short_name}</strong> area right now.
                    </span>
                  ) : null}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={saving || !chosenSchool}
              className="w-full py-3.5 rounded-2xl bg-brand-charcoal hover:bg-brand-orange text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              <span>{saving ? "Saving..." : "Continue"}</span>
              <ArrowRight size={16} />
            </button>
          </form>
        )}

        {/* STEP 4: PASSWORD (EMAIL SIGNUP ONLY) */}
        {currentStep === "password" && (
          <form onSubmit={handlePasswordContinue} className="space-y-5 animate-fade-in">
            {chosenSchool && liveLodgeCount !== null && (
              <div className="p-3 rounded-xl bg-brand-orange-light/60 border border-brand-orange/25 text-xs text-brand-charcoal flex items-center gap-2">
                <Building2 size={15} className="text-brand-orange shrink-0" />
                <span>
                  <strong>{liveLodgeCount}</strong>{" "}
                  {liveLodgeCount === 1 ? "lodge" : "lodges"} available around{" "}
                  <strong>{chosenSchool.short_name}</strong> right now.
                </span>
              </div>
            )}
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-widest text-brand-orange">
                Account Security
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal tracking-tight">
                Create a password
              </h1>
              <p className="text-xs sm:text-sm text-gray-600">
                Use at least 6 characters so you can sign back in anytime.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label htmlFor="onboarding-password" className="block text-xs font-semibold text-brand-charcoal mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    id="onboarding-password"
                    type="password"
                    required
                    minLength={6}
                    autoFocus
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full pl-10 pr-4 py-3 text-sm bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-orange/40 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="onboarding-confirm-password" className="block text-xs font-semibold text-brand-charcoal mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    id="onboarding-confirm-password"
                    type="password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full pl-10 pr-4 py-3 text-sm bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-orange/40 focus:bg-white"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving || password.length < 6}
              className="w-full py-3.5 rounded-2xl bg-brand-charcoal hover:bg-brand-orange text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              <span>{saving ? "Creating Account..." : "Continue"}</span>
              <ArrowRight size={16} />
            </button>
          </form>
        )}

        {/* STEP 5: NOTIFICATION PERMISSION */}
        {currentStep === "notifications" && (
          <div className="space-y-6 text-center animate-fade-in">
            {chosenSchool && liveLodgeCount !== null && (
              <div className="p-3 rounded-xl bg-brand-orange-light/60 border border-brand-orange/25 text-xs text-brand-charcoal flex items-center justify-center gap-2 text-left">
                <Building2 size={15} className="text-brand-orange shrink-0" />
                <span>
                  <strong>{liveLodgeCount}</strong>{" "}
                  {liveLodgeCount === 1 ? "lodge" : "lodges"} available around{" "}
                  <strong>{chosenSchool.short_name}</strong> right now.
                </span>
              </div>
            )}
            <div className="w-16 h-16 rounded-3xl bg-brand-orange-light text-brand-orange flex items-center justify-center mx-auto">
              <Bell size={28} />
            </div>

            <div className="space-y-2.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal tracking-tight">
                Stay Updated
              </h1>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed max-w-xs mx-auto">
                Allow notifications so LodgeHere can keep you informed about important accommodation updates, replies and activity on your account.
              </p>
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                disabled={saving}
                onClick={handleAllowNotifications}
                className="w-full py-3.5 rounded-2xl bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-sm transition-colors shadow-sm disabled:opacity-60"
              >
                {saving ? "Finishing setup..." : "Allow Notifications"}
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={handleDismissNotifications}
                className="w-full py-3.5 rounded-2xl bg-gray-100 hover:bg-gray-200/80 text-brand-charcoal font-semibold text-sm transition-colors disabled:opacity-60"
              >
                Don&apos;t Allow
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer note */}
      <p className="text-[11px] text-center text-gray-400 pb-1">
        Your progress is saved automatically.
      </p>
    </div>
  );
};
