import React, { useState } from 'react';
import { Listing } from '../../types/models';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { ReportModal } from './ReportModal';
import {
  MapPin,
  Phone,
  MessageCircle,
  Bookmark,
  ShieldAlert,
  Clock,
  Flag,
  Share2,
  CheckCircle2
} from 'lucide-react';
import { formatPrice, formatDistance } from '../../lib/mapUtils';

export interface ListingDetailModalProps {
  listing: Listing | null;
  isOpen: boolean;
  onClose: () => void;
  isSaved?: boolean;
  onToggleSave?: (listingId: string) => void;
  onContactIntent?: (listing: Listing, channel: 'phone' | 'whatsapp') => void;
  onContact?: (listing: Listing, channel: 'phone' | 'whatsapp') => void;
  onReport?: (listing: Listing) => void;
}

const ACCOMMODATION_LABELS: Record<string, string> = {
  single_room: 'Single Room',
  self_contain: 'Self Contain',
  one_bedroom: '1 Bedroom Flat',
  two_bedroom: '2 Bedroom Flat',
  shared_apartment: 'Shared Flat'
};

export const ListingDetailModal: React.FC<ListingDetailModalProps> = ({
  listing,
  isOpen,
  onClose,
  isSaved = false,
  onToggleSave,
  onContactIntent,
  onContact,
  onReport
}) => {
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [showReportModal, setShowReportModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!listing) return null;

  const photos =
    listing.photos && listing.photos.length > 0
      ? listing.photos
      : [
          {
            id: 'p-default',
            listing_id: listing.id,
            storage_path:
              'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80',
            sort_order: 0,
            alt_text: 'Apartment interior'
          }
        ];

  const handlePhoneClick = () => {
    if (!listing.landlord?.phone) return;
    onContactIntent?.(listing, 'phone'); onContact?.(listing, 'phone');
    window.open(`tel:${listing.landlord.phone}`, '_self');
  };

  const handleWhatsAppClick = () => {
    const phone = listing.landlord?.whatsapp_number || listing.landlord?.phone;
    if (!phone) return;
    onContactIntent?.(listing, 'whatsapp'); onContact?.(listing, 'whatsapp');
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const message = encodeURIComponent(
      `Hello! I found your lodge listing "${listing.title}" on LodgeHere and I would like to enquire about its availability and inspection.`
    );
    window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank');
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: listing.title,
        text: `Check out ${listing.title} on LodgeHere - ${formatPrice(listing.price_amount, listing.price_period)}`,
        url: window.location.href
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const lastUpdated = listing.updated_at
    ? new Date(listing.updated_at).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      })
    : 'Recently';

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} maxWidth="lg" showCloseButton={true}>
        <div className="space-y-5 -mx-5 -mt-5">
          {/* Main Photo Gallery Carousel */}
          <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full bg-gray-900 overflow-hidden">
            <img
              src={photos[activePhotoIdx]?.storage_path}
              alt={photos[activePhotoIdx]?.alt_text || listing.title}
              className="w-full h-full object-cover"
            />

            {/* Quick Actions overlay */}
            <div className="absolute top-4 right-4 flex items-center gap-2">
              <button
                onClick={handleShare}
                className="w-9 h-9 rounded-full bg-brand-charcoal/70 text-white backdrop-blur-md flex items-center justify-center hover:bg-brand-charcoal transition-colors shadow-md"
                aria-label="Share listing"
              >
                {copiedLink ? <CheckCircle2 size={16} className="text-emerald-400" /> : <Share2 size={16} />}
              </button>

              {onToggleSave && (
                <button
                  onClick={() => onToggleSave(listing.id)}
                  className={`w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center transition-colors shadow-md ${
                    isSaved
                      ? 'bg-brand-orange text-white'
                      : 'bg-brand-charcoal/70 text-white hover:bg-brand-charcoal'
                  }`}
                  aria-label={isSaved ? 'Remove from saved' : 'Save listing'}
                >
                  <Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} strokeWidth={2.2} />
                </button>
              )}
            </div>

            {/* Photo Counter Pill */}
            <div className="absolute bottom-3 right-4 bg-brand-charcoal/80 text-white text-[11px] font-semibold px-2.5 py-1 rounded-full backdrop-blur-sm">
              {activePhotoIdx + 1} / {photos.length}
            </div>
          </div>

          {/* Thumbnail preview strip */}
          {photos.length > 1 && (
            <div className="flex gap-2 px-5 overflow-x-auto pb-1">
              {photos.map((photo, idx) => (
                <button
                  key={photo.id || idx}
                  onClick={() => setActivePhotoIdx(idx)}
                  className={`relative w-16 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                    activePhotoIdx === idx
                      ? 'border-brand-orange ring-1 ring-brand-orange shadow-sm'
                      : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img
                    src={photo.storage_path}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Listing Details Header */}
          <div className="px-5 space-y-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <Badge variant="brand" size="md">
                  {ACCOMMODATION_LABELS[listing.accommodation_type] || 'Lodge'}
                </Badge>
                {listing.availability === 'available' ? (
                  <Badge variant="available" size="sm" dot>
                    Available
                  </Badge>
                ) : (
                  <Badge variant="unavailable" size="sm">
                    {listing.availability}
                  </Badge>
                )}
              </div>

              <h2 className="text-xl font-bold text-brand-charcoal leading-tight">
                {listing.title}
              </h2>

              <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-1.5">
                <MapPin size={14} className="text-brand-orange shrink-0" />
                <span>{listing.address}</span>
                {listing.distance_miles !== undefined && (
                  <>
                    <span className="text-gray-300">&bull;</span>
                    <span className="font-semibold text-brand-charcoal">
                      {formatDistance(listing.distance_miles)}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Price Banner */}
            <div className="p-3.5 bg-gray-50 border border-gray-100 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[11px] font-medium text-gray-400 block uppercase tracking-wider">
                  Price
                </span>
                <span className="text-xl font-bold text-brand-charcoal tracking-tight">
                  {formatPrice(listing.price_amount, listing.price_period)}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[11px] font-medium text-gray-400 block uppercase tracking-wider">
                  Payment Cycle
                </span>
                <span className="text-xs font-semibold text-brand-charcoal capitalize">
                  {listing.price_period.replace('_', ' ')}
                </span>
              </div>
            </div>

            {/* Description */}
            <div>
              <h4 className="text-xs font-bold text-brand-charcoal uppercase tracking-wider mb-1.5">
                About this Lodge
              </h4>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                {listing.description}
              </p>
            </div>

            {/* Amenities & Features */}
            {listing.features && listing.features.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-brand-charcoal uppercase tracking-wider mb-2">
                  Features & Amenities
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {listing.features.map((feature) => (
                    <div
                      key={feature.id || feature.feature_key}
                      className="flex items-center gap-2 p-2.5 bg-white border border-gray-100 rounded-xl text-xs text-brand-charcoal"
                    >
                      <CheckCircle2 size={14} className="text-brand-orange shrink-0" />
                      <span className="font-medium">{feature.feature_label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Landlord Contact Section */}
            <div className="pt-2">
              <div className="p-4 bg-brand-charcoal text-white rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold block">
                      Listed By Landlord / Agent
                    </span>
                    <h4 className="font-bold text-sm text-white">
                      {listing.landlord?.display_name || 'Verified Property Manager'}
                    </h4>
                  </div>
                  {listing.landlord?.verification_status === 'verified' && (
                    <Badge variant="available" size="sm">
                      Declared
                    </Badge>
                  )}
                </div>

                <p className="text-[11px] text-gray-300">
                  Tap below to connect directly with the landlord. This records your contact intent and connects via phone or WhatsApp.
                </p>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Button
                    variant="outline"
                    size="md"
                    onClick={handlePhoneClick}
                    icon={<Phone size={16} className="text-brand-orange" />}
                    className="border-white/20 text-brand-charcoal bg-white hover:bg-gray-100"
                  >
                    Phone Call
                  </Button>

                  <Button
                    variant="primary"
                    size="md"
                    onClick={handleWhatsAppClick}
                    icon={<MessageCircle size={16} />}
                    className="bg-[#25D366] hover:bg-[#1EBE5D] text-white border-none"
                  >
                    WhatsApp
                  </Button>
                </div>
              </div>
            </div>

            {/* Safety & Trust Disclaimer (PRD Requirement) */}
            <div className="p-3 bg-amber-50/80 border border-amber-200/60 rounded-xl flex items-start gap-2.5 text-xs text-amber-900">
              <ShieldAlert size={16} className="text-amber-600 shrink-0 mt-0.5" />
              <p className="leading-snug">
                <span className="font-semibold">Student Safety Notice:</span> Always physically inspect this property and confirm keys/terms before paying any rent. LodgeHere never collects rent payments.
              </p>
            </div>

            {/* Meta details & Report */}
            <div className="pt-1 pb-4 flex items-center justify-between text-xs text-gray-400 border-t border-gray-100">
              <div className="flex items-center gap-1.5">
                <Clock size={12} />
                <span>Updated: {lastUpdated}</span>
              </div>

              <button
                onClick={() => { onReport?.(listing); setShowReportModal(true); }}
                className="flex items-center gap-1 text-gray-400 hover:text-red-600 transition-colors"
              >
                <Flag size={12} />
                <span>Report lodge</span>
              </button>
            </div>
          </div>
        </div>
      </Modal>

      {/* Report Modal */}
      <ReportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        listingId={listing.id}
        listingTitle={listing.title}
      />
    </>
  );
};