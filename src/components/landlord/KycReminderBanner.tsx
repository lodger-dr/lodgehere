import React from 'react';
import { ShieldCheck, AlertTriangle, X, ArrowRight } from 'lucide-react';
import { KycStatus } from '../../types/models';
import { Button } from '../common/Button';

interface KycReminderBannerProps {
  kycStatus: KycStatus;
  rejectionReason?: string | null;
  onVerifyClick: () => void;
  onDismiss: () => void;
}

export const KycReminderBanner: React.FC<KycReminderBannerProps> = ({
  kycStatus,
  rejectionReason,
  onVerifyClick,
  onDismiss
}) => {
  const isRejected = kycStatus === 'rejected' || kycStatus === 'resubmission_required';

  return (
    <div
      role="region"
      aria-label="Account verification reminder"
      className={`relative rounded-2xl border p-4 sm:p-5 shadow-sm transition-all ${
        isRejected
          ? 'bg-red-50/70 border-red-200'
          : 'bg-white border-[#F45B2A]/25'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pr-6 sm:pr-8">
        <div className="flex items-start gap-3.5">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isRejected
                ? 'bg-red-100 text-red-600'
                : 'bg-[#F45B2A]/10 text-[#F45B2A]'
            }`}
          >
            {isRejected ? <AlertTriangle size={20} /> : <ShieldCheck size={20} />}
          </div>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-brand-charcoal">
              {isRejected ? 'Your verification needs attention' : 'Verify your account'}
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 mt-0.5 leading-relaxed">
              {isRejected
                ? rejectionReason ||
                  'Your verification could not be approved. Please review your details and resubmit.'
                : 'Complete your identity verification to unlock property listing and start reaching students on LodgeHere.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="primary"
            size="sm"
            onClick={onVerifyClick}
            className="!bg-[#F45B2A] hover:!bg-[#d94a1c] !text-white"
            icon={<ArrowRight size={14} />}
          >
            {isRejected ? 'Resubmit Verification' : 'Verify Account'}
          </Button>
        </div>
      </div>

      {!isRejected && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss verification reminder for 24 hours"
          title="Remind me later"
          className="absolute top-3 right-3 p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
};
