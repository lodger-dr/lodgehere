import React, { useState } from 'react';
import { Listing } from '../../types/models';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { trackEvent } from '../../lib/analytics';
import { CheckCircle2 } from 'lucide-react';

export interface ReportModalProps {
  listing?: Listing | null;
  listingId?: string;
  listingTitle?: string;
  isOpen: boolean;
  onClose: () => void;
}

const REPORT_REASONS = [
  { id: 'inaccurate_pricing', label: 'Inaccurate Price or Terms' },
  { id: 'already_taken', label: 'Already Taken / No Longer Available' },
  { id: 'fake_photos', label: 'Misleading or Fake Photos' },
  { id: 'unresponsive_landlord', label: 'Unresponsive or Fake Landlord' },
  { id: 'scam_suspicion', label: 'Suspected Scam or Demand for Uninspected Deposit' },
  { id: 'other', label: 'Other Issue' }
];

export const ReportModal: React.FC<ReportModalProps> = ({
  listing,
  listingId,
  listingTitle,
  isOpen,
  onClose
}) => {
  const [reason, setReason] = useState<string>('inaccurate_pricing');
  const [details, setDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const targetId = listing?.id || listingId;
  const targetTitle = listing?.title || listingTitle || 'Lodge Listing';

  if (!targetId) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    trackEvent('listing_reported', {
      listing_id: targetId,
      reason,
      details
    });

    try {
      const existingReports = JSON.parse(localStorage.getItem('lh_listing_reports') || '[]');
      existingReports.unshift({
        id: 'rep-' + Math.random().toString(36).substr(2, 9),
        listing_id: targetId,
        listing_title: targetTitle,
        reason,
        details,
        status: 'pending',
        created_at: new Date().toISOString()
      });
      localStorage.setItem('lh_listing_reports', JSON.stringify(existingReports));
    } catch {
      // Ignore
    }

    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setDetails('');
      onClose();
    }, 1800);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Report Listing" maxWidth="md">
      {submitted ? (
        <div className="py-6 text-center space-y-2">
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 size={24} />
          </div>
          <h4 className="font-semibold text-brand-charcoal">Report Submitted</h4>
          <p className="text-xs text-gray-500 max-w-xs mx-auto">
            Thank you for helping protect fellow students. Our moderators will review this listing promptly.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-xs text-gray-500">
            Reporting: <strong className="text-brand-charcoal">{targetTitle}</strong>
          </p>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-brand-charcoal block">
              What is the issue with this listing?
            </label>
            {REPORT_REASONS.map((r) => (
              <label
                key={r.id}
                className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                  reason === r.id
                    ? 'border-brand-orange bg-brand-orange-light/30 font-medium text-brand-charcoal'
                    : 'border-gray-200 hover:bg-gray-50 text-gray-700'
                }`}
              >
                <input
                  type="radio"
                  name="reportReason"
                  value={r.id}
                  checked={reason === r.id}
                  onChange={() => setReason(r.id)}
                  className="accent-brand-orange"
                />
                <span>{r.label}</span>
              </label>
            ))}
          </div>

          <div>
            <label className="text-xs font-semibold text-brand-charcoal block mb-1">
              Additional Details (optional)
            </label>
            <textarea
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Provide any context that will help our moderation team verify the issue..."
              className="w-full text-xs p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange placeholder:text-gray-400"
            />
          </div>

          <div className="pt-2 border-t border-gray-100 flex items-center justify-end gap-2">
            <Button variant="ghost" size="sm" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Submit Report
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};
