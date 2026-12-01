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
import { CookieConsentBanner, CookiePreference, getStoredCookiePreference } from "./components/common/CookieConsentBanner";
import { LegalPage, LegalPageType } from "./pages/legal/LegalPages";
import { Wordmark } from "./components/common/Wordmark";
import { AccommodationType, UserRole } from "./types/models";
import { Building2, ShieldCheck, ShieldAlert, LogOut, Loader2, ArrowRight } from "lucide-react";

const normalizePath = (p: string): string => {
  if (!p || p === "/") return "/";
  return p.replace(/\/+$/, "") || "/";
};

const getDashboardRoute = (role: UserRole): string => {
  switch (role) {
    case "admin":
      return "/app/admin";
    case "landlord":
      return "/app/landlord";
    default:
      return "/app/explore";
  }
};

const getProtectedRouteRole = (path: string): UserRole | null => {
  if (path === "/app/admin" || path.startsWith("/app/admin/")) return "admin";
  if (path === "/app/landlord" || path.startsWith("/app/landlord/")) return "landlord";
  if (path === "/app/student" || path.startsWith("/app/student/")) return "student";
  return null;
};

interface MainAppProps {
  onCookiePreferenceChange: (pref: "all" | "essential") => void;
}

const MainApp: React.FC<MainAppProps> = ({ onCookiePreferenceChange }) => {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const { schools, selectSchool, selectSchoolById } = useSchool();
  const { setAccommodationType } = useFilter();

  const [route, setRoute] = useState<string>(() => normalizePath(window.location.pathname));
  const [activeTab, setActiveTab] = useState<StudentNavTab>("explore");
  const [pendingOnboardingEmail, setPendingOnboardingEmail] = useState<string>("");

  const [cookieBannerForceOpen, setCookieBannerForceOpen] = useState<boolean>(false);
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
      setActiveTab("explore");
      setPendingOnboardingEmail("");
      navigate("/", true);
      return;
    }

    const isEntryRoute =
      route === "/" ||
      route === "/app" ||
      route.startsWith("/app/get-started") ||
      route.startsWith("/app/auth");

    if (isAuthenticated && user) {
      setAuthModalOpen(false);
      setPendingOnboardingEmail("");

      if (user.role === "admin" || user.role === "landlord") {
        if (isEntryRoute || route.startsWith("/app/onboarding")) {
          navigate(getDashboardRoute(user.role), true);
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
      } else if (isEntryRoute || route.startsWith("/app/onboarding")) {
        navigate("/app/explore", true);
      }
    } else {
      // Unauthenticated user on callback or protected dashboard routes -> send to Get Started
      if (route === "/app/auth/callback" || getProtectedRouteRole(route) !== null) {
        navigate("/app/get-started", true);
      }
    }
  }, [isLoading, isAuthenticated, user, isStudentIncomplete, route, navigate]);

  // 1. Loading Gate: prevent landing page flash during session check or OAuth callback
  if (isLoading || route === "/app/auth/callback") {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 font-sans">
        <Wordmark size="xl" />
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
      if (user.role === "student" && isStudentIncomplete) {
        navigate("/app/onboarding/name");
      } else {
        navigate(getDashboardRoute(user.role));
      }
      return;
    }

    const hasSeenIntro = localStorage.getItem("lh_intro_completed") === "true";
    if (hasSeenIntro && !schoolId) {
      navigate("/app/explore");
    } else if (schoolId) {
      localStorage.setItem("lh_intro_completed", "true");
      navigate("/app/explore");
    } else {
      navigate("/app");
    }
  };

  // 1b. Legal & Data Deletion Routes ("/privacy", "/terms", "/cookies", "/data-deletion")
  const legalRoutes: Record<string, LegalPageType> = {
    "/privacy": "privacy",
    "/terms": "terms",
    "/cookies": "cookies",
    "/data-deletion": "data-deletion"
  };
  const activeLegalPage = legalRoutes[route];
  if (activeLegalPage) {
    return (
      <>
        <LegalPage
          page={activeLegalPage}
          onNavigate={(to) => navigate(to)}
          onBack={() => navigate("/")}
        />
        <CookieConsentBanner
          forceOpen={cookieBannerForceOpen}
          onCloseForce={() => setCookieBannerForceOpen(false)}
          onOpenCookiePolicy={() => navigate("/cookies")}
          onPreferenceChange={onCookiePreferenceChange}
        />
      </>
    );
  }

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
          onNavigateLegal={(path) => navigate(path)}
          onOpenCookieSettings={() => setCookieBannerForceOpen(true)}
        />
        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          defaultRole={authModalRole}
          promptMessage={authModalPrompt}
          onNavigateLegal={(path) => navigate(path)}
        />
        <InstallAppModal />
        <CookieConsentBanner
          forceOpen={cookieBannerForceOpen}
          onCloseForce={() => setCookieBannerForceOpen(false)}
          onOpenCookiePolicy={() => navigate("/cookies")}
          onPreferenceChange={onCookiePreferenceChange}
        />
      </>
    );
  }

  // 3. Strict Role-Based Access Guard on Protected Dashboard URLs
  const requiredRole = getProtectedRouteRole(route);
  if (requiredRole !== null) {
    if (!isAuthenticated || !user) {
      return null; // Handled by redirect effect to /app/get-started
    }
    if (user.role !== requiredRole) {
      const ownDashboard = getDashboardRoute(user.role);
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-5 font-sans">
          <div className="max-w-md w-full bg-white rounded-3xl border border-gray-100 shadow-xl p-6 sm:p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <ShieldAlert size={28} />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-xl font-extrabold text-brand-charcoal">Access Denied</h1>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                Your account is registered as <strong className="capitalize">{user.role}</strong> and cannot access the{" "}
                <strong className="capitalize">{requiredRole}</strong> dashboard.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate(ownDashboard, true)}
              className="w-full py-3 px-4 rounded-xl bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <span>Go to My Dashboard</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      );
    }
  }

  // 4. Student Progressive Onboarding Routes ("/app/onboarding/*") - Students / New Signups only
  if (route.startsWith("/app/onboarding")) {
    if (isAuthenticated && user && user.role !== "student") {
      navigate(getDashboardRoute(user.role), true);
      return null;
    }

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

  // 5. Get Started / Authentication Choice ("/app/get-started")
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
          onNavigateLegal={(path) => navigate(path)}
        />
        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          defaultRole={authModalRole}
          promptMessage={authModalPrompt}
          onNavigateLegal={(path) => navigate(path)}
        />
      </>
    );
  }

  // 6. First-Time App Entry Intro Slides ("/app")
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

  // 7. Role-Isolated Dashboards (Admin / Landlord / Lecturer)
  if (isAuthenticated && user?.role === "admin") {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
        <div className="bg-brand-charcoal text-white px-4 py-2.5 flex items-center justify-between text-xs z-40 border-b border-white/10">
          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck size={16} className="text-brand-orange shrink-0" />
            <span className="font-semibold truncate">Administrator Console</span>
            <span className="text-gray-400 hidden sm:inline truncate">({user.email})</span>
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
        <AdminDashboardPage />
        <InstallAppModal />
      </div>
    );
  }

  if (isAuthenticated && user?.role === "landlord") {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
        <div className="bg-brand-charcoal text-white px-4 py-2.5 flex items-center justify-between text-xs z-40 border-b border-white/10">
          <div className="flex items-center gap-2 min-w-0">
            <Building2 size={15} className="text-brand-orange shrink-0" />
            <span className="font-semibold truncate">Landlord Portal</span>
            <span className="text-gray-400 hidden sm:inline truncate">({user.email})</span>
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
        <LandlordDashboardPage />
        <InstallAppModal />
      </div>
    );
  }

  // 8. Public & Student Discovery Experience ("/app/explore", "/app/lodges/:id", "/app/student")
  const lodgeMatch = route.match(/^\/app\/lodges\/([^/]+)$/);
  const initialListingId = lodgeMatch ? decodeURIComponent(lodgeMatch[1]) : undefined;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {activeTab === "explore" && (
        <ExplorePage
          onBackToLanding={() => navigate("/")}
          initialListingId={initialListingId}
          onRequireAuth={() => openSignInModal("student", "Sign in or create an account to explore more lodges and contact landlords.")}
        />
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
  const [cookiePref, setCookiePref] = useState<CookiePreference>(() => getStoredCookiePreference());

  return (
    <AuthProvider>
      <SchoolProvider>
        <FilterProvider>
          <MainApp onCookiePreferenceChange={setCookiePref} />
          {cookiePref === "all" && <Analytics />}
        </FilterProvider>
      </SchoolProvider>
    </AuthProvider>
  );
}