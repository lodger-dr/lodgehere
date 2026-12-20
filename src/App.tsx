import { Analytics } from "@vercel/analytics/react";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { SchoolProvider, useSchool } from "./context/SchoolContext";
import { FilterProvider, useFilter } from "./context/FilterContext";
import { useListings } from "./hooks/useListings";
import { useSavedListings } from "./hooks/useSavedListings";
import { useEnquiries } from "./hooks/useEnquiries";
import { LandingPage } from "./pages/landing/LandingPage";
import { LandlordAuthPage } from "./pages/auth/LandlordAuthPage";
import { IntroSlides } from "./components/onboarding/IntroSlides";
import { GetStartedScreen } from "./components/onboarding/GetStartedScreen";
import { StudentOnboardingFlow, OnboardingStep } from "./components/onboarding/StudentOnboardingFlow";
import { LandlordOnboardingFlow } from "./components/onboarding/LandlordOnboardingFlow";
import { AccountRoleScreen } from "./components/onboarding/AccountRoleScreen";
import { AccountConflictScreen } from "./components/onboarding/AccountConflictScreen";
import { LandlordOnboardingStep } from "./types/models";
import { ExplorePage } from "./pages/student/ExplorePage";
import { SavedPage } from "./pages/student/SavedPage";
import { EnquiriesPage } from "./pages/student/EnquiriesPage";
import { ProfilePage } from "./pages/student/ProfilePage";
import { LandlordDashboardPage } from "./pages/landlord/LandlordDashboardPage";
import { LandlordKycPage } from "./pages/landlord/LandlordKycPage";
import { AdminAuthGate } from "./components/admin/AdminAuthGate";
const AdminDashboardPage = React.lazy(() => import("./pages/admin/AdminDashboardPage").then((m) => ({ default: m.AdminDashboardPage })));

import { BottomNav, StudentNavTab } from "./components/layout/BottomNav";
import { AuthModal } from "./components/auth/AuthModal";
import { InstallAppModal } from "./components/common/InstallAppModal";
import { CookieConsentBanner, CookiePreference, getStoredCookiePreference } from "./components/common/CookieConsentBanner";
import { LegalPage, LegalPageType } from "./pages/legal/LegalPages";
import { BlogHomePage } from "./pages/blog/BlogHomePage";
import { BlogCategoryPage } from "./pages/blog/BlogCategoryPage";
import { BlogArticlePage } from "./pages/blog/BlogArticlePage";
import { SplashScreen } from "./components/common/SplashScreen";
import { AccommodationType, UserRole } from "./types/models";
import { applyRouteSeo } from "./lib/seo";
import { getDashboardRoute, getProtectedRouteRole, getAuthenticatedRedirectRoute } from "./lib/authRouting";
import { recordSessionAttribution, trackEvent } from "./lib/analytics";
import { ShieldAlert, ArrowRight } from "lucide-react";

const normalizePath = (p: string): string => {
  if (!p || p === "/") return "/";
  return p.replace(/\/+$/, "") || "/";
};



interface MainAppProps {
  onCookiePreferenceChange: (pref: "all" | "essential") => void;
}

