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
    <section className="py-14 sm:py-20 bg-white border-t border-gray-100">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center space-y-5">
        <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-brand-charcoal leading-tight">
          Your next lodge is{" "}
          <span className="text-brand-orange">already on the map.</span>
        </h2>

        <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
          Skip the agent fees. Inspect real locations around your campus gate and talk to the landlord directly.
        </p>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={onExploreClick}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-brand-charcoal hover:bg-brand-orange text-white font-bold text-xs sm:text-sm px-6 py-3.5 rounded-xl transition-colors shadow-sm"
          >
            <span>Go to App</span>
            <ArrowRight size={15} />
          </button>
          <button
            type="button"
            onClick={onLandlordClick}
            className="w-full sm:w-auto inline-flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-brand-charcoal font-bold text-xs sm:text-sm px-6 py-3.5 rounded-xl transition-colors"
          >
            List Your Property
          </button>
        </div>
      </div>
    </section>
  );
};
