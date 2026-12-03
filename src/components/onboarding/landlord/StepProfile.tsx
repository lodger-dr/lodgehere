import React, { useState } from "react";
import { LandlordRelationship } from "../../../types/models";
import { ArrowRight, AlertCircle, Loader2, UserCheck, Building } from "lucide-react";

export interface ProfileFormValues {
  full_name: string;
  email: string;
  phone: string;
  whatsapp_number: string;
  relationship_type: LandlordRelationship;
  business_name: string;
}

interface StepProfileProps {
  initialValues: ProfileFormValues;
  isGoogleUser: boolean;
  onSaveAndContinue: (values: ProfileFormValues) => Promise<void>;
}

const isValidPhone = (phone: string) => {
  const digits = phone.replace(/[\s\-()+]/g, "");
  return /^\d{7,15}$/.test(digits);
};

export const StepProfile: React.FC<StepProfileProps> = ({
  initialValues,
  isGoogleUser,
  onSaveAndContinue
}) => {
  const [values, setValues] = useState<ProfileFormValues>(initialValues);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (values.full_name.trim().length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!isValidPhone(values.phone)) {
      setError("Please enter a valid phone number (7 to 15 digits) so students and LodgeHere can reach you.");
      return;
    }

    setError("");
    setSaving(true);
    try {
      await onSaveAndContinue({
        ...values,
        full_name: values.full_name.trim(),
        phone: values.phone.trim(),
        whatsapp_number: values.whatsapp_number.trim(),
        business_name: values.business_name.trim()
      });
    } catch (err: any) {
      setError(err?.message || "Unable to save your profile. Please try again.");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-1">
        <h2 className="text-xl font-extrabold text-brand-charcoal tracking-tight">
          Set up your landlord profile
        </h2>
        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
          Tell us a bit about yourself to activate your landlord account. You can add properties later.
          {isGoogleUser ? " Your Google account handles sign-in—no separate password is needed." : ""}
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-brand-charcoal mb-1.5">
            Full Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={values.full_name}
            onChange={(e) => setValues((p) => ({ ...p, full_name: e.target.value }))}
            placeholder="e.g. Chidi Okafor"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-brand-charcoal mb-1.5">
            Email Address
          </label>
          <input
            type="email"
            value={values.email}
            readOnly
            disabled
            className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg text-gray-500 cursor-not-allowed"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-brand-charcoal mb-1.5">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              value={values.phone}
              onChange={(e) => setValues((p) => ({ ...p, phone: e.target.value }))}
              placeholder="e.g. 0803 123 4567"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-brand-charcoal mb-1.5">
              WhatsApp Number (optional)
            </label>
            <input
              type="tel"
              value={values.whatsapp_number}
              onChange={(e) => setValues((p) => ({ ...p, whatsapp_number: e.target.value }))}
              placeholder="Same as phone if blank"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
            />
          </div>
        </div>

        <div>
          <span className="block text-xs font-bold text-brand-charcoal mb-2">
            Account Type <span className="text-red-500">*</span>
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="radiogroup">
            <button
              type="button"
              role="radio"
              aria-checked={values.relationship_type === "owner"}
              onClick={() =>
                setValues((p) => ({ ...p, relationship_type: "owner" }))
              }
              className={`p-3 rounded-xl border-2 text-left transition-all flex items-start gap-2.5 ${
                values.relationship_type === "owner"
                  ? "border-brand-orange bg-orange-50/40"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <UserCheck
                size={18}
                className={
                  values.relationship_type === "owner" ? "text-brand-orange mt-0.5" : "text-gray-400 mt-0.5"
                }
              />
              <div>
                <p className="text-xs font-bold text-brand-charcoal">Individual Landlord</p>
                <p className="text-[11px] text-gray-500">I own or rent out my own lodge</p>
              </div>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={values.relationship_type === "agent"}
              onClick={() =>
                setValues((p) => ({ ...p, relationship_type: "agent" }))
              }
              className={`p-3 rounded-xl border-2 text-left transition-all flex items-start gap-2.5 ${
                values.relationship_type === "agent"
                  ? "border-brand-orange bg-orange-50/40"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <Building
                size={18}
                className={
                  values.relationship_type === "agent" ? "text-brand-orange mt-0.5" : "text-gray-400 mt-0.5"
                }
              />
              <div>
                <p className="text-xs font-bold text-brand-charcoal">Property Manager / Agent</p>
                <p className="text-[11px] text-gray-500">I manage lodges on behalf of owners</p>
              </div>
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-brand-charcoal mb-1.5">
            Business or Agency Name (optional)
          </label>
          <input
            type="text"
            value={values.business_name}
            onChange={(e) => setValues((p) => ({ ...p, business_name: e.target.value }))}
            placeholder="e.g. Apex Student Homes Ltd"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
          />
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
        className="w-full py-3 px-4 rounded-xl bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
      >
        {saving ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            <span>Creating your account...</span>
          </>
        ) : (
          <>
            <span>Complete Account Setup</span>
            <ArrowRight size={16} />
          </>
        )}
      </button>
    </form>
  );
};
