import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSchool } from '../../context/SchoolContext';
import { useFilter } from '../../context/FilterContext';
import { useListings } from '../../hooks/useListings';
import { useSavedListings } from '../../hooks/useSavedListings';
import { useEnquiries } from '../../hooks/useEnquiries';
import { Listing } from '../../types/models';
import { LodgeMap } from '../../components/map/LodgeMap';
import { ListingCard } from '../../components/listing/ListingCard';
import { ListingDetailModal } from '../../components/listing/ListingDetailModal';
import { FilterDrawer } from '../../components/listing/FilterDrawer';
import { SchoolSelectorModal } from '../../components/student/SchoolSelectorModal';
import { ReportModal } from '../../components/listing/ReportModal';
import { EmptyState } from '../../components/common/EmptyState';
import {
  ArrowLeft,
  Search,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  MapPin,
  GraduationCap,
  X
} from 'lucide-react';

interface ExplorePageProps {
  onBackToLanding?: () => void;
  initialListingId?: string;
}

export const ExplorePage: React.FC<ExplorePageProps> = ({ onBackToLanding, initialListingId }) => {
  const { user } = useAuth();
  const { selectedSchool } = useSchool();
  const isSchoolLocked = Boolean(user?.role === 'student' && user?.school_id);
  const { filters, setSearchQuery, setRadiusMiles, clearFilters, activeFilterCount } = useFilter();
  const { allListings, discoveryListings, recordView } = useListings();
  const { isSaved, toggleSave } = useSavedListings(allListings);
  const { recordContactIntent } = useEnquiries(allListings);

  // UI state
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const hasActiveFilters = Boolean(
    filters.searchQuery.trim().length > 0 ||
    filters.minPrice !== undefined ||
    filters.maxPrice !== undefined ||
    (filters.accommodationType && filters.accommodationType !== "all") ||
    filters.selectedFeatures.length > 0
  );
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [schoolModalOpen, setSchoolModalOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [isSheetExpanded, setIsSheetExpanded] = useState(false);

  useEffect(() => {
    if (!initialListingId || allListings.length === 0) return;
    const match = allListings.find((l) => l.id === initialListingId);
    if (match) {
      setSelectedListing(match);
      setDetailModalOpen(true);
    }
  }, [initialListingId, allListings]);

  // Map pin select handler
  const handleMarkerSelect = (listing: Listing) => {
    setSelectedListing(listing);
    recordView(listing.id);
  };

  // Card click handler opens detail modal
  const handleCardClick = (listing: Listing) => {
    setSelectedListing(listing);
    recordView(listing.id);
    setDetailModalOpen(true);
  };

  const handleContact = (listing: Listing, channel: 'phone' | 'whatsapp') => {
    recordContactIntent(listing, channel);
  };

  const handleOpenReport = (listing: Listing) => {
    setSelectedListing(listing);
    setReportModalOpen(true);
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-gray-100 flex flex-col">
      {/* 1. TOP FLOATING CONTROL BAR */}
      <div className="absolute top-3 inset-x-3 sm:inset-x-6 z-30 flex flex-col gap-2 max-w-lg mx-auto pointer-events-none">
        {/* Main Search & School Pill */}
        <div className="pointer-events-auto bg-white/95 backdrop-blur-md rounded-2xl shadow-lg border border-gray-100 p-2 flex items-center gap-2">
          {/* Back to Home Button */}
          {onBackToLanding && (
            <button
              onClick={onBackToLanding}
              className="flex items-center gap-1 px-2.5 py-2 bg-gray-50 hover:bg-gray-100 text-brand-charcoal rounded-xl text-xs font-bold transition-colors shrink-0 border border-gray-100"
              title="Return to Landing Page"
            >
              <ArrowLeft size={14} className="text-brand-orange" />
              <span className="hidden sm:inline">Home</span>
            </button>
          )}

          {/* School Selector Button (locked once student completes onboarding) */}
          {isSchoolLocked ? (
            <div
              className="flex items-center gap-1.5 px-3 py-2 bg-gray-50 text-brand-charcoal rounded-xl text-xs font-bold shrink-0 border border-gray-100"
              title="Campus locked to your registered profile"
            >
              <div className="w-2 h-2 rounded-full bg-brand-orange" />
              <span className="tracking-tight">{selectedSchool?.short_name || 'Campus'}</span>
            </div>
          ) : (
            <button
              onClick={() => setSchoolModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 bg-gray-50 hover:bg-gray-100 text-brand-charcoal rounded-xl text-xs font-bold transition-colors shrink-0 border border-gray-100"
              aria-label="Change school"
            >
              <div className="w-2 h-2 rounded-full bg-brand-orange" />
              <span className="tracking-tight">{selectedSchool?.short_name || 'Select School'}</span>
              <ChevronDown size={14} className="text-gray-400" />
            </button>
          )}

          {/* Search Input */}
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            />
            <input
              type="text"
              placeholder="Search lodge name, area..."
              value={filters.searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-transparent border-0 focus:outline-none placeholder:text-gray-400 text-brand-charcoal"
            />
            {filters.searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs px-1"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Filter Button */}
          <button
            onClick={() => setFilterDrawerOpen(true)}
            className={`relative p-2.5 rounded-xl border transition-all shrink-0 ${
              activeFilterCount > 0
                ? 'bg-brand-orange text-white border-brand-orange shadow-sm'
                : 'bg-white hover:bg-gray-50 text-brand-charcoal border-gray-100'
            }`}
            aria-label="Filter lodges"
          >
            <SlidersHorizontal size={16} />
            {activeFilterCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-brand-charcoal text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center border-2 border-white">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Quick Radius Selector Pills */}
        <div className="pointer-events-auto flex items-center justify-between px-1">
          <div className="flex items-center gap-1.5 bg-brand-charcoal/85 backdrop-blur-md px-2.5 py-1 rounded-full text-white shadow-md">
            <MapPin size={12} className="text-brand-orange" />
            <span className="text-[11px] font-medium text-gray-200">
              Radius:
            </span>
            <button
              onClick={() => setRadiusMiles(5)}
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-all ${
                filters.radiusMiles === 5
                  ? 'bg-brand-orange text-white shadow-sm'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              5 mi
            </button>
            <button
              onClick={() => setRadiusMiles(10)}
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-all ${
                filters.radiusMiles === 10
                  ? 'bg-brand-orange text-white shadow-sm'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              10 mi
            </button>
          </div>

          {/* School Name Indicator */}
          <div className="bg-white/90 backdrop-blur-md px-3 py-1 rounded-full border border-gray-100 text-[11px] text-gray-600 shadow-sm font-medium hidden sm:flex items-center gap-1">
            <GraduationCap size={12} className="text-brand-orange" />
            <span>Centred on {selectedSchool?.name}</span>
          </div>
        </div>
      </div>

      {/* 2. MAIN MAP CANVAS */}
      <div className="flex-1 w-full h-full">
        {selectedSchool && (
          <LodgeMap
            school={selectedSchool}
            listings={discoveryListings}
            selectedListingId={selectedListing?.id || null}
            onSelectListing={handleMarkerSelect}
            radiusMiles={filters.radiusMiles}
          />
        )}
      </div>

      {/* 3. EXPANDABLE RESULTS BOTTOM DRAWER */}
      <div
        className={`absolute inset-x-0 bottom-16 z-20 bg-white/98 backdrop-blur-lg rounded-t-3xl border-t border-gray-200/80 shadow-2xl transition-all duration-300 flex flex-col ${
          isSheetExpanded ? 'h-[75vh]' : 'h-auto max-h-[38vh]'
        }`}
      >
        {/* Drawer Header & Grab Handle */}
        <div
          onClick={() => setIsSheetExpanded(!isSheetExpanded)}
          className="pt-2.5 pb-2 px-5 flex flex-col items-center cursor-pointer select-none border-b border-gray-100/70"
        >
          <div className="w-10 h-1 bg-gray-300 rounded-full mb-2" />
          <div className="w-full flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-brand-charcoal">
                {discoveryListings.length}{' '}
                {discoveryListings.length === 1 ? 'Lodge' : 'Lodges'} Available
              </span>
              <span className="text-xs text-gray-400">
                within {filters.radiusMiles} mi of {selectedSchool?.short_name}
              </span>
            </div>
            <button className="text-gray-400 hover:text-brand-charcoal p-1">
              {isSheetExpanded ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
            </button>
          </div>
        </div>

        {/* Results Content Area */}
        <div className="p-4 overflow-y-auto flex-1">
          {discoveryListings.length === 0 ? (
            <EmptyState
              title={hasActiveFilters ? "No Matching Lodges" : `No Lodges Listed Near ${selectedSchool?.short_name || "Campus"} Yet`}
              description={
                hasActiveFilters
                  ? `We could not find any lodges matching your search filters within ${filters.radiusMiles} miles of ${selectedSchool?.short_name}. Try clearing filters or switching radius to 10 miles.`
                  : `There are currently no accommodation uploads for ${selectedSchool?.name || "this campus"}. As landlords submit real properties and pass admin verification, they will appear here.`
              }
              actionLabel={hasActiveFilters ? "Clear All Filters" : "Switch Campus"}
              onAction={hasActiveFilters ? clearFilters : () => setSchoolModalOpen(true)}
            />
          ) : isSheetExpanded ? (
            /* Expanded Multi-Card Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pb-8">
              {discoveryListings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  isSelected={selectedListing?.id === listing.id}
                  onClick={() => handleCardClick(listing)}
                  isSaved={isSaved(listing.id)}
                  onToggleSave={(id, e) => {
                    e.stopPropagation();
                    toggleSave(id);
                  }}
                />
              ))}
            </div>
          ) : (
            /* Collapsed Horizontal / Single Preview Strip */
            <div className="space-y-2">
              {selectedListing ? (
                <div>
                  <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                    <span>Selected Pin</span>
                    <button
                      onClick={() => setIsSheetExpanded(true)}
                      className="text-brand-orange font-bold text-xs"
                    >
                      View all {discoveryListings.length}
                    </button>
                  </div>
                  <ListingCard
                    listing={selectedListing}
                    compact={true}
                    isSelected={true}
                    onClick={() => handleCardClick(selectedListing)}
                  />
                </div>
              ) : (
                <div className="flex gap-3 overflow-x-auto pb-1 no-scrollbar">
                  {discoveryListings.slice(0, 4).map((listing) => (
                    <div key={listing.id} className="min-w-[260px] max-w-[280px] shrink-0">
                      <ListingCard
                        listing={listing}
                        onClick={() => handleCardClick(listing)}
                        isSaved={isSaved(listing.id)}
                        onToggleSave={(id, e) => {
                          e.stopPropagation();
                          toggleSave(id);
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 4. MODALS */}
      {/* Listing Detail Modal */}
      <ListingDetailModal
        listing={selectedListing}
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        isSaved={selectedListing ? isSaved(selectedListing.id) : false}
        onToggleSave={toggleSave}
        onContact={handleContact}
        onReport={handleOpenReport}
      />

      {/* Filter Drawer */}
      <FilterDrawer
        isOpen={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
      />

      {/* School Picker Modal */}
      <SchoolSelectorModal
        isOpen={schoolModalOpen}
        onClose={() => setSchoolModalOpen(false)}
      />

      {/* Report Modal */}
      <ReportModal
        listing={selectedListing}
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
      />
    </div>
  );
};