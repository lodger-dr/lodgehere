import React, { useState } from 'react';
import { useListings } from '../../hooks/useListings';
import { useSavedListings } from '../../hooks/useSavedListings';
import { useEnquiries } from '../../hooks/useEnquiries';
import { useAuth } from '../../context/AuthContext';
import { ListingCard } from '../../components/listing/ListingCard';
import { ListingDetailModal } from '../../components/listing/ListingDetailModal';
import { EmptyState } from '../../components/common/EmptyState';
import { AuthModal } from '../../components/auth/AuthModal';
import { Listing } from '../../types/models';
import { Bookmark, Sparkles, Scale, AlertCircle } from 'lucide-react';
import { formatPrice } from '../../lib/mapUtils';

interface SavedPageProps {
  onExploreClick: () => void;
}

export const SavedPage: React.FC<SavedPageProps> = ({ onExploreClick }) => {
  const { allListings, recordView } = useListings();
  const { userSavedListings, toggleSave, isSaved } = useSavedListings(allListings);
  const { recordContactIntent } = useEnquiries(allListings);
  const { user } = useAuth();

  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const handleOpenDetail = (listing: Listing) => {
    setSelectedListing(listing);
    recordView(listing.id);
  };

  // Quick stats for student comparison
  const savedPrices = userSavedListings.map((s) => s.listing.price_amount);
  const minSavedPrice = savedPrices.length > 0 ? Math.min(...savedPrices) : 0;
  const maxSavedPrice = savedPrices.length > 0 ? Math.max(...savedPrices) : 0;

  const unavailableCount = userSavedListings.filter(
    (s) => s.listing.availability !== 'available' || s.listing.status !== 'published'
  ).length;

  return (
    <div className="flex-1 max-w-xl mx-auto w-full p-4 pb-24 overflow-y-auto space-y-4">
      <header className="pt-2">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-brand-charcoal tracking-tight">Saved Lodges</h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Compare your short-listed accommodation options.
            </p>
          </div>
          {userSavedListings.length > 0 && (
            <span className="text-xs font-semibold bg-brand-orange-light text-brand-orange px-2.5 py-1 rounded-full">
              {userSavedListings.length} Saved
            </span>
          )}
        </div>
      </header>

      {/* Sync Notice if Not Signed In */}
      {!user && (
        <div className="p-3.5 bg-brand-orange-light/50 border border-brand-orange/30 rounded-2xl flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-brand-charcoal">
            <Sparkles size={16} className="text-brand-orange shrink-0" />
            <span>Sign in to sync your saved lodges across your phone & laptop.</span>
          </div>
          <button
            onClick={() => setIsAuthModalOpen(true)}
            className="text-xs font-bold text-brand-orange hover:underline shrink-0"
          >
            Sign In
          </button>
        </div>
      )}

      {/* Comparison Summary Banner */}
      {userSavedListings.length > 1 && (
        <div className="p-3.5 bg-white border border-gray-100 rounded-2xl shadow-sm space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-charcoal">
            <Scale size={14} className="text-brand-orange" />
            <span>Shortlist Comparison</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2 bg-gray-50 rounded-xl">
              <span className="text-gray-400 block text-[10px]">Price Range</span>
              <span className="font-bold text-brand-charcoal">
                {formatPrice(minSavedPrice)} – {formatPrice(maxSavedPrice)}
              </span>
            </div>
            <div className="p-2 bg-gray-50 rounded-xl">
              <span className="text-gray-400 block text-[10px]">Total Lodges</span>
              <span className="font-bold text-brand-charcoal">
                {userSavedListings.length} in review
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Unavailable Status Notice */}
      {unavailableCount > 0 && (
        <div className="p-3 bg-amber-50 border border-amber-200/80 rounded-2xl flex items-center gap-2 text-xs text-amber-800">
          <AlertCircle size={16} className="text-amber-600 shrink-0" />
          <span>
            {unavailableCount} of your saved {unavailableCount === 1 ? 'lodge is' : 'lodges are'} currently marked unavailable by the landlord.
          </span>
        </div>
      )}

      {/* Saved Listings Grid */}
      {userSavedListings.length === 0 ? (
        <EmptyState
          icon={<Bookmark size={26} />}
          title="No Saved Lodges Yet"
          description="Save accommodation options while exploring so you can easily compare pricing and contact landlords."
          actionLabel="Explore Lodges"
          onAction={onExploreClick}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {userSavedListings.map((saved) => (
            <ListingCard
              key={saved.id}
              listing={saved.listing}
              onClick={() => handleOpenDetail(saved.listing)}
              onToggleSave={(id, e) => {
                e.stopPropagation();
                toggleSave(id);
              }}
              isSaved={true}
            />
          ))}
        </div>
      )}

      {/* Listing Detail Modal */}
      <ListingDetailModal
        listing={selectedListing}
        isOpen={!!selectedListing}
        onClose={() => setSelectedListing(null)}
        onToggleSave={(id) => toggleSave(id)}
        isSaved={selectedListing ? isSaved(selectedListing.id) : false}
        onContact={recordContactIntent}
        onReport={() => setSelectedListing(null)}
      />

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        promptMessage="Sign in to sync your saved lodges and view your contact history."
      />
    </div>
  );
};