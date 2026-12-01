import React, { useState, useEffect } from 'react';
import { Listing, PropertyReviewRecord } from '../../types/models';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { formatPrice } from '../../lib/mapUtils';
import { getSignedPrivateFileUrl } from '../../lib/adminApi';
import {
  CheckCircle2,
  XCircle,
  MessageSquareWarning,
  PauseCircle,
  MapPin,
  BedDouble,
  UserCheck,
  Edit3,
  History,
  Save,
  ShieldCheck,
  ExternalLink,
  FileText
} from 'lucide-react';

interface AdminApprovalModalProps {
  listing: Listing | null;
  reviews: PropertyReviewRecord[];
  isOpen: boolean;
  onClose: () => void;
  onVerificationDecision?: (
    listingId: string,
    decision: 'verified' | 'rejected' | 'changes_requested',
    feedback?: string
  ) => Promise<void>;
  onReviewDecision: (
    listingId: string,
    decision: 'approve' | 'reject' | 'request_changes' | 'suspend' | 'republish',
    reason?: string,
    feedback?: string
  ) => Promise<void>;
  onSaveEdit: (
    listingId: string,
    payload: {
      title: string;
      description: string;
      price_amount: number;
      price_period: string;
      address: string;
      available_rooms: number;
      availability: string;
    }
  ) => Promise<void>;
}

const CHECKLIST_ITEMS = [
  'Property name and description are accurate and non-misleading',
  'Property type and rental price match local standards',
  'Amenities and facilities are clearly specified',
  'Number of available rooms is stated',
  'Uploaded property photographs are authentic and clear',
  'Physical address and map coordinates are valid',
  'Landlord identity and verification status checked'
];

