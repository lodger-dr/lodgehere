import React, { useState } from 'react';
import { useListings } from '../../hooks/useListings';
import { useSavedListings } from '../../hooks/useSavedListings';
import { useEnquiries } from '../../hooks/useEnquiries';
import { ListingDetailModal } from '../../components/listing/ListingDetailModal';
import { EmptyState } from '../../components/common/EmptyState';
import { Badge } from '../../components/common/Badge';
import { Listing } from '../../types/models';
import { MessageSquareText, Phone, MessageCircle, ArrowRight, ShieldCheck, Clock } from 'lucide-react';
import { formatPrice } from '../../lib/mapUtils';

interface EnquiriesPageProps {
  onExploreClick: () => void;
}

export const EnquiriesPage: React.FC<EnquiriesPageProps> = ({ onExploreClick }) => {
  const { allListings, recordView } = useListings();
  const { userEnquiries, recordContactIntent } = useEnquiries(allListings);
  const { isSaved, toggleSave } = useSavedListings(allListings);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);

  const handleOpenDetail = (listing: Listing) => {
    setSelectedListing(listing);
    recordView(listing.id);
  };

  const handleRecontact = (listing: Listing, channel: 'phone' | 'whatsapp', e: React.MouseEvent) => {
    e.stopPropagation();
    recordContactIntent(listing, channel);
    if (channel === 'phone') {
      window.open(`tel:${listing.landlord?.phone}`, '_self');
    } else {
      const waNumber = (listing.landlord?.whatsapp_number || listing.landlord?.phone || '').replace(/[^0-9]/g, '');
      const text = encodeURIComponent(
        `Hello, I previously enquired about "${listing.title}" on LodgeHere and would like to follow up.`
      );
      window.open(`https://wa.me/${waNumber}?text=${text}`, '_blank');
    }
  };

  return (
    <div className="flex-1 max-w-xl mx-auto w-full p-4 pb-24 overflow-y-auto space-y-4">
      <header className="pt-2">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-brand-charcoal tracking-tight">Contact History</h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Lodges you have initiated contact with via Phone or WhatsApp.
            </p>
          </div>
          {userEnquiries.length > 0 && (
            <span className="text-xs font-semibold bg-gray-100 text-brand-charcoal px-2.5 py-1 rounded-full">
              {userEnquiries.length} Enquiries
            </span>
          )}
        </div>
      </header>

      {/* Trust Notice: Enquiry History vs Booking */}
      <div className="p-3.5 bg-gray-100 rounded-2xl border border-gray-200/80 flex items-start gap-2.5 text-xs text-gray-600">
        <ShieldCheck size={16} className="text-brand-orange shrink-0 mt-0.5" />
        <div className="leading-snug">
          <span className="font-semibold text-brand-charcoal">Direct Contact Log: </span>
          This is an enquiry log tracking landlords you have reached out to. LodgeHere does not manage room reservations or hold deposits.
        </div>
      </div>

      {userEnquiries.length === 0 ? (
        <EmptyState
          icon={<MessageSquareText size={26} />}
          title="No Enquiries Yet"
          description="When you contact a landlord via phone call or WhatsApp, your contact record will be saved here so you never lose their number."
          actionLabel="Find a Lodge"
          onAction={onExploreClick}
        />
      ) : (
        <div className="space-y-3">
          {userEnquiries.map((enq) => {
            const enqDate = new Date(enq.created_at).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            });

            const coverPhoto =
              enq.listing.photos && enq.listing.photos.length > 0
                ? enq.listing.photos[0].storage_path
                : 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80';

            return (
              <div
                key={enq.id}
                onClick={() => handleOpenDetail(enq.listing)}
                className="p-3.5 bg-white rounded-2xl border border-gray-100 shadow-sm hover:border-gray-200 hover:shadow-md transition-all cursor-pointer flex flex-col gap-3 group"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={coverPhoto}
                      alt={enq.listing.title}
                      className="w-12 h-12 rounded-xl object-cover shrink-0"
                      loading="lazy"
                    />
                    <div className="min-w-0">
                      <h4 className="text-sm font-semibold text-brand-charcoal truncate group-hover:text-brand-orange transition-colors">
                        {enq.listing.title}
                      </h4>
                      <p className="text-xs text-brand-orange font-semibold mt-0.5">
                        {formatPrice(enq.listing.price_amount, enq.listing.price_period)}
                      </p>
                    </div>
                  </div>

                  <Badge variant={enq.channel === 'phone' ? 'neutral' : 'available'} size="sm">
                    {enq.channel === 'phone' ? 'Phone Call' : 'WhatsApp'}
                  </Badge>
                </div>

                <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                  <div className="flex items-center gap-1 text-[11px] text-gray-400">
                    <Clock size={12} />
                    <span>Contacted {enqDate}</span>
                  </div>

                  <button
                    onClick={(e) => handleRecontact(enq.listing, enq.channel, e)}
                    className="flex items-center gap-1 font-semibold text-brand-charcoal hover:text-brand-orange transition-colors text-xs"
                  >
                    <span>Follow up</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            );
          })}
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
    </div>
  );
};