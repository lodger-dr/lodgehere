import React, { useState } from "react";
import { MapPin, Building2, ArrowRight } from "lucide-react";
import { useSchool } from "../../context/SchoolContext";
import { AccommodationType } from "../../types/models";

interface LandingHeroProps {
  onFindAccommodation: (schoolId?: string, accommodationType?: AccommodationType | "all") => void;
  onListProperty: () => void;
}

export const LandingHero: React.FC<LandingHeroProps> = ({
  onFindAccommodation,
  onListProperty
}) => {
  const { schools, selectedSchool, selectSchool } = useSchool();
  const [chosenSchoolId, setChosenSchoolId] = useState<string>(
    selectedSchool?.id || schools[1]?.id || schools[0]?.id || ""
  );
  const [chosenType, setChosenType] = useState<AccommodationType | "all">("all");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const schoolToSelect = schools.find((s) => s.id === chosenSchoolId);
    if (schoolToSelect) {
      selectSchool(schoolToSelect);
    }
    onFindAccommodation(chosenSchoolId, chosenType);
  };

  return (
    <section className="relative pt-24 pb-14 sm:pt-32 sm:pb-20 bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
        {/* Campus Strip */}
        <p className="inline-block text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] text-gray-500 bg-gray-100/80 px-3.5 py-1.5 rounded-full mb-5">
          ABSU � UNN � MOUAU � FUTO � IMSU
        </p>

        {/* Provocative Minimalist Headline */}
        <h1 className="text-[32px] sm:text-5xl md:text-[56px] font-extrabold text-brand-charcoal tracking-tight leading-[1.08]">
          Stop paying agents{" "}
          <span className="text-brand-orange">to walk you down the street.</span>
        </h1>

        {/* Direct Value Proposition */}
        <p className="mt-4 sm:mt-5 text-sm sm:text-base text-gray-600 max-w-xl mx-auto leading-relaxed">
          See real student lodges mapped to your exact campus gate. Contact landlords directly on WhatsApp or phone�zero inspection fees.
        </p>

        {/* Mobile-First Unified Search Dock */}
        <form
          onSubmit={handleSearchSubmit}
          className="mt-7 sm:mt-9 p-2 bg-gray-50 rounded-2xl border border-gray-200/90 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center gap-2 text-left"
        >
          {/* University Picker */}
          <label className="flex-1 flex items-center gap-2.5 px-3 py-2.5 bg-white rounded-xl border border-gray-100">
            <MapPin size={16} className="text-brand-orange shrink-0" />
            <div className="flex-1 min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Campus
              </span>
              <select
                value={chosenSchoolId}
                onChange={(e) => setChosenSchoolId(e.target.value)}
                className="w-full text-xs sm:text-sm font-bold text-brand-charcoal bg-transparent focus:outline-none cursor-pointer truncate"
              >
                {schools.map((school) => (
                  <option key={school.id} value={school.id}>
                    {school.short_name} � {school.city_state}
                  </option>
                ))}
              </select>
            </div>
          </label>

          {/* Lodge Type Picker */}
          <label className="flex-1 flex items-center gap-2.5 px-3 py-2.5 bg-white rounded-xl border border-gray-100">
            <Building2 size={16} className="text-brand-orange shrink-0" />
            <div className="flex-1 min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Room Type
              </span>
              <select
                value={chosenType}
                onChange={(e) => setChosenType(e.target.value as AccommodationType | "all")}
                className="w-full text-xs sm:text-sm font-bold text-brand-charcoal bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="all">All Room Types</option>
                <option value="self_contain">Self-Contain</option>
                <option value="single_room">Single Room</option>
                <option value="one_bedroom">1-Bedroom Flat</option>
                <option value="two_bedroom">2-Bedroom Flat</option>
                <option value="shared_apartment">Shared Apartment</option>
              </select>
            </div>
          </label>

          {/* Submit CTA */}
          <button
            type="submit"
            className="bg-brand-charcoal hover:bg-brand-orange text-white font-bold text-xs sm:text-sm py-3.5 px-6 rounded-xl transition-colors flex items-center justify-center gap-2 shrink-0 shadow-sm"
          >
            <span>Go to App</span>
            <ArrowRight size={15} />
          </button>
        </form>

        {/* Secondary Landlord Hook */}
        <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-gray-500">
          <span>Own a lodge near campus?</span>
          <button
            type="button"
            onClick={onListProperty}
            className="font-bold text-brand-charcoal hover:text-brand-orange underline underline-offset-4 transition-colors"
          >
            List your rooms free
          </button>
        </div>

        {/* Minimalist Metrics Strip */}
        <div className="mt-10 pt-6 border-t border-gray-100 grid grid-cols-3 gap-2 max-w-lg mx-auto">
          <div>
            <span className="block text-lg sm:text-xl font-extrabold text-brand-charcoal">5</span>
            <span className="text-[11px] text-gray-500 font-medium">Campuses</span>
          </div>
          <div className="border-x border-gray-100">
            <span className="block text-lg sm:text-xl font-extrabold text-brand-charcoal">5�10 mi</span>
            <span className="text-[11px] text-gray-500 font-medium">Gate Radius</span>
          </div>
          <div>
            <span className="block text-lg sm:text-xl font-extrabold text-brand-orange">?0</span>
            <span className="text-[11px] text-gray-500 font-medium">Agent Fee</span>
          </div>
        </div>
      </div>
    </section>
  );
};
