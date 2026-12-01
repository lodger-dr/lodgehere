import { Analytics } from "@vercel/analytics/react";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { SchoolProvider, useSchool } from "./context/SchoolContext";
import { FilterProvider, useFilter } from "./context/FilterContext";
import { useListings } from "./hooks/useListings";
import { useSavedListings } from "./hooks/useSavedListings";
import { useEnquiries } from "./hooks/useEnquiries";
import { LandingPage } from "./pages/landing/LandingPage";
import { IntroSlides } from "./components/onboarding/IntroSlides";
import { GetStartedScreen } from "./components/onboarding/GetStartedScreen";
import { StudentOnboardingFlow, OnboardingStep } from "./components/onboarding/StudentOnboardingFlow";
import { ExplorePage } from "./pages/student/ExplorePage";
import { SavedPage } from "./pages/student/SavedPage";
import { EnquiriesPage } from "./pages/student/EnquiriesPage";
import { ProfilePage } from "./pages/student/ProfilePage";
import { LandlordDashboardPage } from "./pages/landlord/LandlordDashboardPage";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { BottomNav, StudentNavTab } from "./components/layout/BottomNav";
import { AuthModal } from "./components/auth/AuthModal";
import { InstallAppModal } from "./components/common/InstallAppModal";
import { AccommodationType, UserRole } from "./types/models";
import { Building2, Compass, ShieldCheck, LogOut, Loader2 } from "lucide-react";

const normalizePath = (p: string): string => {
  if (!p || p === "/") return "/";
  return p.replace(/\/+$/, "") || "/";
};

