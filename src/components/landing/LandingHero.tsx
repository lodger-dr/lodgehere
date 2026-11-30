import React, { useState } from "react";
import { Compass, ArrowRight, MapPin, Building, ShieldCheck, Sparkles, CheckCircle2, ChevronRight } from "lucide-react";
import { Button } from "../common/Button";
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
  const [chosenSchoolId, setChosenSchoolId] = useState<string>(selectedSchool?.id || schools[1]?.id || schools[0]?.id || "");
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
    <section className="relative pt-28 pb-16 md:pt-36 md:pb-24 overflow-hidden bg-gradient-to-b from-orange-50/40 via-white to-gray-50/50">
      {/* Background Subtle Gradient Blobs */}
      <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-brand-orange/5 blur-3xl rounded-full pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Headline, Description & CTAs */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            {/* Launch Banner Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-orange-light text-brand-orange border border-brand-orange/20 text-xs font-bold shadow-sm">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-orange opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-orange"></span>
              </span>
              <span>Now Live across ABSU, UNN & MOU Campuses</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[54px] font-extrabold text-brand-charcoal tracking-tight leading-[1.12]">
              Find a place to call home,{" "}
              <span className="text-brand-orange relative inline-block">
                closer to campus.
                <svg className="absolute -bottom-1.5 left-0 w-full" height="8" viewBox="0 0 200 8" fill="none">
                  <path d="M1 5.5C40 2.5 160 2.5 199 5.5" stroke="#F45B2A" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </span>
            </h1>

            {/* Supporting Subhead */}
            <p className="text-sm sm:text-base text-gray-600 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Discover student lodges around your school, explore available accommodation on an interactive map, and connect with landlords without the usual stress.
            </p>

            {/* Quick Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-1">
              <Button
                variant="primary"
                size="lg"
                onClick={() => onFindAccommodation(chosenSchoolId, chosenType)}
                className="w-full sm:w-auto shadow-xl shadow-brand-orange/25 font-bold text-sm px-6 py-3"
                icon={<Compass size={18} />}
              >
                Find Accommodation
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={onListProperty}
                className="w-full sm:w-auto text-sm px-5 py-3 hover:bg-gray-100"
              >
                List Your Property
              </Button>
            </div>

            {/* Search Dock Container (Inspired by La Maison & Havenly) */}
            <div className="pt-4">
              <form
                onSubmit={handleSearchSubmit}
                className="p-2 sm:p-2.5 bg-white rounded-2xl sm:rounded-full shadow-lg border border-gray-200/80 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-2xl mx-auto lg:mx-0"
              >
                {/* Select School */}
                <div className="flex-1 flex items-center gap-2.5 px-3 py-2 bg-gray-50/70 sm:bg-transparent rounded-xl sm:rounded-none">
                  <MapPin size={18} className="text-brand-orange shrink-0" />
                  <div className="flex flex-col text-left flex-1">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      Select University
                    </span>
                    <select
                      value={chosenSchoolId}
                      onChange={(e) => setChosenSchoolId(e.target.value)}
                      className="text-xs font-bold text-brand-charcoal bg-transparent focus:outline-none cursor-pointer"
                    >
                      {schools.map((school) => (
                        <option key={school.id} value={school.id}>
                          {school.short_name} — {school.city_state}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="hidden sm:block w-px h-8 bg-gray-200" />

                {/* Select Accommodation Type */}
                <div className="flex-1 flex items-center gap-2.5 px-3 py-2 bg-gray-50/70 sm:bg-transparent rounded-xl sm:rounded-none">
                  <Building size={18} className="text-brand-orange shrink-0" />
                  <div className="flex flex-col text-left flex-1">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      Lodge Type
                    </span>
                    <select
                      value={chosenType}
                      onChange={(e) => setChosenType(e.target.value as any)}
                      className="text-xs font-bold text-brand-charcoal bg-transparent focus:outline-none cursor-pointer"
                    >
                      <option value="all">All Room Types</option>
                      <option value="self_contain">Self-Contain</option>
                      <option value="single_room">Single Room</option>
                      <option value="flat">Shared Flat</option>
                    </select>
                  </div>
                </div>

                {/* Submit Search Button */}
                <button
                  type="submit"
                  className="bg-brand-charcoal hover:bg-brand-charcoal-light text-white font-bold text-xs py-3 px-6 rounded-xl sm:rounded-full transition-all flex items-center justify-center gap-2 shadow-md shrink-0"
                >
                  <span>Search</span>
                  <ChevronRight size={14} className="text-brand-orange" />
                </button>
              </form>
            </div>

            {/* Micro Stats Bar */}
            <div className="pt-3 grid grid-cols-3 gap-2 border-t border-gray-100 max-w-lg mx-auto lg:mx-0">
              <div className="text-center lg:text-left">
                <span className="block font-extrabold text-base sm:text-lg text-brand-charcoal">
                  3 Campuses
                </span>
                <span className="text-[11px] text-gray-500 font-medium">ABSU, UNN & MOU</span>
              </div>
              <div className="text-center lg:text-left border-x border-gray-100 px-2">
                <span className="block font-extrabold text-base sm:text-lg text-brand-charcoal">
                  5 - 10 mi
                </span>
                <span className="text-[11px] text-gray-500 font-medium">Discovery Radius</span>
              </div>
              <div className="text-center lg:text-left">
                <span className="block font-extrabold text-base sm:text-lg text-brand-charcoal">
                  ₦0
                </span>
                <span className="text-[11px] text-gray-500 font-medium">Agent Broker Fee</span>
              </div>
            </div>
          </div>

          {/* Right Column: Architectural Arch Composition (Inspired by Homyz) */}
          <div className="lg:col-span-5 relative flex justify-center">
            {/* Backdrop Architectural Frame */}
            <div className="relative w-full max-w-sm sm:max-w-md aspect-[4/5] rounded-t-[140px] rounded-b-3xl overflow-hidden shadow-2xl border-4 border-white bg-brand-charcoal">
              <img
                src="https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1000&q=80"
                alt="Modern Student Accommodation Building"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-charcoal/80 via-transparent to-transparent" />
            </div>

            {/* Floating Pill Badge 1: Campus Proximity */}
            <div className="absolute top-8 -left-3 sm:-left-6 bg-white/95 backdrop-blur-md px-3.5 py-2.5 rounded-2xl shadow-xl border border-gray-100 flex items-center gap-2.5 animate-bounce-subtle">
              <div className="w-8 h-8 rounded-xl bg-brand-orange-light text-brand-orange flex items-center justify-center shrink-0">
                <MapPin size={16} />
              </div>
              <div className="text-left">
                <span className="text-[10px] uppercase font-bold text-gray-400 block">Proximity</span>
                <span className="text-xs font-bold text-brand-charcoal">0.4 miles to UNN Gate</span>
              </div>
            </div>

            {/* Floating Pill Badge 2: Verified Landlord Direct Contact */}
            <div className="absolute bottom-16 -right-3 sm:-right-6 bg-brand-charcoal/95 backdrop-blur-md text-white px-3.5 py-2.5 rounded-2xl shadow-xl border border-white/10 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <ShieldCheck size={16} />
              </div>
              <div className="text-left">
                <span className="text-[10px] uppercase font-bold text-gray-300 block">Trust & Safety</span>
                <span className="text-xs font-bold text-white">Direct WhatsApp Contact</span>
              </div>
            </div>

            {/* Floating Price Pill */}
            <div className="absolute bottom-6 left-6 bg-brand-orange text-white px-3.5 py-1.5 rounded-full shadow-lg font-bold text-xs flex items-center gap-1.5">
              <Sparkles size={13} />
              <span>₦250k /year Standard</span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