export const AdminApprovalModal: React.FC<AdminApprovalModalProps> = ({
  listing,
  reviews,
  isOpen,
  onClose,
  onVerificationDecision,
  onReviewDecision,
  onSaveEdit
}) => {
  const [checked, setChecked] = useState<boolean[]>(CHECKLIST_ITEMS.map(() => false));
  const [mode, setMode] = useState<'review' | 'edit'>('review');
  const [decisionNote, setDecisionNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verifNote, setVerifNote] = useState('');
  const [verifBusy, setVerifBusy] = useState(false);
  const [verifError, setVerifError] = useState<string | null>(null);

  // Edit fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priceAmount, setPriceAmount] = useState(0);
  const [pricePeriod, setPricePeriod] = useState('per_year');
  const [address, setAddress] = useState('');
  const [availableRooms, setAvailableRooms] = useState(1);
  const [availability, setAvailability] = useState('available');

  useEffect(() => {
    if (listing && isOpen) {
      setChecked(CHECKLIST_ITEMS.map(() => false));
      setMode('review');
      setDecisionNote('');
      setError(null);
      setVerifNote('');
      setVerifError(null);
      setTitle(listing.title);
      setDescription(listing.description);
      setPriceAmount(listing.price_amount);
      setPricePeriod(listing.price_period);
      setAddress(listing.address);
      setAvailableRooms(listing.available_rooms ?? 1);
      setAvailability(listing.availability);
    }
  }, [listing, isOpen]);

  if (!listing) return null;

  const listingReviews = reviews.filter((r) => r.listing_id === listing.id);

  const handleDecision = async (
    decision: 'approve' | 'reject' | 'request_changes' | 'suspend' | 'republish'
  ) => {
    setError(null);
    if (['reject', 'request_changes', 'suspend'].includes(decision) && !decisionNote.trim()) {
      setError('Please enter a clear reason or feedback for the landlord.');
      return;
    }
    setBusy(true);
    try {
      await onReviewDecision(
        listing.id,
        decision,
        decision === 'reject' || decision === 'suspend' ? decisionNote.trim() : undefined,
        decision === 'request_changes' ? decisionNote.trim() : decisionNote.trim() || undefined
      );
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to submit review decision.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onSaveEdit(listing.id, {
        title,
        description,
        price_amount: Number(priceAmount),
        price_period: pricePeriod,
        address,
        available_rooms: Number(availableRooms),
        availability
      });
      setMode('review');
    } catch (err: any) {
      setError(err?.message || 'Failed to update listing details.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Property Review: ${listing.title}`}
      maxWidth="2xl"
    >
      <div className="space-y-5 max-h-[78vh] overflow-y-auto pr-1">
        {/* Top Metadata Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Badge
              variant={
                listing.status === 'published'
                  ? 'available'
                  : listing.status === 'pending_review'
                  ? 'pending'
                  : 'unavailable'
              }
              size="sm"
            >
              {listing.status.replace('_', ' ').toUpperCase()}
            </Badge>
            <span className="text-xs text-gray-500">Version {listing.review_version || 1}</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setMode(mode === 'review' ? 'edit' : 'review')}
            leftIcon={<Edit3 size={14} />}
          >
            {mode === 'review' ? 'Edit Details (Audited)' : 'Back to Review'}
          </Button>
        </div>

        {mode === 'edit' ? (
          <form onSubmit={handleSaveEdit} className="space-y-3 bg-gray-50 p-4 rounded-xl border border-gray-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-brand-charcoal mb-1">Property Name</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-gray-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-charcoal mb-1">Address</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-gray-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-charcoal mb-1">Price (NGN)</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={priceAmount}
                  onChange={(e) => setPriceAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs bg-white border border-gray-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-charcoal mb-1">Available Rooms</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={availableRooms}
                  onChange={(e) => setAvailableRooms(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs bg-white border border-gray-200 rounded-lg"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-brand-charcoal mb-1">Description</label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-gray-200 rounded-lg"
              />
            </div>
            {error && <p className="text-xs text-red-600">{error}</p>}
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" type="button" onClick={() => setMode('review')}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit" disabled={busy} leftIcon={<Save size={14} />}>
                {busy ? 'Saving...' : 'Save Audited Changes'}
              </Button>
            </div>
          </form>
        ) : (
          <>
            {/* Photos */}
            {listing.photos && listing.photos.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {listing.photos.slice(0, 4).map((p) => (
                  <img
                    key={p.id}
                    src={p.storage_path}
                    alt={p.alt_text || listing.title}
                    className="w-full h-24 object-cover rounded-lg border border-gray-200 bg-gray-100"
                  />
                ))}
              </div>
            ) : (
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800">
                No photographs attached to this submission.
              </div>
            )}

            {/* Core Property & Landlord Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1.5">
                <div className="font-bold text-brand-charcoal">Property Details</div>
                <div className="text-gray-700 font-semibold">{formatPrice(listing.price_amount)} / {listing.price_period.replace('per_', '')}</div>
                <div className="text-gray-600 flex items-center gap-1.5">
                  <BedDouble size={13} className="text-brand-orange" />
                  <span>{listing.accommodation_type.replace('_', ' ')} · {listing.available_rooms ?? 1} room(s)</span>
                </div>
                <div className="text-gray-600 flex items-center gap-1.5">
                  <MapPin size={13} className="text-brand-orange" />
                  <span>{listing.address} ({listing.latitude.toFixed(4)}, {listing.longitude.toFixed(4)})</span>
                </div>
                <p className="text-gray-600 pt-1 leading-relaxed">{listing.description}</p>
                {listing.features.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {listing.features.map((f) => (
                      <span key={f.id} className="px-2 py-0.5 bg-white border border-gray-200 rounded text-[11px] text-gray-700">
                        {f.feature_label}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-2">
                <div className="font-bold text-brand-charcoal flex items-center gap-1.5">
                  <UserCheck size={14} className="text-brand-orange" />
                  <span>Landlord Information</span>
                </div>
                <div>
                  <span className="text-gray-500">Display Name:</span>{' '}
                  <strong className="text-brand-charcoal">{listing.landlord?.display_name || 'Unknown'}</strong>
                </div>
                <div>
                  <span className="text-gray-500">Phone:</span>{' '}
                  <span className="text-gray-800">{listing.landlord?.phone || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Verification:</span>{' '}
                  <Badge
                    variant={
                      listing.landlord?.verification_status === 'verified'
                        ? 'available'
                        : listing.landlord?.verification_status === 'suspended'
                        ? 'unavailable'
                        : 'pending'
                    }
                    size="sm"
                  >
                    {listing.landlord?.verification_status || 'unverified'}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Ownership & Authority Verification Card */}
            <div className="p-3.5 bg-gray-50 border border-gray-200 rounded-xl space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={16} className="text-brand-orange" />
                  <span className="text-xs font-bold text-brand-charcoal">
                    Ownership &amp; Authority Verification
                  </span>
                </div>
                <Badge
                  variant={
                    listing.ownership_verification_status === 'verified'
                      ? 'available'
                      : listing.ownership_verification_status === 'pending_verification'
                      ? 'pending'
                      : listing.ownership_verification_status === 'changes_requested'
                      ? 'brand'
                      : 'neutral'
                  }
                  size="sm"
                >
                  {(listing.ownership_verification_status || 'not_submitted').replace(/_/g, ' ').toUpperCase()}
                </Badge>
              </div>

              {listing.status === 'published' && listing.ownership_verification_status !== 'verified' && (
                <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                  Listing content is approved, but this property remains hidden from students until ownership verification is also marked <strong>Verified</strong>.
                </div>
              )}

              {listing.ownership_verification_feedback && (
                <div className="p-2.5 rounded-lg bg-white border border-gray-200 text-[11px] text-gray-700">
                  <strong>Previous feedback:</strong> {listing.ownership_verification_feedback}
                </div>
              )}

              {(() => {
                const activeDocs = (listing.verification_documents || []).filter((d) => d.is_active !== false);
                if (activeDocs.length === 0) {
                  return (
                    <p className="text-[11px] text-gray-500">
                      No verification documents submitted yet for this property (Not Submitted).
                    </p>
                  );
                }
                return (
                  <div className="space-y-1.5">
                    {activeDocs.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white border border-gray-200 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <FileText size={14} className="text-brand-orange shrink-0" />
                          <div className="min-w-0">
                            <p className="font-semibold text-brand-charcoal truncate">
                              {doc.file_name || doc.document_type}
                            </p>
                            <p className="text-[10px] text-gray-500">
                              {doc.document_type.replace(/_/g, ' ')} · {doc.status || 'pending'}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            const url = await getSignedPrivateFileUrl('verification-docs', doc.storage_path);
                            if (url) {
                              window.open(url, '_blank', 'noopener,noreferrer');
                            } else {
                              setVerifError('Unable to generate secure signed URL for this document.');
                            }
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-gray-100 hover:bg-gray-200 text-[11px] font-semibold text-brand-charcoal shrink-0"
                        >
                          <span>View</span>
                          <ExternalLink size={11} />
                        </button>
                      </div>
                    ))}
                  </div>
                );
              })()}

              {onVerificationDecision && (
                <div className="space-y-2 pt-1 border-t border-gray-200/80">
                  <input
                    type="text"
                    value={verifNote}
                    onChange={(e) => setVerifNote(e.target.value)}
                    placeholder="Verification feedback / rejection reason (required for Reject or Changes Requested)..."
                    className="w-full px-3 py-2 text-xs bg-white border border-gray-200 rounded-lg"
                  />
                  {verifError && <p className="text-[11px] text-red-600">{verifError}</p>}
                  <div className="flex flex-wrap gap-2 justify-end">
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={verifBusy}
                      onClick={async () => {
                        setVerifError(null);
                        setVerifBusy(true);
                        try {
                          await onVerificationDecision(listing.id, 'verified', verifNote.trim() || undefined);
                          onClose();
                        } catch (err: any) {
                          setVerifError(err?.message || 'Failed to verify ownership.');
                        } finally {
                          setVerifBusy(false);
                        }
                      }}
                    >
                      Mark Verified
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={verifBusy}
                      onClick={async () => {
                        if (!verifNote.trim()) {
                          setVerifError('Please enter feedback explaining what documents or corrections are needed.');
                          return;
                        }
                        setVerifError(null);
                        setVerifBusy(true);
                        try {
                          await onVerificationDecision(listing.id, 'changes_requested', verifNote.trim());
                          onClose();
                        } catch (err: any) {
                          setVerifError(err?.message || 'Failed to request verification changes.');
                        } finally {
                          setVerifBusy(false);
                        }
                      }}
                    >
                      Request Docs / Changes
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={verifBusy}
                      onClick={async () => {
                        if (!verifNote.trim()) {
                          setVerifError('Please enter a reason for rejecting verification.');
                          return;
                        }
                        setVerifError(null);
                        setVerifBusy(true);
                        try {
                          await onVerificationDecision(listing.id, 'rejected', verifNote.trim());
                          onClose();
                        } catch (err: any) {
                          setVerifError(err?.message || 'Failed to reject verification.');
                        } finally {
                          setVerifBusy(false);
                        }
                      }}
                    >
                      Reject Verification
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Review Checklist */}
            <div className="p-3.5 bg-white border border-gray-200 rounded-xl space-y-2">
              <div className="text-xs font-bold text-brand-charcoal">Approval Review Checklist</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {CHECKLIST_ITEMS.map((item, idx) => (
                  <label key={idx} className="flex items-start gap-2 text-xs text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked[idx]}
                      onChange={() =>
                        setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)))
                      }
                      className="mt-0.5 accent-brand-orange"
                    />
                    <span className="leading-snug">{item}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Feedback / Reason Input */}
            <div>
              <label className="block text-xs font-semibold text-brand-charcoal mb-1">
                Decision Reason / Feedback to Landlord
              </label>
              <textarea
                rows={2}
                value={decisionNote}
                onChange={(e) => setDecisionNote(e.target.value)}
                placeholder="Required for Reject, Request Changes, or Suspend. Optional note for Approve..."
                className="w-full p-2.5 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange/30"
              />
            </div>

            {error && (
              <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                {error}
              </div>
            )}

            {/* Decision Buttons */}
            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-gray-100">
              {listing.status !== 'published' && (
                <Button
                  variant="primary"
                  size="sm"
                  disabled={busy}
                  onClick={() => handleDecision(listing.status === 'suspended' ? 'republish' : 'approve')}
                  leftIcon={<CheckCircle2 size={14} />}
                >
                  Approve & Publish
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => handleDecision('request_changes')}
                leftIcon={<MessageSquareWarning size={14} />}
              >
                Request Changes
              </Button>
              {listing.status !== 'rejected' && (
                <Button
                  variant="danger"
                  size="sm"
                  disabled={busy}
                  onClick={() => handleDecision('reject')}
                  leftIcon={<XCircle size={14} />}
                >
                  Reject
                </Button>
              )}
              {listing.status === 'published' && (
                <Button
                  variant="danger"
                  size="sm"
                  disabled={busy}
                  onClick={() => handleDecision('suspend')}
                  leftIcon={<PauseCircle size={14} />}
                >
                  Suspend Listing
                </Button>
              )}
            </div>

            {/* Review History */}
            {listingReviews.length > 0 && (
              <div className="pt-3 border-t border-gray-100 space-y-2">
                <div className="text-xs font-bold text-brand-charcoal flex items-center gap-1.5">
                  <History size={13} className="text-brand-orange" />
                  <span>Previous Review History</span>
                </div>
                <div className="space-y-1.5">
                  {listingReviews.map((rev) => (
                    <div key={rev.id} className="p-2.5 bg-gray-50 rounded-lg border border-gray-200 text-xs flex items-start justify-between gap-2">
                      <div>
                        <span className="font-semibold capitalize text-brand-charcoal">{rev.decision.replace('_', ' ')}</span>
                        <span className="text-gray-500"> · v{rev.reviewed_version} · by {rev.admin_name}</span>
                        {(rev.reason || rev.feedback) && (
                          <p className="text-gray-600 mt-0.5">{rev.reason || rev.feedback}</p>
                        )}
                      </div>
                      <span className="text-[10px] text-gray-400 shrink-0">
                        {new Date(rev.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  );
};
