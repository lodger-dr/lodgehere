import React, { useState } from 'react';
import { Listing, PropertyVerificationStatus } from '../../types/models';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import {
  Building2,
  MapPin,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Clock,
  Eye
} from 'lucide-react';
import { formatPrice } from '../../lib/mapUtils';

interface AdminPropertyVerificationSectionProps {
  listings: Listing[];
  onReviewPropertyStatus: (
    listingId: string,
    decision: 'under_review' | 'verified' | 'rejected' | 'resubmission_required',
    reason?: string
  ) => Promise<void>;
  onInspectListing: (listing: Listing) => void;
}

export const AdminPropertyVerificationSection: React.FC<AdminPropertyVerificationSectionProps> = ({
  listings,
  onReviewPropertyStatus,
  onInspectListing
}) => {
  const [filter, setFilter] = useState<'all' | PropertyVerificationStatus>('pending_verification');
  const [selected, setSelected] = useState<Listing | null>(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = listings.filter((l) => {
    const pv = l.verification_status || 'draft';
    return filter === 'all' ? true : pv === filter;
  });

  const handleDecision = async (
    decision: 'under_review' | 'verified' | 'rejected' | 'resubmission_required'
  ) => {
    if (!selected) return;
    if ((decision === 'rejected' || decision === 'resubmission_required') && !reason.trim()) {
      setError('Please provide a reason or correction instructions.');
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await onReviewPropertyStatus(selected.id, decision, reason.trim() || undefined);
      setSelected(null);
      setReason('');
    } catch (err: any) {
      setError(err?.message || 'Failed to update property verification.');
    } finally {
      setBusy(false);
    }
  };

  const badgeFor = (status: PropertyVerificationStatus = 'draft') => {
    switch (status) {
      case 'verified':
        return <Badge variant="available" size="sm">Verified</Badge>;
      case 'pending_verification':
        return <Badge variant="pending" size="sm">Pending Verification</Badge>;
      case 'under_review':
        return <Badge variant="pending" size="sm">Under Review</Badge>;
      case 'rejected':
        return <Badge variant="unavailable" size="sm">Rejected</Badge>;
      case 'resubmission_required':
        return <Badge variant="brand" size="sm">Corrections Requested</Badge>;
      default:
        return <Badge variant="neutral" size="sm">Draft</Badge>;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-xl overflow-x-auto">
          {(
            [
              { id: 'pending_verification', label: 'Pending' },
              { id: 'under_review', label: 'Under Review' },
              { id: 'verified', label: 'Verified' },
              { id: 'resubmission_required', label: 'Corrections' },
              { id: 'rejected', label: 'Rejected' },
              { id: 'all', label: 'All' }
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                filter === tab.id ? 'bg-white text-brand-charcoal shadow-sm' : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <span className="text-xs text-gray-500 font-medium">{filtered.length} property(ies)</span>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-sm text-gray-500">
          No properties in this verification stage.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2.5">
            {filtered.map((listing) => (
              <button
                key={listing.id}
                type="button"
                onClick={() => {
                  setSelected(listing);
                  setReason(listing.verification_rejection_reason || '');
                  setError(null);
                }}
                className={`w-full text-left p-4 rounded-2xl border bg-white transition-all ${
                  selected?.id === listing.id
                    ? 'border-[#F45B2A] ring-2 ring-[#F45B2A]/20'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-brand-charcoal truncate">{listing.title}</p>
                    <p className="text-xs text-gray-500 truncate flex items-center gap-1 mt-0.5">
                      <MapPin size={11} /> {listing.address}
                    </p>
                  </div>
                  {badgeFor(listing.verification_status)}
                </div>
                <div className="mt-2 flex items-center justify-between text-xs text-gray-600">
                  <span>{formatPrice(listing.price_amount)} / {listing.price_period.replace('per_', '')}</span>
                  <span>{listing.photos?.length || 0} photos</span>
                </div>
              </button>
            ))}
          </div>

          <div>
            {selected ? (
              <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4 sticky top-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-brand-charcoal flex items-center gap-2">
                      <Building2 size={18} className="text-[#F45B2A]" />
                      <span>{selected.title}</span>
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Landlord: {selected.landlord?.display_name || 'Landlord'} ({selected.landlord?.phone})
                    </p>
                  </div>
                  {badgeFor(selected.verification_status)}
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs bg-gray-50 p-3.5 rounded-xl border border-gray-100">
                  <div className="col-span-2">
                    <span className="text-gray-400 block">Address & Coordinates</span>
                    <span className="font-medium">
                      {selected.address} ({selected.latitude.toFixed(5)}, {selected.longitude.toFixed(5)})
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">Type</span>
                    <span className="font-semibold capitalize">{selected.accommodation_type.replace('_', ' ')}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">Available Rooms</span>
                    <span className="font-semibold">{selected.available_rooms ?? 1}</span>
                  </div>
                </div>

                {selected.photos && selected.photos.length > 0 && (
                  <div className="grid grid-cols-4 gap-2">
                    {selected.photos.slice(0, 4).map((p) => (
                      <img
                        key={p.id}
                        src={p.storage_path}
                        alt={selected.title}
                        className="w-full h-16 object-cover rounded-lg border border-gray-200"
                      />
                    ))}
                  </div>
                )}

                <Button
                  variant="secondary"
                  size="sm"
                  icon={<Eye size={14} />}
                  onClick={() => onInspectListing(selected)}
                >
                  Open Full Property & Documents Inspector
                </Button>

                <div className="space-y-3 pt-2 border-t border-gray-100">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Rejection / Correction Reason (Required if rejecting)
                    </label>
                    <textarea
                      rows={2}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Specify what needs to be fixed or why the property was rejected..."
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#F45B2A]/30"
                    />
                  </div>

                  {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={busy}
                      icon={<CheckCircle2 size={14} />}
                      onClick={() => handleDecision('verified')}
                      className="!bg-emerald-600 hover:!bg-emerald-700"
                    >
                      Approve Property
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={busy}
                      icon={<Clock size={14} />}
                      onClick={() => handleDecision('under_review')}
                    >
                      Mark Under Review
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={busy}
                      icon={<RotateCcw size={14} />}
                      onClick={() => handleDecision('resubmission_required')}
                    >
                      Request Corrections
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={busy}
                      icon={<XCircle size={14} />}
                      onClick={() => handleDecision('rejected')}
                      className="!text-red-600 hover:!bg-red-50"
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-xs text-gray-500">
                Select a property on the left to review photos, location, and verification status.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
