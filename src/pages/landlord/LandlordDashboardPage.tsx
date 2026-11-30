import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useListings } from '../../hooks/useListings';
import { Listing, ListingStatus, AvailabilityStatus } from '../../types/models';
import { ListingFormModal } from '../../components/landlord/ListingFormModal';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import {
  Building2,
  Plus,
  Eye,
  PhoneCall,
  PauseCircle,
  PlayCircle,
  Edit,
  AlertTriangle,
  TrendingUp,
  MapPin
} from 'lucide-react';
import { formatPrice } from '../../lib/mapUtils';

export const LandlordDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { allListings, addListing, updateListing, updateAvailability } = useListings();

  // Filter listings belonging to this landlord or active session
  const landlordId = user?.landlordProfile?.id || user?.id || '';
  const myListings = allListings.filter(
    (l) => (Boolean(landlordId) && l.landlord_id === landlordId) || Boolean(user?.id && l.landlord?.user_id === user?.id)
  );

  // States
  const [activeFilterTab, setActiveFilterTab] = useState<'all' | 'published' | 'pending' | 'unavailable'>('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingListing, setEditingListing] = useState<Listing | null>(null);

  // Computed metrics
  const totalListings = myListings.length;
  const publishedCount = myListings.filter((l) => l.status === 'published').length;
  const pendingCount = myListings.filter((l) => l.status === 'pending_review').length;
  const unavailableCount = myListings.filter(
    (l) => l.availability === 'unavailable' || l.status === 'paused'
  ).length;
  const totalViews = myListings.reduce((sum, l) => sum + (l.views_count || 0), 0);
  const totalContacts = myListings.reduce((sum, l) => sum + (l.contact_clicks_count || 0), 0);

  // Tab filtering
  const filteredListings = myListings.filter((l) => {
    if (activeFilterTab === 'published') return l.status === 'published';
    if (activeFilterTab === 'pending') return l.status === 'pending_review';
    if (activeFilterTab === 'unavailable') return l.availability === 'unavailable' || l.status === 'paused';
    return true;
  });

  const handleCreateSubmit = (listingData: any) => {
    addListing(listingData);
  };

  const handleEditSubmit = (listingData: any) => {
    if (editingListing) {
      updateListing(editingListing.id, listingData);
      setEditingListing(null);
    }
  };

  const handleToggleAvailability = (listing: Listing) => {
    const nextAvailability: AvailabilityStatus =
      listing.availability === 'available' ? 'unavailable' : 'available';
    updateAvailability(listing.id, nextAvailability);
  };

  const handleTogglePause = (listing: Listing) => {
    const nextStatus: ListingStatus = listing.status === 'paused' ? 'published' : 'paused';
    updateListing(listing.id, { status: nextStatus });
  };

  return (
    <div className="flex-1 max-w-2xl mx-auto w-full p-4 pb-24 overflow-y-auto space-y-5">
      {/* 1. Header with Quick Action */}
      <header className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-brand-charcoal tracking-tight">Landlord Portal</h1>
            <Badge variant="brand" size="sm">LANDLORD</Badge>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Manage your student properties, update room vacancy, and inspect enquiry statistics.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          icon={<Plus size={16} />}
          onClick={() => {
            setEditingListing(null);
            setIsFormOpen(true);
          }}
          className="shrink-0"
        >
          Add New Lodge
        </Button>
      </header>

      {/* 2. Key Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="p-3 bg-white border border-gray-100 rounded-2xl shadow-sm">
          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
            Published Lodges
          </span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-xl font-extrabold text-brand-charcoal">{publishedCount}</span>
            <span className="text-xs text-gray-400 font-normal">/ {totalListings} total</span>
          </div>
        </div>

        <div className="p-3 bg-white border border-gray-100 rounded-2xl shadow-sm">
          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
            Pending Review
          </span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-xl font-extrabold text-amber-600">{pendingCount}</span>
            <span className="text-xs text-gray-400 font-normal">in queue</span>
          </div>
        </div>

        <div className="p-3 bg-white border border-gray-100 rounded-2xl shadow-sm">
          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
            Student Views
          </span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-xl font-extrabold text-brand-charcoal">{totalViews}</span>
            <TrendingUp size={13} className="text-emerald-500" />
          </div>
        </div>

        <div className="p-3 bg-white border border-gray-100 rounded-2xl shadow-sm">
          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
            Contact Taps
          </span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-xl font-extrabold text-brand-orange">{totalContacts}</span>
            <PhoneCall size={12} className="text-brand-orange" />
          </div>
        </div>
      </div>

      {/* 3. Filter Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-gray-100 rounded-xl overflow-x-auto">
        {(
          [
            { id: 'all', label: `All (${totalListings})` },
            { id: 'published', label: `Published (${publishedCount})` },
            { id: 'pending', label: `In Review (${pendingCount})` },
            { id: 'unavailable', label: `Unavailable (${unavailableCount})` }
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveFilterTab(tab.id)}
            className={`py-1.5 px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeFilterTab === tab.id
                ? 'bg-white text-brand-charcoal shadow-sm'
                : 'text-gray-500 hover:text-brand-charcoal'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 4. Listings List */}
      {filteredListings.length === 0 ? (
        <EmptyState
          icon={<Building2 size={26} />}
          title="No Lodges In This Category"
          description={
            totalListings === 0
              ? 'You have not added any accommodation listings yet. Submit your first lodge to start reaching students.'
              : 'No lodges match the selected filter.'
          }
          actionLabel={totalListings === 0 ? 'Submit First Lodge' : undefined}
          onAction={() => {
            setEditingListing(null);
            setIsFormOpen(true);
          }}
        />
      ) : (
        <div className="space-y-3.5">
          {filteredListings.map((listing) => {
            const coverPhoto =
              listing.photos && listing.photos.length > 0
                ? listing.photos[0].storage_path
                : 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80';

            const statusVariantMap: Record<ListingStatus, 'available' | 'pending' | 'unavailable'> = {
              published: 'available',
              pending_review: 'pending',
              draft: 'unavailable',
              rejected: 'unavailable',
              paused: 'unavailable',
              archived: 'unavailable'
            };

            const statusLabels: Record<ListingStatus, string> = {
              published: 'Published',
              pending_review: 'Pending Review',
              draft: 'Draft',
              rejected: 'Rejected',
              paused: 'Paused',
              archived: 'Archived'
            };

            return (
              <div
                key={listing.id}
                className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm hover:border-gray-200 transition-all space-y-3"
              >
                {/* Header row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <img
                      src={coverPhoto}
                      alt={listing.title}
                      className="w-16 h-16 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <Badge variant={statusVariantMap[listing.status]} size="sm">
                          {statusLabels[listing.status]}
                        </Badge>
                        <Badge
                          variant={listing.availability === 'available' ? 'available' : 'unavailable'}
                          size="sm"
                          dot
                        >
                          {listing.availability === 'available' ? 'Available' : 'Unavailable'}
                        </Badge>
                      </div>

                      <h3 className="font-bold text-sm text-brand-charcoal truncate">
                        {listing.title}
                      </h3>
                      <div className="flex items-center gap-1 text-xs text-gray-400 mt-0.5">
                        <MapPin size={12} className="shrink-0" />
                        <span className="truncate">{listing.address}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="font-bold text-sm text-brand-orange block">
                      {formatPrice(listing.price_amount, listing.price_period)}
                    </span>
                    <span className="text-[11px] text-gray-400 capitalize">
                      {listing.accommodation_type.replace('_', ' ')}
                    </span>
                  </div>
                </div>

                {/* Rejection notice if rejected */}
                {listing.status === 'rejected' && (
                  <div className="p-2.5 bg-red-50 border border-red-200/80 rounded-xl text-xs text-red-700 flex items-start gap-2">
                    <AlertTriangle size={15} className="shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold block">Moderation Notice:</span>
                      {listing.rejection_reason || 'Listing was not approved. Please check details and update.'}
                    </div>
                  </div>
                )}

                {/* Stats & Actions Footer */}
                <div className="pt-2 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                  {/* Performance stats */}
                  <div className="flex items-center gap-3 text-gray-400 text-xs">
                    <span className="flex items-center gap-1">
                      <Eye size={13} />
                      <strong className="text-brand-charcoal">{listing.views_count || 0}</strong> views
                    </span>
                    <span className="flex items-center gap-1">
                      <PhoneCall size={12} />
                      <strong className="text-brand-charcoal">{listing.contact_clicks_count || 0}</strong> contact clicks
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5">
                    {/* Availability toggle */}
                    <button
                      onClick={() => handleToggleAvailability(listing)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all ${
                        listing.availability === 'available'
                          ? 'border-gray-200 text-gray-600 hover:bg-gray-50'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {listing.availability === 'available' ? 'Mark Full' : 'Mark Available'}
                    </button>

                    {/* Pause toggle if published */}
                    {listing.status === 'published' && (
                      <button
                        onClick={() => handleTogglePause(listing)}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-medium border border-gray-200 text-gray-600 hover:bg-gray-50 flex items-center gap-1"
                        title="Temporarily pause discovery"
                      >
                        <PauseCircle size={13} />
                        <span>Pause</span>
                      </button>
                    )}

                    {listing.status === 'paused' && (
                      <button
                        onClick={() => handleTogglePause(listing)}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-medium border border-emerald-200 bg-emerald-50 text-emerald-700 flex items-center gap-1"
                        title="Resume discovery"
                      >
                        <PlayCircle size={13} />
                        <span>Resume</span>
                      </button>
                    )}

                    {/* Edit button */}
                    <button
                      onClick={() => {
                        setEditingListing(listing);
                        setIsFormOpen(true);
                      }}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-gray-100 hover:bg-gray-200 text-brand-charcoal flex items-center gap-1 transition-colors"
                    >
                      <Edit size={12} />
                      <span>Edit</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Listing Form Modal (Add / Edit) */}
      <ListingFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingListing(null);
        }}
        onSubmit={editingListing ? handleEditSubmit : handleCreateSubmit}
        initialListing={editingListing}
      />
    </div>
  );
};