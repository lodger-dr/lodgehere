import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SchoolProvider } from './context/SchoolContext';
import { FilterProvider } from './context/FilterContext';
import { useListings } from './hooks/useListings';
import { useSavedListings } from './hooks/useSavedListings';
import { useEnquiries } from './hooks/useEnquiries';
import { ExplorePage } from './pages/student/ExplorePage';
import { SavedPage } from './pages/student/SavedPage';
import { EnquiriesPage } from './pages/student/EnquiriesPage';
import { ProfilePage } from './pages/student/ProfilePage';
import { LandlordDashboardPage } from './pages/landlord/LandlordDashboardPage';
import { BottomNav, StudentNavTab } from './components/layout/BottomNav';
import { Building2, Compass } from 'lucide-react';

const MainApp: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<StudentNavTab>('explore');
  const [landlordViewMode, setLandlordViewMode] = useState<'portal' | 'student_preview'>('portal');

  const { allListings } = useListings();
  const { userSavedListings } = useSavedListings(allListings);
  const { userEnquiries } = useEnquiries(allListings);

  const isLandlord = user?.role === 'landlord';

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* Landlord Mode Toggle Bar */}
      {isLandlord && (
        <div className="bg-brand-charcoal text-white px-4 py-2 flex items-center justify-between text-xs z-40 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Building2 size={15} className="text-brand-orange" />
            <span className="font-semibold">Landlord Account</span>
            <span className="text-gray-400 hidden sm:inline">({user?.email})</span>
          </div>

          <div className="flex items-center gap-1 bg-white/10 p-0.5 rounded-lg">
            <button
              onClick={() => setLandlordViewMode('portal')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
                landlordViewMode === 'portal'
                  ? 'bg-brand-orange text-white shadow-sm'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setLandlordViewMode('student_preview')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all flex items-center gap-1 ${
                landlordViewMode === 'student_preview'
                  ? 'bg-white text-brand-charcoal shadow-sm'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              <Compass size={12} />
              <span>Student View</span>
            </button>
          </div>
        </div>
      )}

      {/* Screen Router */}
      {isLandlord && landlordViewMode === 'portal' ? (
        <LandlordDashboardPage />
      ) : (
        <>
          {activeTab === 'explore' && <ExplorePage />}
          {activeTab === 'saved' && <SavedPage onExploreClick={() => setActiveTab('explore')} />}
          {activeTab === 'enquiries' && <EnquiriesPage onExploreClick={() => setActiveTab('explore')} />}
          {activeTab === 'profile' && <ProfilePage />}

          {/* Floating Bottom Navigation */}
          <BottomNav
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            savedCount={userSavedListings.length}
            enquiriesCount={userEnquiries.length}
          />
        </>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <SchoolProvider>
        <FilterProvider>
          <MainApp />
        </FilterProvider>
      </SchoolProvider>
    </AuthProvider>
  );
}