import React from 'react';
import { ShieldAlert, ArrowRight, Clock } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { KycStatus } from '../../types/models';

interface KycGateModalProps {
  isOpen: boolean;
  onClose: () => void;
  kycStatus: KycStatus;
  rejectionReason?: string | null;
  onCompleteVerification: () => void;
}

export const KycGateModal: React.FC<KycGateModalProps> = ({
  isOpen,
  onClose,
  kycStatus,
  rejectionReason,
  onCompleteVerification
}) => {
  const isPending = kycStatus === 'pending_review';
  const isRejected = kycStatus === 'rejected' || kycStatus === 'resubmission_required';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Identity Verification Required" maxWidth="sm">
      <div className="p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
              isPending
                ? 'bg-amber-50 text-amber-600'
                : 'bg-[#F45B2A]/10 text-[#F45B2A]'
            }`}
          >
            {isPending ? <Clock size={22} /> : <ShieldAlert size={22} />}
          </div>
          <div>
            <h3 className="text-base font-bold text-brand-charcoal">
              {isPending ? 'Your verification is under review.' : 'Verify your account first.'}
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 mt-1 leading-relaxed">
              {isPending
                ? 'You can continue exploring your dashboard, but property listing will unlock once LodgeHere approves your identity verification.'
                : 'Before you can list properties on LodgeHere, we need to verify your identity. This helps us maintain a trusted accommodation platform.'}
            </p>
            {isRejected && rejectionReason && (
              <div className="mt-2.5 p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                <strong>Reason:</strong> {rejectionReason}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
          {!isPending && (
            <Button
              variant="primary"
              size="sm"
              className="!bg-[#F45B2A] hover:!bg-[#d94a1c]"
              icon={<ArrowRight size={14} />}
              onClick={() => {
                onClose();
                onCompleteVerification();
              }}
            >
              {isRejected ? 'Resubmit Verification' : 'Complete Verification'}
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
};
