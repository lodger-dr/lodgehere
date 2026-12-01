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
    <header className="fixed top-2 sm:top-3 inset-x-0 z-50 px-3 sm:px-6 pointer-events-none">
      <div className="max-w-5xl mx-auto pointer-events-auto">
        <div className="bg-white/65 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgba(15,23,42,0.08)] ring-1 ring-black/[0.04] rounded-2xl px-3.5 sm:px-5 py-2.5 flex items-center justify-between transition-all">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-2 cursor-pointer select-none text-left"
          >
            <div className="w-8 h-8 rounded-xl bg-brand-charcoal flex items-center justify-center p-1 shadow-sm">
              <svg width="20" height="20" viewBox="0 0 512 512" aria-hidden="true">
                <path
                  d="M256 96 L400 216 L360 216 L360 384 C360 397 349 408 336 408 L176 408 C163 408 152 397 152 384 L152 216 L112 216 Z"
                  fill="#F45B2A"
                />
                <circle cx="256" cy="272" r="44" fill="#FFFFFF" />
              </svg>
            </div>
            <span className="font-extrabold text-base sm:text-lg text-brand-charcoal tracking-tight">
              LodgeHere<span className="text-brand-orange">.</span>
            </span>
          </button>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Primary">
            <button
              type="button"
              onClick={() => scrollToSection("how-it-works")}
              className="text-xs font-semibold text-gray-600 hover:text-brand-charcoal transition-colors"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("why-lodgehere")}
              className="text-xs font-semibold text-gray-600 hover:text-brand-charcoal transition-colors"
            >
              Why Us
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("for-landlords")}
              className="text-xs font-semibold text-gray-600 hover:text-brand-charcoal transition-colors"
            >
              Landlords
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("faqs")}
              className="text-xs font-semibold text-gray-600 hover:text-brand-charcoal transition-colors"
            >
              FAQs
            </button>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onSignInClick}
              className="text-xs font-semibold text-brand-charcoal hover:text-brand-orange transition-colors px-2.5 py-1.5"
            >
              Sign In
            </button>

            <button
              type="button"
              onClick={onExploreClick}
              className="hidden sm:inline-flex items-center gap-1.5 bg-brand-charcoal hover:bg-brand-orange text-white text-xs font-bold px-3.5 py-2 rounded-xl transition-colors shadow-sm"
            >
              <span>Go to App</span>
              <ArrowUpRight size={14} />
            </button>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1.5 rounded-xl text-brand-charcoal hover:bg-black/5 transition-colors"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Glassmorphic Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-2 bg-white/85 backdrop-blur-xl border border-white/60 ring-1 ring-black/[0.05] rounded-2xl shadow-xl p-4 space-y-3">
            <nav className="flex flex-col space-y-1">
              <button
                type="button"
                onClick={() => scrollToSection("how-it-works")}
                className="text-left text-sm font-semibold text-gray-700 py-2 px-2 rounded-xl hover:bg-black/5"
              >
                How It Works
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("why-lodgehere")}
                className="text-left text-sm font-semibold text-gray-700 py-2 px-2 rounded-xl hover:bg-black/5"
              >
                Why LodgeHere
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("for-landlords")}
                className="text-left text-sm font-semibold text-gray-700 py-2 px-2 rounded-xl hover:bg-black/5"
              >
                For Landlords
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("faqs")}
                className="text-left text-sm font-semibold text-gray-700 py-2 px-2 rounded-xl hover:bg-black/5"
              >
                FAQs
              </button>
            </nav>

            <div className="pt-2 border-t border-gray-200/70 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onExploreClick();
                }}
                className="w-full py-2.5 rounded-xl bg-brand-orange text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
              >
                <span>Go to App</span>
                <ArrowUpRight size={14} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLandlordClick();
                }}
                className="w-full py-2.5 rounded-xl bg-gray-100 text-brand-charcoal text-xs font-semibold"
              >
                List a Property
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
