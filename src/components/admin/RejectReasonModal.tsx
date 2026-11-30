import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { AlertTriangle } from 'lucide-react';

interface RejectReasonModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmReject: (reason: string) => void;
  listingTitle: string;
}

const REJECTION_PRESETS = [
  'Coordinates placed far outside campus discovery radius',
  'Listing photos appear fabricated or stock-rendered',
  'Price or payment period is misleading or incomplete',
  'Landlord contact phone number is invalid or unresponsive',
  'Duplicate property already published on the platform'
];

export const RejectReasonModal: React.FC<RejectReasonModalProps> = ({
  isOpen,
  onClose,
  onConfirmReject,
  listingTitle
}) => {
  const [selectedPreset, setSelectedPreset] = useState(REJECTION_PRESETS[0]);
  const [customReason, setCustomReason] = useState('');

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const finalReason = customReason.trim() ? customReason.trim() : selectedPreset;
    onConfirmReject(finalReason);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Reject Listing" maxWidth="sm">
      <form onSubmit={handleConfirm} className="space-y-4">
        <div className="p-3 bg-red-50 border border-red-200/80 rounded-xl text-xs text-red-700 flex items-center gap-2">
          <AlertTriangle size={16} className="shrink-0" />
          <span className="truncate">
            Rejecting: <strong>{listingTitle}</strong>
          </span>
        </div>

        <div>
          <label className="block text-xs font-semibold text-brand-charcoal mb-1.5">
            Select standard reason:
          </label>
          <div className="space-y-1.5">
            {REJECTION_PRESETS.map((preset, idx) => (
              <label
                key={idx}
                className={`flex items-start gap-2 p-2 rounded-xl border text-xs cursor-pointer transition-all ${
                  selectedPreset === preset && !customReason
                    ? 'border-red-300 bg-red-50/50 text-brand-charcoal font-medium'
                    : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                <input
                  type="radio"
                  name="rejectPreset"
                  checked={selectedPreset === preset && !customReason}
                  onChange={() => {
                    setSelectedPreset(preset);
                    setCustomReason('');
                  }}
                  className="mt-0.5 accent-red-600"
                />
                <span className="leading-snug">{preset}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-brand-charcoal mb-1">
            Or custom operational reason:
          </label>
          <textarea
            rows={2}
            value={customReason}
            onChange={(e) => setCustomReason(e.target.value)}
            placeholder="Type specific instructions for landlord..."
            className="w-full p-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange placeholder:text-gray-400"
          />
        </div>

        <div className="pt-2 border-t border-gray-100 flex items-center justify-end gap-2">
          <Button variant="ghost" size="sm" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="danger" size="sm" type="submit">
            Confirm Rejection
          </Button>
        </div>
      </form>
    </Modal>
  );
};