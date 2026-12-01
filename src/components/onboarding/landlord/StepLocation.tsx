import React, { useState } from "react";
import { School } from "../../../types/models";
import { LocationPinPicker } from "../../map/LocationPinPicker";
import { ArrowRight, AlertCircle, Loader2, Check } from "lucide-react";

export interface LocationFormValues {
  school_ids: string[];
  city: string;
  neighbourhood: string;
  address: string;
  latitude: number;
  longitude: number;
}

interface StepLocationProps {
  schools: School[];
  initialValues: LocationFormValues;
  onSaveAndContinue: (values: LocationFormValues) => Promise<void>;
}

export const StepLocation: React.FC<StepLocationProps> = ({
  schools,
  initialValues,
  onSaveAndContinue
}) => {
  const [values, setValues] = useState<LocationFormValues>(initialValues);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const primarySchool =
    schools.find((s) => values.school_ids.includes(s.id)) || schools[0] || null;

  const toggleSchool = (schoolId: string) => {
    setValues((prev) => {
      const exists = prev.school_ids.includes(schoolId);
      const nextIds = exists
        ? prev.school_ids.filter((id) => id !== schoolId)
        : [...prev.school_ids, schoolId];

      // If this is the first school selected and coordinates are still at 0/default, center near it
      if (!exists && prev.school_ids.length === 0) {
        const sch = schools.find((s) => s.id === schoolId);
        if (sch) {
          return {
            ...prev,
            school_ids: nextIds,
            latitude: Number(sch.campus_latitude.toFixed(6)),
            longitude: Number(sch.campus_longitude.toFixed(6))
          };
        }
      }
      return { ...prev, school_ids: nextIds };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (values.school_ids.length === 0) {
      setError("Please select at least one school or institution this property serves.");
      return;
    }
    if (values.city.trim().length < 2) {
      setError("Please enter the town or city.");
      return;
    }
    if (values.neighbourhood.trim().length < 2) {
      setError("Please enter the area or neighbourhood.");
      return;
    }
    if (values.address.trim().length < 5) {
      setError("Please enter the street address or helpful directions to the property.");
      return;
    }

    setError("");
    setSaving(true);
    try {
      await onSaveAndContinue({
        ...values,
        city: values.city.trim(),
        neighbourhood: values.neighbourhood.trim(),
        address: values.address.trim()
      });
    } catch (err: any) {
      setError(err?.message || "Unable to save location. Please try again.");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-1">
        <h2 className="text-xl font-extrabold text-brand-charcoal tracking-tight">
          Property location
        </h2>
        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
          Help students understand where this property is relative to their campus.
        </p>
      </div>

      {/* Schools served (multi-select) */}
      <div>
        <span className="block text-xs font-bold text-brand-charcoal mb-1.5">
          School(s) / Institution(s) Served <span className="text-red-500">*</span>
        </span>
        <p className="text-[11px] text-gray-500 mb-2">
          Select one or more campuses this property is convenient for.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
          {schools.map((school) => {
            const selected = values.school_ids.includes(school.id);
            return (
              <button
                key={school.id}
                type="button"
                onClick={() => toggleSchool(school.id)}
                className={`p-2.5 rounded-lg border text-left transition-all flex items-center justify-between gap-2 ${
                  selected
                    ? "border-brand-orange bg-orange-50/50"
                    : "border-gray-200 hover:border-gray-300 bg-white"
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-brand-charcoal truncate">
                    {school.short_name}
                  </p>
                  <p className="text-[11px] text-gray-500 truncate">{school.name}</p>
                </div>
                <div
                  className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                    selected ? "bg-brand-orange text-white" : "border border-gray-300"
                  }`}
                >
                  {selected && <Check size={11} />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-brand-charcoal mb-1.5">
            Town / City <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={values.city}
            onChange={(e) => setValues((p) => ({ ...p, city: e.target.value }))}
            placeholder="e.g. Nsukka"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-brand-charcoal mb-1.5">
            Area / Neighbourhood <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={values.neighbourhood}
            onChange={(e) => setValues((p) => ({ ...p, neighbourhood: e.target.value }))}
            placeholder="e.g. Hilltop, Odenigbo"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-brand-charcoal mb-1.5">
          Street Address or Directions <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={values.address}
          onChange={(e) => setValues((p) => ({ ...p, address: e.target.value }))}
          placeholder="e.g. No. 14 Odenigbo Road, 3 mins walk from Main Gate"
          className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
          required
        />
      </div>

      <div>
        <span className="block text-xs font-bold text-brand-charcoal mb-1.5">
          Map Pin <span className="text-red-500">*</span>
        </span>
        <LocationPinPicker
          latitude={values.latitude}
          longitude={values.longitude}
          schoolCenter={
            primarySchool
              ? {
                  latitude: primarySchool.campus_latitude,
                  longitude: primarySchool.campus_longitude,
                  name: primarySchool.short_name
                }
              : null
          }
          onChange={(lat, lng, suggestedAddress) =>
            setValues((p) => ({
              ...p,
              latitude: lat,
              longitude: lng,
              address: p.address.trim() ? p.address : suggestedAddress || p.address
            }))
          }
        />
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
            <span>Saving location...</span>
          </>
        ) : (
          <>
            <span>Save location and continue</span>
            <ArrowRight size={16} />
          </>
        )}
      </button>
    </form>
  );
};
