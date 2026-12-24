import React from "react";
import { ArrowRight } from "lucide-react";

interface LandingCtaSectionProps {
  onExploreClick: () => void;
  onLandlordClick: () => void;
}

export const LandingCtaSection: React.FC<LandingCtaSectionProps> = ({
  onExploreClick,
  onLandlordClick
}) => {
  return (
    <section className="py-14 sm:py-20 bg-white border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-xl space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-brand-charcoal tracking-tight">
            Your next stay starts here.
          </h2>
          <p className="text-sm sm:text-base text-gray-600">
            Discover student hostels, lodges and apartments around universities across Nigeria with LodgeHere.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onExploreClick}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-brand-orange hover:bg-brand-orange-hover text-white text-sm font-bold transition-colors duration-150"
          >
            <span>Go to App</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onLandlordClick}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-brand-charcoal text-sm font-bold transition-colors duration-150"
          >
            <span>Register as a Landlord</span>
          </button>
        </div>
      </div>
    </section>
  );
};