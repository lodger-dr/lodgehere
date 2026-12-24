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
    <section className="pt-20 sm:pt-24 pb-8 sm:pb-12 px-3 sm:px-6 bg-white">
      <div className="max-w-6xl mx-auto bg-[#F5F5F5] rounded-[28px] sm:rounded-[36px] border border-gray-200/70 p-5 sm:p-10 lg:p-12 overflow-hidden">
        {/* Top Editorial Headline (Two-Tone Inspired by Architectural Studio Layout) */}
        <div className="max-w-4xl space-y-3 sm:space-y-4">
          <p className="inline-block text-[10px] sm:text-xs font-bold uppercase tracking-[0.16em] text-gray-600 bg-white px-3 py-1 rounded-full border border-gray-200/80">
            Student Accommodation Across Nigeria
          </p>

          <h1 className="text-[32px] sm:text-5xl lg:text-[58px] font-extrabold tracking-tight leading-[1.06] text-brand-charcoal">
            Find Student Accommodation{" "}
            <span className="text-gray-600">Around Universities</span>{" "}
            <span className="text-brand-orange">Across Nigeria.</span>
          </h1>
        </div>

        {/* Two-Column Content Grid */}
        <div className="mt-7 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">
          {/* Left Column: Search Dock, Copy & Landlord Link */}
          <div className="lg:col-span-6 space-y-5">
            {/* Pill Search Dock */}
            <form
              onSubmit={handleSearchSubmit}
              className="bg-white p-2 rounded-2xl sm:rounded-full border border-gray-200/90 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
            >
              <label className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl sm:rounded-full hover:bg-gray-50/80 transition-colors">
                <MapPin size={15} className="text-brand-orange shrink-0" />
                <select
                  aria-label="Select campus"
                  value={chosenSchoolId}
                  onChange={(e) => setChosenSchoolId(e.target.value)}
                  className="w-full text-xs sm:text-sm font-bold text-brand-charcoal bg-transparent focus:outline-none cursor-pointer truncate"
                >
                  {schools.map((school) => (
                    <option key={school.id} value={school.id}>
                      {school.short_name} - {school.city_state}
                    </option>
                  ))}
                </select>
              </label>

              <div className="hidden sm:block w-px h-6 bg-gray-200" />

              <label className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl sm:rounded-full hover:bg-gray-50/80 transition-colors">
                <Building2 size={15} className="text-brand-orange shrink-0" />
                <select
                  aria-label="Select room type"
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
              </label>

              <button
                type="submit"
                className="bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-xs sm:text-sm py-3 px-5 rounded-xl sm:rounded-full transition-colors flex items-center justify-center gap-2 shrink-0 shadow-sm"
              >
                <span>Lodge Here</span>
                <ArrowRight size={15} />
              </button>
            </form>

            {/* Editorial Quote / Subhead */}
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed max-w-md border-l-2 border-brand-orange pl-3.5">
              Looking for a place to stay while studying? LodgeHere helps you discover hostels, lodges and apartments around universities across Nigeria. Find accommodation options near your school and explore available properties with ease.
            </p>

            {/* Secondary Landlord Action */}
            <div className="flex items-center gap-2 text-xs text-gray-600 pt-1">
              <span>Own or manage student accommodation near campus?</span>
              <button
                type="button"
                onClick={onListProperty}
                className="font-bold text-brand-charcoal hover:text-brand-orange underline underline-offset-4 transition-colors"
              >
                Register as a Landlord
              </button>
            </div>
          </div>

          {/* Right Column: Clean Architectural Visual + Corner Cutout Card */}
          <div className="lg:col-span-6">
            <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-brand-charcoal aspect-[16/10] sm:aspect-[16/11] shadow-md">
              <img
                src="https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1000&q=80"
                alt="Modern student accommodation building"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />

              {/* Bottom-Right White Cutout Info Card */}
              <div className="absolute bottom-0 right-0 bg-white rounded-tl-2xl sm:rounded-tl-3xl px-4 py-3 sm:px-5 sm:py-4 max-w-[250px] shadow-sm">
                <p className="text-xs sm:text-sm font-extrabold text-brand-charcoal leading-tight">
                  Direct Campus Lodges
                </p>
                <p className="text-[11px] text-gray-600 mt-0.5 leading-snug">
                  Mapped to your school gate.
                </p>
                <div className="mt-2.5 flex items-center justify-between gap-3">
                  <span className="text-xs font-extrabold text-brand-orange bg-brand-orange-light px-2.5 py-1 rounded-full">
                    ?0 Agent Fee
                  </span>
                  <button
                    type="button"
                    onClick={() => onFindAccommodation(chosenSchoolId, chosenType)}
                    aria-label="Open map discovery"
                    className="w-7 h-7 rounded-full bg-brand-charcoal hover:bg-brand-orange text-white flex items-center justify-center transition-colors"
                  >
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
