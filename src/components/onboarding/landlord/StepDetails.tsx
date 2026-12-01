import React, { useState } from "react";
import { AccommodationType, AvailabilityStatus, PricePeriod } from "../../../types/models";
import {
  ACCOMMODATION_TYPE_OPTIONS,
  AMENITY_OPTIONS,
  PRICE_PERIOD_OPTIONS
} from "./LandlordStepConstants";
import { ArrowRight, AlertCircle, Loader2, Check } from "lucide-react";

export interface DetailsFormValues {
  description: string;
  accommodation_type: AccommodationType;
  price_amount: number | "";
  price_period: PricePeriod;
  available_rooms: number | "";
  feature_keys: string[];
  rules: string;
  availability: AvailabilityStatus;
}

interface StepDetailsProps {
  initialValues: DetailsFormValues;
  onSaveAndContinue: (values: DetailsFormValues) => Promise<void>;
}

export const StepDetails: React.FC<StepDetailsProps> = ({
  initialValues,
  onSaveAndContinue
}) => {
  const [values, setValues] = useState<DetailsFormValues>(initialValues);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const toggleFeature = (key: string) => {
    setValues((prev) => ({
      ...prev,
      feature_keys: prev.feature_keys.includes(key)
        ? prev.feature_keys.filter((k) => k !== key)
        : [...prev.feature_keys, key]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (values.description.trim().length < 20) {
      setError("Please provide a helpful description (at least 20 characters).");
      return;
    }
    if (values.price_amount === "" || Number(values.price_amount) <= 0) {
      setError("Please enter a valid price greater than 0.");
      return;
    }
    if (values.available_rooms === "" || Number(values.available_rooms) < 0) {
      setError("Please enter the number of available rooms or spaces.");
      return;
    }

    setError("");
    setSaving(true);
    try {
      await onSaveAndContinue({
        ...values,
        description: values.description.trim(),
        rules: values.rules.trim(),
        price_amount: Number(values.price_amount),
        available_rooms: Number(values.available_rooms)
      });
    } catch (err: any) {
      setError(err?.message || "Unable to save accommodation details.");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-1">
        <h2 className="text-xl font-extrabold text-brand-charcoal tracking-tight">
          Accommodation details
        </h2>
        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
          Provide clear pricing, room count, facilities, and house rules so students can evaluate
          this property accurately.
        </p>
      </div>

      <div>
        <label className="block text-xs font-bold text-brand-charcoal mb-1.5">
          Description <span className="text-red-500">*</span>
        </label>
        <textarea
          rows={3}
          value={values.description}
          onChange={(e) => setValues((p) => ({ ...p, description: e.target.value }))}
          placeholder="Describe room layout, water & power situation, proximity to campus gate, and compound atmosphere..."
          className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
          required
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-brand-charcoal mb-1.5">
            Room / Accommodation Type <span className="text-red-500">*</span>
          </label>
          <select
            value={values.accommodation_type}
            onChange={(e) =>
              setValues((p) => ({ ...p, accommodation_type: e.target.value as AccommodationType }))
            }
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
          >
            {ACCOMMODATION_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-brand-charcoal mb-1.5">
            Available Rooms / Spaces <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            min={0}
            value={values.available_rooms}
            onChange={(e) =>
              setValues((p) => ({
                ...p,
                available_rooms: e.target.value === "" ? "" : Number(e.target.value)
              }))
            }
            placeholder="e.g. 4"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-brand-charcoal mb-1.5">
            Price Amount (NGN) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            min={0}
            value={values.price_amount}
            onChange={(e) =>
              setValues((p) => ({
                ...p,
                price_amount: e.target.value === "" ? "" : Number(e.target.value)
              }))
            }
            placeholder="e.g. 250000"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-brand-charcoal mb-1.5">
            Billing Period <span className="text-red-500">*</span>
          </label>
          <select
            value={values.price_period}
            onChange={(e) =>
              setValues((p) => ({ ...p, price_period: e.target.value as PricePeriod }))
            }
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
          >
            {PRICE_PERIOD_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <span className="block text-xs font-bold text-brand-charcoal mb-2">
          Facilities &amp; Amenities
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {AMENITY_OPTIONS.map((item) => {
            const active = values.feature_keys.includes(item.key);
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => toggleFeature(item.key)}
                className={`px-3 py-2 rounded-lg border text-left text-xs font-medium flex items-center justify-between gap-2 transition-colors ${
                  active
                    ? "border-brand-orange bg-orange-50/50 text-brand-charcoal font-semibold"
                    : "border-gray-200 text-gray-600 hover:border-gray-300"
                }`}
              >
                <span className="truncate">{item.label}</span>
                <span
                  className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                    active ? "bg-brand-orange text-white" : "border border-gray-300"
                  }`}
                >
                  {active && <Check size={11} />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-brand-charcoal mb-1.5">
          Rules &amp; Restrictions (optional)
        </label>
        <textarea
          rows={2}
          value={values.rules}
          onChange={(e) => setValues((p) => ({ ...p, rules: e.target.value }))}
          placeholder="e.g. Gate closes at 11pm, no pets, quiet hours after 10pm..."
          className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
        />
      </div>

      <div>
        <span className="block text-xs font-bold text-brand-charcoal mb-2">
          Current Availability Status
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          {(
            [
              { value: "available", label: "Available now" },
              { value: "unavailable", label: "Currently full" }
            ] as const
          ).map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setValues((p) => ({ ...p, availability: opt.value }))}
              className={`py-2.5 px-3 rounded-lg border text-xs font-bold transition-colors ${
                values.availability === opt.value
                  ? "border-brand-orange bg-orange-50/50 text-brand-charcoal"
                  : "border-gray-200 text-gray-600 hover:border-gray-300"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-gray-500 mt-1">
          You can update availability anytime from your dashboard.
        </p>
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
            <span>Saving details...</span>
          </>
        ) : (
          <>
            <span>Save details and continue</span>
            <ArrowRight size={16} />
          </>
        )}
      </button>
    </form>
  );
};
