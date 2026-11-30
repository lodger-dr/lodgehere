import { Analytics } from "@vercel/analytics/react";
import React, { useState } from "react";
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
import { InstallAppModal } from "./components/common/InstallAppModal";
import { AuthModal } from "./components/auth/AuthModal";
import { Building2, Compass, ShieldCheck, Home } from "lucide-react";
import { AccommodationType } from "./types/models";

const MainApp: React.FC = () => {
  const { user } = useAuth();
  const { schools, selectSchool } = useSchool();
  const { setAccommodationType } = useFilter();

  const [currentView, setCurrentView] = useState<"landing" | "app">("landing");
  const [activeTab, setActiveTab] = useState<StudentNavTab>("explore");
  const [roleViewMode, setRoleViewMode] = useState<"portal" | "student_preview">("portal");
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authRole, setAuthRole] = useState<"student" | "landlord">("student");

  const { allListings } = useListings();
  const { userSavedListings } = useSavedListings(allListings);
  const { userEnquiries } = useEnquiries(allListings);

  const isLandlord = user?.role === "landlord";
  const isAdmin = user?.role === "admin";

  const handleExploreFromLanding = (schoolId?: string, accommodationType?: AccommodationType | "all") => {
    if (schoolId) {
      const sch = schools.find((s) => s.id === schoolId);
      if (sch) selectSchool(sch);
    }
    if (accommodationType && accommodationType !== "all") {
      setAccommodationType(accommodationType);
    }
    setCurrentView("app");
    setActiveTab("explore");
  };

  const handleLandlordFromLanding = () => {
    if (user?.role === "landlord") {
      setCurrentView("app");
      setRoleViewMode("portal");
    } else {
      setAuthRole("landlord");
      setIsAuthModalOpen(true);
    }
  };

  const handleSignInFromLanding = () => {
    setAuthRole("student");
    setIsAuthModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* 1. Privileged Role Top Bar (Admin / Landlord) */}
      {(isLandlord || isAdmin) && (
        <div className="bg-brand-charcoal text-white px-4 py-2 flex items-center justify-between text-xs z-40 border-b border-white/10">
          <div className="flex items-center gap-2">
            {isAdmin ? (
              <ShieldCheck size={16} className="text-brand-orange" />
            ) : (
              <Building2 size={15} className="text-brand-orange" />
            )}
            <span className="font-semibold">
              {isAdmin ? "Administrator Console" : "Landlord Portal"}
            </span>
            <span className="text-gray-400 hidden sm:inline">({user?.email})</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentView("landing")}
              className="text-[11px] font-semibold text-gray-300 hover:text-white px-2 py-1 rounded hover:bg-white/10 flex items-center gap-1"
            >
              <Home size={12} />
              <span>Landing Page</span>
            </button>
            <div className="flex items-center gap-1 bg-white/10 p-0.5 rounded-lg">
              <button
                onClick={() => {
                  setCurrentView("app");
                  setRoleViewMode("portal");
                }}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
                  currentView === "app" && roleViewMode === "portal"
                    ? "bg-brand-orange text-white shadow-sm"
                    : "text-gray-300 hover:text-white"
                }`}
              >
                {isAdmin ? "Console" : "Dashboard"}
              </button>
              <button
                onClick={() => {
                  setCurrentView("app");
                  setRoleViewMode("student_preview");
                }}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all flex items-center gap-1 ${
                  currentView === "app" && roleViewMode === "student_preview"
                    ? "bg-white text-brand-charcoal shadow-sm"
                    : "text-gray-300 hover:text-white"
                }`}
              >
                <Compass size={12} />
                <span>Student View</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Primary Route Switcher: Landing Page vs Interactive Application */}
      {currentView === "landing" && !(user && roleViewMode === "portal" && (isLandlord || isAdmin)) ? (
        <LandingPage
          onExploreClick={handleExploreFromLanding}
          onLandlordClick={handleLandlordFromLanding}
          onSignInClick={handleSignInFromLanding}
        />
      ) : (
        /* Application Experience */
        isAdmin && roleViewMode === "portal" ? (
          <AdminDashboardPage />
        ) : isLandlord && roleViewMode === "portal" ? (
          <LandlordDashboardPage />
        ) : (
          <>
            {activeTab === "explore" && (
              <ExplorePage onBackToLanding={() => setCurrentView("landing")} />
            )}
            {activeTab === "saved" && (
              <SavedPage onExploreClick={() => setActiveTab("explore")} />
            )}
            {activeTab === "enquiries" && (
              <EnquiriesPage onExploreClick={() => setActiveTab("explore")} />
            )}
            {activeTab === "profile" && <ProfilePage />}

            {/* Snug Bottom Navigation Pill */}
            <BottomNav
              activeTab={activeTab}
              onChangeTab={setActiveTab}
              savedCount={userSavedListings.length}
              enquiriesCount={userEnquiries.length}
            />
          </>
        )
      )}

      {/* 3. Global Install App on Your Phone Popup */}
      <InstallAppModal />

      {/* 4. Global Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        defaultRole={authRole}
      />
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
