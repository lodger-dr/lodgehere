import React from 'react';
import { Listing } from '../../types/models';
import { MapPin, Bookmark, CheckCircle2 } from 'lucide-react';
import { Badge } from '../common/Badge';
import { formatPrice, formatDistance } from '../../lib/mapUtils';

interface ListingCardProps {
  listing: Listing;
  onClick: () => void;
  onToggleSave?: (listingId: string, e: React.MouseEvent) => void;
  isSaved?: boolean;
  isSelected?: boolean;
  compact?: boolean;
}

const ACCOMMODATION_LABELS: Record<string, string> = {
  single_room: 'Single Room',
  self_contain: 'Self Contain',
  one_bedroom: '1 Bedroom Flat',
  two_bedroom: '2 Bedroom Flat',
  shared_apartment: 'Shared Flat'
};

export const ListingCard: React.FC<ListingCardProps> = ({
  listing,
  onClick,
  onToggleSave,
  isSaved = false,
  isSelected = false,
  compact = false
}) => {
  const coverPhoto =
    listing.photos && listing.photos.length > 0
      ? listing.photos[0].storage_path
      : 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80';

  if (compact) {
    return (
      <div
        onClick={onClick}
        className={`flex items-center gap-3 p-3 bg-white rounded-2xl border transition-all cursor-pointer ${
          isSelected
            ? 'border-brand-orange ring-2 ring-brand-orange/20 shadow-md'
            : 'border-gray-100 shadow-sm hover:border-gray-200'
        }`}
      >
        <img
          src={coverPhoto}
          alt={listing.title}
          className="w-20 h-20 rounded-xl object-cover shrink-0"
          loading="lazy"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-1 mb-1">
            <span className="text-xs font-semibold text-brand-orange">
              {formatPrice(listing.price_amount, listing.price_period)}
            </span>
            {listing.distance_miles !== undefined && (
              <span className="text-[10px] text-gray-500 font-medium">
                {formatDistance(listing.distance_miles)}
              </span>
            )}
          </div>
          <h4 className="text-sm font-semibold text-brand-charcoal truncate">{listing.title}</h4>
          <p className="text-xs text-gray-400 truncate mt-0.5">{listing.address}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`group bg-white rounded-2xl overflow-hidden border transition-all duration-200 cursor-pointer flex flex-col ${
        isSelected
          ? 'border-brand-orange ring-2 ring-brand-orange/20 shadow-lg'
          : 'border-gray-100 shadow-sm hover:border-gray-200 hover:shadow-md'
      }`}
    >
      {/* Cover Image Container */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-gray-100">
        <img
          src={coverPhoto}
          alt={listing.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />

        {/* Top Badges */}
        <div className="absolute top-3 inset-x-3 flex items-center justify-between pointer-events-none">
          <Badge variant="charcoal" size="sm" className="shadow-sm">
            {ACCOMMODATION_LABELS[listing.accommodation_type] || 'Lodge'}
          </Badge>

          {onToggleSave && (
            <button
              onClick={(e) => onToggleSave(listing.id, e)}
              className={`pointer-events-auto w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                isSaved
                  ? 'bg-brand-orange text-white shadow-md'
                  : 'bg-white/90 text-brand-charcoal hover:bg-white shadow-sm'
              }`}
              aria-label={isSaved ? 'Remove from saved' : 'Save lodge'}
            >
              <Bookmark size={15} fill={isSaved ? 'currentColor' : 'none'} strokeWidth={2.2} />
            </button>
          )}
        </div>

        {/* Bottom Price Overlay */}
        <div className="absolute bottom-3 left-3 bg-brand-charcoal/90 text-white backdrop-blur-md px-3 py-1.5 rounded-xl shadow-md flex items-center gap-1.5">
          <span className="font-bold text-sm tracking-tight text-white">
            {formatPrice(listing.price_amount, listing.price_period)}
          </span>
        </div>

        {/* Availability Badge */}
        {listing.availability === 'available' ? (
          <div className="absolute bottom-3 right-3 bg-emerald-500/90 text-white backdrop-blur-md px-2 py-0.5 rounded-lg text-[10px] font-semibold flex items-center gap-1">
            <CheckCircle2 size={11} />
            <span>Available</span>
          </div>
        ) : (
          <div className="absolute bottom-3 right-3 bg-gray-800/90 text-gray-200 backdrop-blur-md px-2 py-0.5 rounded-lg text-[10px] font-semibold">
            {listing.availability}
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-semibold text-sm text-brand-charcoal leading-snug line-clamp-1 group-hover:text-brand-orange transition-colors">
            {listing.title}
          </h3>

          <div className="flex items-center gap-1 text-xs text-gray-400 mt-1">
            <MapPin size={13} className="shrink-0 text-gray-400" />
            <span className="truncate">{listing.address}</span>
          </div>
        </div>

        {/* Distance and Amenities Footer */}
        <div className="pt-3 mt-3 border-t border-gray-100 flex items-center justify-between text-xs">
          <span className="text-gray-500 font-medium">
            {listing.distance_miles !== undefined
              ? formatDistance(listing.distance_miles)
              : 'Near campus'}
          </span>

          {listing.features && listing.features.length > 0 && (
            <span className="text-gray-400 text-[11px]">
              {listing.features.length} {listing.features.length === 1 ? 'amenity' : 'amenities'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};