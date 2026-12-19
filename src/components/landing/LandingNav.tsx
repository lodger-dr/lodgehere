import React, { useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";

interface LandingNavProps {
  onExploreClick: () => void;
  onLandlordClick: () => void;
  onSignInClick: () => void;
  onNavigate?: (path: string) => void;
  currentRoute?: string;
}

export const LandingNav: React.FC<LandingNavProps> = ({
  onExploreClick,
  onLandlordClick,
  onSignInClick,
  onNavigate,
  currentRoute = "/"
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isBlogRoute = currentRoute.startsWith("/blog");

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    if (currentRoute !== "/" && onNavigate) {
      onNavigate("/");
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 120);
      return;
    }
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleBlogClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    setMobileMenuOpen(false);
    if (onNavigate) {
      e.preventDefault();
      onNavigate("/blog");
    }
  };

  return (
    <header className="sticky top-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <a
          href="/"
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            if (currentRoute !== "/" && onNavigate) {
              onNavigate("/");
            } else {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
          className="inline-flex items-baseline text-left select-none"
          aria-label="LodgeHere"
        >
          <span className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight leading-none whitespace-nowrap">
            <span className="text-brand-orange">Lodge</span>
            <span className="text-brand-charcoal">Here</span>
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
          <a
            href="/blog"
            onClick={handleBlogClick}
            className={`text-sm font-medium transition-colors duration-150 ${
              isBlogRoute ? "text-brand-orange-text font-semibold" : "text-gray-700 hover:text-brand-charcoal"
            }`}
          >
            Blog
          </a>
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
            <span>Lodge Here</span>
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
            <a
              href="/blog"
              onClick={handleBlogClick}
              className={`text-left text-sm font-semibold py-2.5 px-3 rounded-lg hover:bg-gray-100 ${
                isBlogRoute ? "text-brand-orange-text" : "text-gray-800"
              }`}
            >
              Blog
            </a>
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
              Register as a Landlord
            </button>
          </div>
        </div>
      )}
    </header>
  );
};