const MainApp: React.FC = () => {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const { schools, selectSchool, selectSchoolById } = useSchool();
  const { setAccommodationType } = useFilter();

  const [route, setRoute] = useState<string>(() => normalizePath(window.location.pathname));
  const [activeTab, setActiveTab] = useState<StudentNavTab>("explore");
  const [roleViewMode, setRoleViewMode] = useState<"portal" | "student_preview">("portal");
  const [pendingOnboardingEmail, setPendingOnboardingEmail] = useState<string>("");

  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authModalRole, setAuthModalRole] = useState<UserRole>("student");
  const [authModalPrompt, setAuthModalPrompt] = useState<string | undefined>(undefined);

  const { allListings } = useListings();
  const { userSavedListings } = useSavedListings(allListings);
  const { userEnquiries } = useEnquiries(allListings);

  const navigate = useCallback((to: string, replace = false) => {
    const clean = normalizePath(to);
    setRoute(clean);
    if (normalizePath(window.location.pathname) !== clean) {
      if (replace) {
        window.history.replaceState({}, "", clean);
      } else {
        window.history.pushState({}, "", clean);
      }
    }
  }, []);

  // Listen to browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizePath(window.location.pathname));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Sync selected school from authenticated student's saved profile
  useEffect(() => {
    if (user?.role === "student" && user.school_id) {
      selectSchoolById(user.school_id);
    }
  }, [user?.role, user?.school_id, selectSchoolById]);

  const isStudentIncomplete = Boolean(
    isAuthenticated &&
      user?.role === "student" &&
      (!user.onboarding_completed || !user.full_name?.trim() || !user.school_id)
  );

  // Automatic routing after session restoration, OAuth callback, login, or logout
  const prevAuthRef = useRef<boolean>(isAuthenticated);
  useEffect(() => {
    if (isLoading) return;

    const wasAuth = prevAuthRef.current;
    prevAuthRef.current = isAuthenticated;

    // Handle logout transition
    if (wasAuth && !isAuthenticated) {
      setRoleViewMode("portal");
      setActiveTab("explore");
      setPendingOnboardingEmail("");
      navigate("/", true);
      return;
    }

    if (isAuthenticated && user) {
      setAuthModalOpen(false);
      setPendingOnboardingEmail("");

      if (user.role === "admin") {
        if (route === "/" || route.startsWith("/app/get-started") || route.startsWith("/app/auth") || route.startsWith("/app/onboarding") || route === "/app") {
          navigate("/app/explore", true);
        }
        return;
      }

      if (user.role === "landlord") {
        if (route === "/" || route.startsWith("/app/get-started") || route.startsWith("/app/auth") || route.startsWith("/app/onboarding") || route === "/app") {
          navigate("/app/landlord", true);
        }
        return;
      }

      // Student role
      if (isStudentIncomplete) {
        if (!route.startsWith("/app/onboarding")) {
          const nextStep = !user.full_name?.trim()
            ? "/app/onboarding/name"
            : !user.school_id
            ? "/app/onboarding/school"
            : "/app/onboarding/notifications";
          navigate(nextStep, true);
        }
      } else {
        if (
          route === "/" ||
          route === "/app" ||
          route.startsWith("/app/get-started") ||
          route.startsWith("/app/auth") ||
          route.startsWith("/app/onboarding")
        ) {
          navigate("/app/explore", true);
        }
      }
    } else if (route === "/app/auth/callback") {
      // Unauthenticated callback fallback
      navigate("/app/get-started", true);
    }
  }, [isLoading, isAuthenticated, user, isStudentIncomplete, route, navigate]);

  // 1. Loading Gate: prevent landing page flash during session check or OAuth callback
  if (isLoading || route === "/app/auth/callback") {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 font-sans">
        <div className="w-14 h-14 rounded-2xl bg-brand-charcoal flex items-center justify-center p-2 shadow-lg shadow-brand-charcoal/20 mb-4">
          <svg width="32" height="32" viewBox="0 0 512 512" aria-hidden="true">
            <path
              d="M256 96 L400 216 L360 216 L360 384 C360 397 349 408 336 408 L176 408 C163 408 152 397 152 384 L152 216 L112 216 Z"
              fill="#F45B2A"
            />
            <circle cx="256" cy="272" r="44" fill="#FFFFFF" />
          </svg>
        </div>
        <div className="flex items-center gap-2 text-brand-charcoal font-bold text-lg tracking-tight">
          <span>LodgeHere</span>
          <span className="w-2 h-2 rounded-full bg-brand-orange" />
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
          <Loader2 size={14} className="animate-spin text-brand-orange" />
          <span>Restoring your session...</span>
        </div>
      </div>
    );
  }

  const openSignInModal = (role: UserRole = "student", prompt?: string) => {
    setAuthModalRole(role);
    setAuthModalPrompt(prompt);
    setAuthModalOpen(true);
  };

  // "Go to App" CTA handler from Marketing Landing Page
  const handleGoToApp = (schoolId?: string, accommodationType?: AccommodationType | "all") => {
    if (schoolId) {
      const target = schools.find((s) => s.id === schoolId);
      if (target) selectSchool(target);
    }
    if (accommodationType) {
      setAccommodationType(accommodationType);
    }

    if (isAuthenticated && user) {
      if (user.role === "landlord") navigate("/app/landlord");
      else if (isStudentIncomplete) navigate("/app/onboarding/name");
      else navigate("/app/explore");
      return;
    }

    const hasSeenIntro = localStorage.getItem("lh_intro_completed") === "true";
    if (hasSeenIntro && !schoolId) {
      navigate("/app/explore");
    } else if (schoolId) {
      // User searched a specific campus from landing hero -> open map discovery directly
      localStorage.setItem("lh_intro_completed", "true");
      navigate("/app/explore");
    } else {
      navigate("/app");
    }
  };

  // 2. Public Marketing Landing Page ("/")
  if (route === "/") {
    return (
      <>
        <LandingPage
          onExploreClick={handleGoToApp}
          onLandlordClick={() =>
            openSignInModal(
              "landlord",
              "Sign in or create a landlord account to list and manage your student lodges."
            )
          }
          onSignInClick={() => navigate("/app/get-started")}
        />
        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          defaultRole={authModalRole}
          promptMessage={authModalPrompt}
        />
        <InstallAppModal />
      </>
    );
  }

  // 3. Student Progressive Onboarding Routes ("/app/onboarding/*")
  if (route.startsWith("/app/onboarding")) {
    const stepFromRoute: OnboardingStep | undefined = route.endsWith("/school")
      ? "school"
      : route.endsWith("/notifications")
      ? "notifications"
      : route.endsWith("/name")
      ? "name"
      : undefined;

    return (
      <StudentOnboardingFlow
        initialStep={stepFromRoute}
        pendingEmail={pendingOnboardingEmail}
        onStepChange={(step) => {
          if (step === "name" || step === "school" || step === "notifications") {
            navigate(`/app/onboarding/${step}`, true);
          }
        }}
        onBackToGetStarted={() => navigate("/app/get-started")}
        onComplete={() => {
          localStorage.setItem("lh_intro_completed", "true");
          navigate("/app/explore", true);
        }}
      />
    );
  }

  // 4. Get Started / Authentication Choice ("/app/get-started")
  if (route === "/app/get-started") {
    return (
      <>
        <GetStartedScreen
          onStartEmailOnboarding={(email) => {
            setPendingOnboardingEmail(email);
            navigate("/app/onboarding/name");
          }}
          onBrowsePublic={() => {
            localStorage.setItem("lh_intro_completed", "true");
            navigate("/app/explore");
          }}
          onOpenLandlordAuth={() =>
            openSignInModal(
              "landlord",
              "Sign in or create a landlord account to list and manage your student lodges."
            )
          }
          onBackToIntro={() => navigate("/app")}
        />
        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          defaultRole={authModalRole}
          promptMessage={authModalPrompt}
        />
      </>
    );
  }

  // 5. First-Time App Entry Intro Slides ("/app")
  if (route === "/app" && !isAuthenticated) {
    return (
      <IntroSlides
        onGetStarted={() => {
          localStorage.setItem("lh_intro_completed", "true");
          navigate("/app/get-started");
        }}
        onBrowsePublic={() => {
          localStorage.setItem("lh_intro_completed", "true");
          navigate("/app/explore");
        }}
      />
    );
  }

  // 6. Main App Experience ("/app/explore", "/app/student", "/app/landlord")
  const isLandlord = user?.role === "landlord";
  const isAdmin = user?.role === "admin";

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* Privileged Role Navigation Bar (Admin / Landlord) */}
      {(isLandlord || isAdmin) && (
        <div className="bg-brand-charcoal text-white px-4 py-2 flex items-center justify-between text-xs z-40 border-b border-white/10">
          <div className="flex items-center gap-2 min-w-0">
            {isAdmin ? (
              <ShieldCheck size={16} className="text-brand-orange shrink-0" />
            ) : (
              <Building2 size={15} className="text-brand-orange shrink-0" />
            )}
            <span className="font-semibold truncate">
              {isAdmin ? "Administrator Console" : "Landlord Portal"}
            </span>
            <span className="text-gray-400 hidden sm:inline truncate">({user?.email})</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1 bg-white/10 p-0.5 rounded-lg">
              <button
                onClick={() => {
                  setRoleViewMode("portal");
                  if (isLandlord) navigate("/app/landlord");
                }}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
                  roleViewMode === "portal"
                    ? "bg-brand-orange text-white shadow-sm"
                    : "text-gray-300 hover:text-white"
                }`}
              >
                {isAdmin ? "Console" : "Dashboard"}
              </button>
              <button
                onClick={() => {
                  setRoleViewMode("student_preview");
                  navigate("/app/explore");
                }}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all flex items-center gap-1 ${
                  roleViewMode === "student_preview"
                    ? "bg-white text-brand-charcoal shadow-sm"
                    : "text-gray-300 hover:text-white"
                }`}
              >
                <Compass size={12} />
                <span>Student View</span>
              </button>
            </div>

            <button
              onClick={logout}
              className="p-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-1"
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline text-[11px] font-semibold">Sign Out</span>
            </button>
          </div>
        </div>
      )}

      {/* Screen Router */}
      {isAdmin && roleViewMode === "portal" ? (
        <AdminDashboardPage />
      ) : isLandlord && roleViewMode === "portal" ? (
        <LandlordDashboardPage />
      ) : (
        <>
          {activeTab === "explore" && (
            <ExplorePage onBackToLanding={() => navigate("/")} />
          )}
          {activeTab === "saved" && <SavedPage onExploreClick={() => setActiveTab("explore")} />}
          {activeTab === "enquiries" && <EnquiriesPage onExploreClick={() => setActiveTab("explore")} />}
          {activeTab === "profile" && <ProfilePage />}

          <BottomNav
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            savedCount={userSavedListings.length}
            enquiriesCount={userEnquiries.length}
          />
        </>
      )}

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        defaultRole={authModalRole}
        promptMessage={authModalPrompt}
      />
      <InstallAppModal />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <SchoolProvider>
        <FilterProvider>
          <MainApp />
          <Analytics />
        </FilterProvider>
      </SchoolProvider>
    </AuthProvider>
  );
}