const MainApp: React.FC<MainAppProps> = ({ onCookiePreferenceChange }) => {
  const { user, isAuthenticated, isLoading, roleConflict, clearRoleConflict, logout } = useAuth();
  const { schools, selectSchool, selectSchoolById } = useSchool();
  const { setAccommodationType } = useFilter();

  const [route, setRoute] = useState<string>(() => normalizePath(window.location.pathname));
  const [activeTab, setActiveTab] = useState<StudentNavTab>("explore");
  const [pendingOnboardingEmail, setPendingOnboardingEmail] = useState<string>("");
  const [splashVisible, setSplashVisible] = useState<boolean>(true);
  const handleSplashComplete = useCallback(() => setSplashVisible(false), []);

  const [cookieBannerForceOpen, setCookieBannerForceOpen] = useState<boolean>(false);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authModalRole, setAuthModalRole] = useState<UserRole>("student");
  const [authModalPrompt, setAuthModalPrompt] = useState<string | undefined>(undefined);

  const { allListings, addListing, updateListing } = useListings();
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

  // Record referrer/UTM attribution once per session
  useEffect(() => {
    recordSessionAttribution();
  }, []);

  // Update document title, meta description, canonical URL, and robots on route changes
  useEffect(() => {
    applyRouteSeo(route);
  }, [route]);

  // Track landing page view once per session when visiting "/"
  const landingTrackedRef = useRef<boolean>(false);
  useEffect(() => {
    if (route === "/" && !landingTrackedRef.current) {
      landingTrackedRef.current = true;
      void trackEvent("landing_viewed", { route: "/" });
    }
  }, [route]);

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

  const isLandlordIncomplete = Boolean(
    isAuthenticated &&
      user?.role === "landlord" &&
      !user.onboarding_completed
  );

  const authenticatedRedirect =
    !isLoading && isAuthenticated && user
      ? getAuthenticatedRedirectRoute({
          route,
          user,
          roleConflict,
          isStudentIncomplete,
          isLandlordIncomplete
        })
      : null;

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

    if (isAuthenticated && user) {
      setAuthModalOpen(false);
      setPendingOnboardingEmail("");

      if (authenticatedRedirect) {
        navigate(authenticatedRedirect, true);
      }
    } else {
      // Unauthenticated user on callback or protected dashboard routes -> send to Get Started
      if (route === "/app/auth/callback" || getProtectedRouteRole(route) !== null) {
        navigate("/app/get-started", true);
      }
    }
  }, [isLoading, isAuthenticated, user, authenticatedRedirect, route, navigate]);

  const isAuthBusy = isLoading || route === "/app/auth/callback" || authenticatedRedirect !== null;

  const renderRouteContent = () => {
    // 0. Dedicated Protected Admin Route (/oluwaferanmitheadmin and /app/admin)
    if (
      route === "/oluwaferanmitheadmin" ||
      route.startsWith("/oluwaferanmitheadmin/") ||
      route === "/app/admin" ||
      route.startsWith("/app/admin/")
    ) {
      return (
        <AdminAuthGate onNavigateOwnDashboard={(role) => navigate(getDashboardRoute(role), true)}>
          <React.Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center text-xs text-gray-500">Loading Admin Console...</div>}>
            <AdminDashboardPage />
          </React.Suspense>
        </AdminAuthGate>
      );
    }

    if (isAuthBusy) {
      return null;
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
          onBack={() => navigate(isAuthenticated && user ? getDashboardRoute(user.role) : "/")}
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

  // 1c. Public Blog Routes ("/blog", "/blog/category/:slug", "/blog/:slug")
  if (route === "/blog") {
    return (
      <>
        <BlogHomePage
          onNavigate={(path) => navigate(path)}
          onExploreClick={() => handleGoToApp()}
          onLandlordClick={() => navigate("/app/auth/landlord")}
          onSignInClick={() => navigate("/app/get-started")}
          onOpenCookieSettings={() => setCookieBannerForceOpen(true)}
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

  const blogCategoryMatch = route.match(/^\/blog\/category\/([^/]+)$/);
  if (blogCategoryMatch) {
    return (
      <>
        <BlogCategoryPage
          categorySlug={decodeURIComponent(blogCategoryMatch[1])}
          onNavigate={(path) => navigate(path)}
          onExploreClick={() => handleGoToApp()}
          onLandlordClick={() => navigate("/app/auth/landlord")}
          onSignInClick={() => navigate("/app/get-started")}
          onOpenCookieSettings={() => setCookieBannerForceOpen(true)}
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

  const blogArticleMatch = route.match(/^\/blog\/([^/]+)$/);
  if (blogArticleMatch) {
    return (
      <>
        <BlogArticlePage
          slug={decodeURIComponent(blogArticleMatch[1])}
          onNavigate={(path) => navigate(path)}
          onExploreClick={() => handleGoToApp()}
          onLandlordClick={() => navigate("/app/auth/landlord")}
          onSignInClick={() => navigate("/app/get-started")}
          onOpenCookieSettings={() => setCookieBannerForceOpen(true)}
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

  // 2. Public Marketing Landing Page ("/")
  if (route === "/") {
    return (
      <>
        <LandingPage
          onExploreClick={(schoolId, accommodationType) => {
            void trackEvent("cta_clicked", { cta: "explore", schoolId: schoolId || null, accommodationType: accommodationType || "all" });
            handleGoToApp(schoolId, accommodationType);
          }}
          onLandlordClick={() => {
            void trackEvent("cta_clicked", { cta: "landlord" });
            navigate("/app/auth/landlord");
          }}
          onSignInClick={() => {
            void trackEvent("cta_clicked", { cta: "sign_in" });
            navigate("/app/get-started");
          }}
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

  // 3b. Account-Role Conflict Route ("/app/account-conflict")
  if (isAuthenticated && user && roleConflict) {
    return (
      <AccountConflictScreen
        email={user.email}
        conflict={roleConflict}
        onContinueToDashboard={(role) => {
          clearRoleConflict();
          navigate(getDashboardRoute(role), true);
        }}
        onSignOut={async () => {
          await logout();
          navigate("/app/get-started", true);
        }}
      />
    );
  }

  // 3c. Choose Account Type ("/app/onboarding/role")
  if (isAuthenticated && user && !user.role_confirmed && user.role !== "admin") {
    return (
      <AccountRoleScreen
        onRoleConfirmed={(role) => {
          if (role === "landlord") {
            navigate("/app/onboarding/landlord/profile", true);
          } else {
            navigate("/app/onboarding/name", true);
          }
        }}
      />
    );
  }

  // 3d. Landlord Progressive Onboarding Routes ("/app/onboarding/landlord/*")
  if (route.startsWith("/app/onboarding/landlord")) {
    if (!isAuthenticated || !user) {
      return null;
    }
    if (user.role !== "landlord") {
      navigate(getDashboardRoute(user.role), true);
      return null;
    }

    const landlordId = user.landlordProfile?.id || user.id;
    const myLandlordListings = allListings.filter(
      (l) => l.landlord_id === landlordId || l.landlord?.user_id === user.id
    );
    const validSteps: LandlordOnboardingStep[] = [
      "profile",
      "property",
      "location",
      "details",
      "photos",
      "verification",
      "review",
      "notifications"
    ];
    const lastSeg = route.split("/").pop() as LandlordOnboardingStep | undefined;
    const stepFromRoute = lastSeg && validSteps.includes(lastSeg) ? lastSeg : undefined;

    return (
      <LandlordOnboardingFlow
        mode="onboarding"
        initialStep={stepFromRoute}
        myListings={myLandlordListings}
        addListing={addListing}
        updateListing={updateListing}
        onStepChange={(step) => {
          navigate(`/app/onboarding/landlord/${step}`, true);
        }}
        onComplete={() => {
          navigate("/app/landlord", true);
        }}
      />
    );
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

  // 4b. Dedicated Landlord Authentication Page ("/app/auth/landlord")
  if (route === "/app/auth/landlord") {
    return (
      <LandlordAuthPage
        onBack={() => navigate("/")}
        onNavigateLegal={(path) => navigate(path)}
        onStudentSignIn={() => navigate("/app/get-started")}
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
          onOpenLandlordAuth={() => navigate("/app/auth/landlord")}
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
    navigate("/oluwaferanmitheadmin", true);
    return null;
  }

  if (isAuthenticated && user?.role === "landlord") {
    if (route === "/app/landlord/verify") {
      return <LandlordKycPage onBackToDashboard={() => navigate("/app/landlord")} />;
    }
    return (
      <>
        <LandlordDashboardPage onNavigateVerify={() => navigate("/app/landlord/verify")} />
        <InstallAppModal />
      </>
    );
  }

  // 8. Public & Student Discovery Experience ("/app/explore", "/app/lodges/:id", "/app/student")
  const lodgeMatch = route.match(/^\/app\/lodges\/([^/]+)$/);
  const initialListingId = lodgeMatch ? decodeURIComponent(lodgeMatch[1]) : undefined;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {activeTab === "explore" && (
        <ExplorePage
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

  return (
    <>
      {!isAuthBusy && renderRouteContent()}
      {(splashVisible || isAuthBusy) && (
        <SplashScreen
          isReady={!isAuthBusy}
          onComplete={handleSplashComplete}
          minDisplayMs={splashVisible ? 1350 : 0}
        />
      )}
    </>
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