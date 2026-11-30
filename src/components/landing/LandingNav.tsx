import React, { useState, useEffect } from "react";
import { Compass, Menu, X, ArrowRight, User } from "lucide-react";
import { Button } from "../common/Button";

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
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-100 py-3"
          : "bg-transparent py-4 sm:py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Brand Logo */}
          <div
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-2.5 cursor-pointer group select-none"
          >
            <div className="w-9 h-9 rounded-xl bg-brand-charcoal flex items-center justify-center p-1 shadow-md shadow-brand-charcoal/20 group-hover:scale-105 transition-transform">
              <svg width="22" height="22" viewBox="0 0 512 512">
                <path
                  d="M256 96 L400 216 L360 216 L360 384 C360 397 349 408 336 408 L176 408 C163 408 152 397 152 384 L152 216 L112 216 Z"
                  fill="#F45B2A"
                />
                <circle cx="256" cy="272" r="44" fill="#FFFFFF" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-lg text-brand-charcoal tracking-tight leading-tight flex items-center gap-1">
                LodgeHere
                <span className="w-1.5 h-1.5 rounded-full bg-brand-orange" />
              </span>
              <span className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold -mt-0.5">
                Student Accommodation
              </span>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-7">
            <button
              onClick={() => scrollToSection("how-it-works")}
              className="text-xs font-semibold text-gray-600 hover:text-brand-orange transition-colors"
            >
              How It Works
            </button>
            <button
              onClick={() => scrollToSection("discover")}
              className="text-xs font-semibold text-gray-600 hover:text-brand-orange transition-colors"
            >
              Find Accommodation
            </button>
            <button
              onClick={() => scrollToSection("map-discovery")}
              className="text-xs font-semibold text-gray-600 hover:text-brand-orange transition-colors"
            >
              Map Discovery
            </button>
            <button
              onClick={() => scrollToSection("for-landlords")}
              className="text-xs font-semibold text-gray-600 hover:text-brand-orange transition-colors"
            >
              For Landlords
            </button>
            <button
              onClick={() => scrollToSection("faqs")}
              className="text-xs font-semibold text-gray-600 hover:text-brand-orange transition-colors"
            >
              FAQs
            </button>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-3">
            <button
              onClick={onSignInClick}
              className="text-xs font-bold text-brand-charcoal hover:text-brand-orange transition-colors px-3 py-2"
            >
              Sign In
            </button>
            <Button
              variant="primary"
              size="sm"
              onClick={onExploreClick}
              className="shadow-md shadow-brand-orange/25 font-bold"
              icon={<Compass size={14} />}
            >
              Explore Lodges
            </Button>
          </div>

          {/* Mobile Menu Hamburger Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-brand-charcoal hover:bg-gray-100 transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white/98 backdrop-blur-xl border-b border-gray-100 shadow-xl px-4 py-5 animate-fade-in space-y-4">
          <nav className="flex flex-col space-y-3">
            <button
              onClick={() => scrollToSection("how-it-works")}
              className="text-left text-sm font-semibold text-gray-700 py-1.5 hover:text-brand-orange transition-colors"
            >
              How It Works
            </button>
            <button
              onClick={() => scrollToSection("discover")}
              className="text-left text-sm font-semibold text-gray-700 py-1.5 hover:text-brand-orange transition-colors"
            >
              Find Accommodation
            </button>
            <button
              onClick={() => scrollToSection("map-discovery")}
              className="text-left text-sm font-semibold text-gray-700 py-1.5 hover:text-brand-orange transition-colors"
            >
              Map Discovery
            </button>
            <button
              onClick={() => scrollToSection("for-landlords")}
              className="text-left text-sm font-semibold text-gray-700 py-1.5 hover:text-brand-orange transition-colors"
            >
              For Landlords
            </button>
            <button
              onClick={() => scrollToSection("faqs")}
              className="text-left text-sm font-semibold text-gray-700 py-1.5 hover:text-brand-orange transition-colors"
            >
              Frequently Asked Questions
            </button>
          </nav>

          <div className="pt-3 border-t border-gray-100 flex flex-col gap-2.5">
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                setMobileMenuOpen(false);
                onExploreClick();
              }}
              className="w-full justify-center shadow-lg shadow-brand-orange/25 font-bold"
              icon={<Compass size={16} />}
            >
              Explore Accommodation
            </Button>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLandlordClick();
                }}
                className="flex-1 justify-center text-xs"
              >
                List Property
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSignInClick();
                }}
                className="flex-1 justify-center text-xs"
                icon={<User size={14} />}
              >
                Sign In
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
