import React, { useState } from "react";
import {
  LandlordOnboardingStep,
  Listing,
  School
} from "../../../types/models";
import { UserSession } from "../../../context/AuthContext";
import { formatPrice } from "../../../lib/mapUtils";
import {
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Edit2,
  Loader2,
  ShieldCheck
} from "lucide-react";

interface StepReviewAndSubmitProps {
  user: UserSession;
  listing: Listing;
  schools: School[];
  showProfileSection: boolean;
  onEditStep: (step: LandlordOnboardingStep) => void;
  onSubmitForReview: () => Promise<void>;
  onContinueAfterSubmit: () => void;
}

export const StepReviewAndSubmit: React.FC<StepReviewAndSubmitProps> = ({
  user,
  listing,
  schools,
  showProfileSection,
  onEditStep,
  onSubmitForReview,
  onContinueAfterSubmit
}) => {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(listing.status === "pending_review");
  const [error, setError] = useState("");

  const lp = user.landlordProfile;
  const linkedSchools = schools.filter((s) => listing.school_ids?.includes(s.id));

  // Identify missing required information
  const missingItems: { label: string; step: LandlordOnboardingStep }[] = [];
  if (showProfileSection) {
    if (!user.full_name?.trim() || !lp?.phone?.trim()) {
      missingItems.push({ label: "Landlord name and phone number", step: "profile" });
    }
    if (lp?.relationship_type === "agent" && (!lp.owner_name?.trim() || !lp.authorisation_confirmed)) {
      missingItems.push({ label: "Property owner details and authorisation", step: "profile" });
    }
  }
  if (!listing.title?.trim()) {
    missingItems.push({ label: "Property name", step: "property" });
  }
  if (!listing.address?.trim() || !listing.school_ids || listing.school_ids.length === 0) {
    missingItems.push({ label: "Property location and school served", step: "location" });
  }
  if (!listing.description?.trim() || !listing.price_amount || listing.price_amount <= 0) {
    missingItems.push({ label: "Accommodation description and pricing", step: "details" });
  }
  if (!listing.photos || listing.photos.length === 0) {
    missingItems.push({ label: "At least one property photo", step: "photos" });
  }
  if (!listing.verification_documents || listing.verification_documents.length < 2) {
    missingItems.push({ label: "Required verification documents", step: "verification" });
  }

  const handleSubmit = async () => {
    if (missingItems.length > 0) {
      setError("Please complete all required sections highlighted above before submitting.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await onSubmitForReview();
      setSubmitted(true);
    } catch (err: any) {
      setError(err?.message || "Unable to submit property for review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="space-y-6 py-4 text-center">
        <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle2 size={28} />
        </div>
        <div className="space-y-2">
          <span className="inline-block px-2.5 py-1 rounded bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold uppercase tracking-wider">
            Pending Review
          </span>
          <h2 className="text-xl font-extrabold text-brand-charcoal tracking-tight">
            {listing.title} has been submitted!
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed max-w-sm mx-auto">
            Our team will review your property details and verification documents. Your property
            will stay hidden from public student discovery until it is approved.
          </p>
        </div>

        <button
          type="button"
          onClick={onContinueAfterSubmit}
          className="w-full py-3.5 px-4 rounded-lg bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
        >
          <span>Continue</span>
          <ArrowRight size={16} />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h2 className="text-xl font-extrabold text-brand-charcoal tracking-tight">
          Review and submit
        </h2>
        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
          Check your details below. You can edit any section before submitting for approval.
        </p>
      </div>

      {missingItems.length > 0 && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
            <AlertCircle size={15} className="shrink-0" />
            <span>Missing required information</span>
          </div>
          <ul className="space-y-1 text-xs text-amber-800">
            {missingItems.map((m) => (
              <li key={m.label} className="flex items-center justify-between gap-2">
                <span>• {m.label}</span>
                <button
                  type="button"
                  onClick={() => onEditStep(m.step)}
                  className="font-bold underline hover:text-brand-orange"
                >
                  Fix
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Summary Cards */}
      <div className="space-y-3">
        {showProfileSection && (
          <div className="p-4 rounded-xl border border-gray-200 bg-white space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                Landlord Profile
              </span>
              <button
                type="button"
                onClick={() => onEditStep("profile")}
                className="text-xs font-semibold text-brand-orange hover:underline inline-flex items-center gap-1"
              >
                <Edit2 size={12} />
                <span>Edit</span>
              </button>
            </div>
            <p className="text-sm font-bold text-brand-charcoal">{user.full_name}</p>
            <p className="text-xs text-gray-600">
              {lp?.phone || "No phone"} •{" "}
              {lp?.relationship_type === "agent" ? "Agent / Property Manager" : "Property Owner"}
              {lp?.business_name ? ` • ${lp.business_name}` : ""}
            </p>
          </div>
        )}

        <div className="p-4 rounded-xl border border-gray-200 bg-white space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
              Property &amp; Pricing
            </span>
            <button
              type="button"
              onClick={() => onEditStep("details")}
              className="text-xs font-semibold text-brand-orange hover:underline inline-flex items-center gap-1"
            >
              <Edit2 size={12} />
              <span>Edit</span>
            </button>
          </div>
          <p className="text-sm font-bold text-brand-charcoal">{listing.title}</p>
          <p className="text-xs text-gray-600">
            {formatPrice(listing.price_amount)} / {listing.price_period.replace("per_", "")} •{" "}
            {listing.available_rooms ?? 0} rooms/spaces • {listing.availability}
          </p>
          <p className="text-xs text-gray-500 line-clamp-2">{listing.description}</p>
        </div>

        <div className="p-4 rounded-xl border border-gray-200 bg-white space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
              Location &amp; Schools
            </span>
            <button
              type="button"
              onClick={() => onEditStep("location")}
              className="text-xs font-semibold text-brand-orange hover:underline inline-flex items-center gap-1"
            >
              <Edit2 size={12} />
              <span>Edit</span>
            </button>
          </div>
          <p className="text-xs font-semibold text-brand-charcoal">{listing.address}</p>
          <p className="text-xs text-gray-600">
            {[listing.neighbourhood, listing.city].filter(Boolean).join(", ")}
          </p>
          <p className="text-[11px] text-gray-500">
            Schools: {linkedSchools.map((s) => s.short_name).join(", ") || "None selected"}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xl border border-gray-200 bg-white">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                Photos
              </span>
              <button
                type="button"
                onClick={() => onEditStep("photos")}
                className="text-xs font-semibold text-brand-orange hover:underline"
              >
                Edit
              </button>
            </div>
            <p className="text-sm font-bold text-brand-charcoal mt-1">
              {listing.photos.length} uploaded
            </p>
          </div>

          <div className="p-3.5 rounded-xl border border-gray-200 bg-white">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                Verification
              </span>
              <button
                type="button"
                onClick={() => onEditStep("verification")}
                className="text-xs font-semibold text-brand-orange hover:underline"
              >
                Edit
              </button>
            </div>
            <p className="text-sm font-bold text-brand-charcoal mt-1">
              {listing.verification_documents?.length || 0} private docs
            </p>
          </div>
        </div>
      </div>

      <div className="p-3 rounded-lg bg-gray-50 border border-gray-200 flex items-start gap-2 text-[11px] text-gray-600">
        <ShieldCheck size={15} className="text-brand-orange shrink-0 mt-0.5" />
        <span>
          Submitting sets this property to <strong>Pending Review</strong>. It will not appear to
          students until approved by an administrator.
        </span>
      </div>

      {error && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          <AlertCircle size={15} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="button"
        onClick={handleSubmit}
        disabled={submitting || missingItems.length > 0}
        className="w-full py-3.5 px-4 rounded-lg bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
      >
        {submitting ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            <span>Submitting for review...</span>
          </>
        ) : (
          <>
            <span>Submit property for review</span>
            <ArrowRight size={16} />
          </>
        )}
      </button>
    </div>
  );
};
