import { Analytics } from "@vercel/analytics/react";
import React, { useState, useEffect, useRef } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { SchoolProvider, useSchool } from "./context/SchoolContext";
import { FilterProvider, useFilter } from "./context/FilterContext";
import { useListings } from "./hooks/useListings";
import { useSavedListings } from "./hooks/useSavedListings";
import { useEnquiries } from "./hooks/useEnquiries";
import { LandingPage } from "./pages/landing/LandingPage";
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
import { Building2, Compass, ShieldCheck, LogOut, Loader2, Home } from "lucide-react";

const MainApp: React.FC = () => {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const { schools, selectSchool } = useSchool();
  const { setAccommodationType } = useFilter();

  const [activeTab, setActiveTab] = useState<StudentNavTab>("explore");
  const [roleViewMode, setRoleViewMode] = useState<"portal" | "student_preview">("portal");
  const [showPublicExplore, setShowPublicExplore] = useState<boolean>(false);

  // Auth modal state for unauthenticated visitors
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authModalRole, setAuthModalRole] = useState<UserRole>("student");
  const [authModalPrompt, setAuthModalPrompt] = useState<string | undefined>(undefined);

  const { allListings } = useListings();
  const { userSavedListings } = useSavedListings(allListings);
  const { userEnquiries } = useEnquiries(allListings);

  // Reset navigation state cleanly on auth transitions (login / logout)
  const prevAuthRef = useRef<boolean>(isAuthenticated);
  useEffect(() => {
    if (prevAuthRef.current !== isAuthenticated) {
      prevAuthRef.current = isAuthenticated;
      setShowPublicExplore(false);
      setRoleViewMode("portal");
      setActiveTab("explore");
      if (isAuthenticated) {
        setAuthModalOpen(false);
      }
    }
  }, [isAuthenticated]);

  // 1. Loading Gate: prevent landing page flash while checking persisted session
  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 font-sans">
        <div className="w-14 h-14 rounded-2xl bg-brand-charcoal flex items-center justify-center p-2 shadow-lg shadow-brand-charcoal/20 mb-4">
          <Home size={28} className="text-brand-orange" strokeWidth={2.25} />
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

  const handlePublicExplore = (schoolId?: string, accommodationType?: AccommodationType | "all") => {
    if (schoolId) {
      const target = schools.find((s) => s.id === schoolId);
      if (target) selectSchool(target);
    }
    if (accommodationType) {
      setAccommodationType(accommodationType);
    }
    setActiveTab("explore");
    setShowPublicExplore(true);
  };

  const openSignInModal = (role: UserRole = "student", prompt?: string) => {
    setAuthModalRole(role);
    setAuthModalPrompt(prompt);
    setAuthModalOpen(true);
  };

  // 2. Unauthenticated Visitor Experience
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
        {showPublicExplore ? (
          <>
            {activeTab === "explore" && (
              <ExplorePage onBackToLanding={() => setShowPublicExplore(false)} />
            )}
            {activeTab === "saved" && (
              <SavedPage onExploreClick={() => setActiveTab("explore")} />
            )}
            {activeTab === "enquiries" && (
              <EnquiriesPage onExploreClick={() => setActiveTab("explore")} />
            )}
            {activeTab === "profile" && <ProfilePage />}

            <BottomNav
              activeTab={activeTab}
              onChangeTab={setActiveTab}
              savedCount={userSavedListings.length}
              enquiriesCount={userEnquiries.length}
            />
          </>
        ) : (
          <LandingPage
            onExploreClick={handlePublicExplore}
            onLandlordClick={() =>
              openSignInModal(
                "landlord",
                "Sign in or create a landlord account to list and manage your student lodges."
              )
            }
            onSignInClick={() => openSignInModal("student")}
          />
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
  }

  // 3. Authenticated Dashboard Experience (Role-Separated)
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
                onClick={() => setRoleViewMode("portal")}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
                  roleViewMode === "portal"
                    ? "bg-brand-orange text-white shadow-sm"
                    : "text-gray-300 hover:text-white"
                }`}
              >
                {isAdmin ? "Console" : "Dashboard"}
              </button>
              <button
                onClick={() => setRoleViewMode("student_preview")}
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
          {activeTab === "explore" && <ExplorePage />}
          {activeTab === "saved" && <SavedPage onExploreClick={() => setActiveTab("explore")} />}
          {activeTab === "enquiries" && <EnquiriesPage onExploreClick={() => setActiveTab("explore")} />}
          {activeTab === "profile" && <ProfilePage />}

          {/* Floating Bottom Navigation */}
          <BottomNav
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            savedCount={userSavedListings.length}
            enquiriesCount={userEnquiries.length}
          />
        </>
      )}

      {/* PWA Install App Popup */}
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
