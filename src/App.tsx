import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { SchoolProvider } from './context/SchoolContext';
import { FilterProvider } from './context/FilterContext';
import { useListings } from './hooks/useListings';
import { useSavedListings } from './hooks/useSavedListings';
import { useEnquiries } from './hooks/useEnquiries';
import { ExplorePage } from './pages/student/ExplorePage';
import { SavedPage } from './pages/student/SavedPage';
import { EnquiriesPage } from './pages/student/EnquiriesPage';
import { ProfilePage } from './pages/student/ProfilePage';
import { BottomNav, StudentNavTab } from './components/layout/BottomNav';

const MainApp: React.FC = () => {
  const [activeTab, setActiveTab] = useState<StudentNavTab>('explore');
  const { allListings } = useListings();
  const { userSavedListings } = useSavedListings(allListings);
  const { userEnquiries } = useEnquiries(allListings);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* Tab Screen Content */}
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
