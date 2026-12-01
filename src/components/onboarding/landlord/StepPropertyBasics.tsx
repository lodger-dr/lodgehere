import React, { useState } from "react";
import { AccommodationType } from "../../../types/models";
import { ACCOMMODATION_TYPE_OPTIONS } from "./LandlordStepConstants";
import { ArrowRight, AlertCircle, Loader2, Info } from "lucide-react";

interface StepPropertyBasicsProps {
  initialTitle: string;
  initialType: AccommodationType;
  isFirstProperty: boolean;
  onSaveAndContinue: (title: string, accommodationType: AccommodationType) => Promise<void>;
}

export const StepPropertyBasics: React.FC<StepPropertyBasicsProps> = ({
  initialTitle,
  initialType,
  isFirstProperty,
  onSaveAndContinue
}) => {
  const [title, setTitle] = useState(initialTitle);
  const [accommodationType, setAccommodationType] = useState<AccommodationType>(initialType);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = title.trim();
    if (clean.length < 3) {
      setError("Please enter a property or lodge name (at least 3 characters).");
      return;
    }
    setError("");
    setSaving(true);
    try {
      await onSaveAndContinue(clean, accommodationType);
    } catch (err: any) {
      setError(err?.message || "Unable to create property record. Please try again.");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-1">
        <h2 className="text-xl font-extrabold text-brand-charcoal tracking-tight">
          {isFirstProperty ? "Create your first property" : "Create a new property"}
        </h2>
        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
          Start with the lodge name and accommodation category.
        </p>
      </div>

      <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 flex items-start gap-2.5 text-xs text-gray-700 leading-relaxed">
        <Info size={16} className="text-brand-orange shrink-0 mt-0.5" />
        <span>
          One landlord account can manage multiple properties. Each physical property has its own
          listing, photos, location, and approval status—do not combine separate lodges into one
          listing.
        </span>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-brand-charcoal mb-1.5">
            Property / Lodge Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Emerald Court Lodge"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
            required
          />
        </div>

        <div>
          <span className="block text-xs font-bold text-brand-charcoal mb-2">
            Accommodation Category <span className="text-red-500">*</span>
          </span>
          <div className="space-y-2" role="radiogroup">
            {ACCOMMODATION_TYPE_OPTIONS.map((opt) => {
              const active = accommodationType === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setAccommodationType(opt.value)}
                  className={`w-full text-left p-3 rounded-xl border-2 transition-all flex items-center justify-between gap-3 ${
                    active
                      ? "border-brand-orange bg-orange-50/40"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div>
                    <p className="text-sm font-bold text-brand-charcoal">{opt.label}</p>
                    <p className="text-[11px] text-gray-500">{opt.hint}</p>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      active ? "border-brand-orange" : "border-gray-300"
                    }`}
                  >
                    {active && <div className="w-2 h-2 rounded-full bg-brand-orange" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          <AlertCircle size={15} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="w-full py-3.5 px-4 rounded-lg bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
      >
        {saving ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            <span>Creating property...</span>
          </>
        ) : (
          <>
            <span>Create property</span>
            <ArrowRight size={16} />
          </>
        )}
      </button>
    </form>
  );
};
