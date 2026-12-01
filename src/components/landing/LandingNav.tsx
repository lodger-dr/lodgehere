import React, { useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";

interface LandingNavProps {
  onExploreClick: () => void;
  onLandlordClick: () => void;
  onSignInClick: () => void;
}

export const LandingNav: React.FC<LandingNavProps> = ({
  onExploreClick,
  onLandlordClick,
  onSignInClick
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="sticky top-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="w-8 h-8 rounded-lg bg-brand-charcoal flex items-center justify-center p-1">
            <svg width="18" height="18" viewBox="0 0 512 512" aria-hidden="true">
              <path
                d="M256 96 L400 216 L360 216 L360 384 C360 397 349 408 336 408 L176 408 C163 408 152 397 152 384 L152 216 L112 216 Z"
                fill="#F45B2A"
              />
              <circle cx="256" cy="272" r="44" fill="#FFFFFF" />
            </svg>
          </div>
          <span className="font-display font-extrabold text-lg text-brand-charcoal tracking-tight">
            LodgeHere
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          <button
            type="button"
            onClick={() => scrollToSection("discover")}
            className="text-sm font-medium text-gray-700 hover:text-brand-charcoal transition-colors duration-150"
          >
            Find Accommodation
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("how-it-works")}
            className="text-sm font-medium text-gray-700 hover:text-brand-charcoal transition-colors duration-150"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("for-landlords")}
            className="text-sm font-medium text-gray-700 hover:text-brand-charcoal transition-colors duration-150"
          >
            For Landlords
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("faqs")}
            className="text-sm font-medium text-gray-700 hover:text-brand-charcoal transition-colors duration-150"
          >
            FAQ
          </button>
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onSignInClick}
            className="hidden sm:inline-flex text-sm font-semibold text-brand-charcoal hover:text-brand-orange-text px-3 py-2 rounded-lg transition-colors duration-150"
          >
            Sign In
          </button>

          <button
            type="button"
            onClick={onExploreClick}
            className="inline-flex items-center gap-1.5 bg-brand-orange hover:bg-brand-orange-hover text-white text-sm font-bold px-4 py-2 rounded-lg transition-colors duration-150"
          >
            <span>Go to App</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="md:hidden p-2 rounded-lg text-brand-charcoal hover:bg-gray-100 transition-colors duration-150"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white px-4 py-4 space-y-2 animate-fade-in">
          <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
            <button
              type="button"
              onClick={() => scrollToSection("discover")}
              className="text-left text-sm font-semibold text-gray-800 py-2.5 px-3 rounded-lg hover:bg-gray-100"
            >
              Find Accommodation
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("how-it-works")}
              className="text-left text-sm font-semibold text-gray-800 py-2.5 px-3 rounded-lg hover:bg-gray-100"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("for-landlords")}
              className="text-left text-sm font-semibold text-gray-800 py-2.5 px-3 rounded-lg hover:bg-gray-100"
            >
              For Landlords
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("faqs")}
              className="text-left text-sm font-semibold text-gray-800 py-2.5 px-3 rounded-lg hover:bg-gray-100"
            >
              FAQ
            </button>
          </nav>

          <div className="pt-3 border-t border-gray-200 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onSignInClick();
              }}
              className="flex-1 py-2.5 px-3 rounded-lg border border-gray-300 text-sm font-bold text-brand-charcoal"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onLandlordClick();
              }}
              className="flex-1 py-2.5 px-3 rounded-lg bg-brand-charcoal text-white text-sm font-bold"
            >
              List Property
            </button>
          </div>
        </div>
      )}
    </header>
  );
};