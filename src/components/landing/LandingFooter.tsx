import React from "react";
import { Wordmark } from "../common/Wordmark";

interface LandingFooterProps {
  onExploreClick: () => void;
  onLandlordClick: () => void;
  onSignInClick: () => void;
}

export const LandingFooter: React.FC<LandingFooterProps> = ({
  onExploreClick,
  onLandlordClick,
  onSignInClick
}) => {
  return (
    <footer className="bg-brand-charcoal text-white border-t border-white/10 py-10 sm:py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <Wordmark size="md" surface="dark" />
            <p className="text-xs text-gray-400 max-w-sm">
              Direct campus lodge discovery for ABSU, UNN, MOUAU, FUTO & IMSU.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-gray-300">
            <button type="button" onClick={onExploreClick} className="hover:text-brand-orange transition-colors">
              Explore Map
            </button>
            <button type="button" onClick={onLandlordClick} className="hover:text-brand-orange transition-colors">
              List Property
            </button>
            <button type="button" onClick={onSignInClick} className="hover:text-brand-orange transition-colors">
              Sign In
            </button>
          </div>
        </div>

        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-gray-400">
          <span>&copy; {new Date().getFullYear()} LodgeHere. Student Accommodation Discovery.</span>
          <span>No agent commissions.</span>
        </div>
      </div>
    </footer>
  );
};
