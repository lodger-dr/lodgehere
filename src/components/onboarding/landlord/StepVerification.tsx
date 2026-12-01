import React, { useState } from "react";
import { LandlordRelationship, PropertyVerificationDocument } from "../../../types/models";
import { ArrowRight, Loader2, Lock, Info } from "lucide-react";

interface StepVerificationProps {
  userId?: string;
  landlordId?: string;
  listingId?: string;
  relationshipType?: LandlordRelationship;
  initialDocs?: PropertyVerificationDocument[];
  onSaveAndContinue: (docs: PropertyVerificationDocument[]) => Promise<void>;
}

export const StepVerification: React.FC<StepVerificationProps> = ({
  initialDocs = [],
  onSaveAndContinue
}) => {
  const [saving, setSaving] = useState(false);

  const handleContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveAndContinue(initialDocs);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleContinue} className="space-y-5">
      <div className="space-y-1.5">
        <h2 className="text-xl font-extrabold text-brand-charcoal tracking-tight">
          Property verification
        </h2>
        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
          You can provide identification and ownership documents for this property later. Complete
          your property listing now and return to verification when you&apos;re ready.
        </p>
      </div>

      <div className="p-4 rounded-xl bg-gray-900 text-white flex items-start gap-3 text-xs leading-relaxed">
        <Lock size={16} className="text-brand-orange shrink-0 mt-0.5" />
        <span>
          Your verification documents are private and accessible only to authorized LodgeHere
          reviewers. They are never displayed on public student listings.
        </span>
      </div>

      <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 flex items-start gap-2.5 text-xs text-gray-700 leading-relaxed">
        <Info size={16} className="text-brand-orange shrink-0 mt-0.5" />
        <span>
          You can upload documents from this property&apos;s management page later. Both property
          content approval and ownership verification are required before a listing appears to
          students.
        </span>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="w-full py-3.5 px-4 rounded-lg bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
      >
        {saving ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            <span>Continuing...</span>
          </>
        ) : (
          <>
            <span>Continue</span>
            <ArrowRight size={16} />
          </>
        )}
      </button>
    </form>
  );
};
