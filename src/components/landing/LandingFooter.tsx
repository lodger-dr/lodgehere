import React from "react";

interface LandingFooterProps {
  onExploreClick: () => void;
  onLandlordClick: () => void;
  onSignInClick: () => void;
  onNavigateLegal?: (path: string) => void;
  onOpenCookieSettings?: () => void;
}

export const LandingFooter: React.FC<LandingFooterProps> = ({
  onExploreClick,
  onLandlordClick,
  onSignInClick,
  onNavigateLegal,
  onOpenCookieSettings
}) => {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer className="bg-brand-charcoal text-gray-300 py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center p-1">
                <svg width="16" height="16" viewBox="0 0 512 512" aria-hidden="true">
                  <path
                    d="M256 96 L400 216 L360 216 L360 384 C360 397 349 408 336 408 L176 408 C163 408 152 397 152 384 L152 216 L112 216 Z"
                    fill="#F45B2A"
                  />
                  <circle cx="256" cy="272" r="44" fill="#FFFFFF" />
                </svg>
              </div>
              <span className="font-display font-extrabold text-base text-white">
                LodgeHere
              </span>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed max-w-xs">
              Student accommodation discovery connecting university students and property owners around campus.
            </p>
            <p className="text-xs text-gray-400">
              Contact: <span className="text-gray-200">support@lodgehere.ng</span>
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold text-white">Navigation</h3>
            <ul className="space-y-2 text-xs">
              <li>
                <button type="button" onClick={() => scrollTo("discover")} className="hover:text-white transition-colors">
                  Find Accommodation
                </button>
              </li>
              <li>
                <button type="button" onClick={() => scrollTo("how-it-works")} className="hover:text-white transition-colors">
                  How It Works
                </button>
              </li>
              <li>
                <button type="button" onClick={() => scrollTo("faqs")} className="hover:text-white transition-colors">
                  FAQ
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold text-white">Accounts</h3>
            <ul className="space-y-2 text-xs">
              <li>
                <button type="button" onClick={onExploreClick} className="hover:text-white transition-colors">
                  Go to App
                </button>
              </li>
              <li>
                <button type="button" onClick={onSignInClick} className="hover:text-white transition-colors">
                  Sign In / Get Started
                </button>
              </li>
              <li>
                <button type="button" onClick={onLandlordClick} className="hover:text-white transition-colors">
                  List Your Property
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold text-white">Legal & Privacy</h3>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateLegal?.("/privacy")}
                  className="hover:text-white transition-colors"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateLegal?.("/terms")}
                  className="hover:text-white transition-colors"
                >
                  Terms of Service
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateLegal?.("/cookies")}
                  className="hover:text-white transition-colors"
                >
                  Cookie Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateLegal?.("/data-deletion")}
                  className="hover:text-white transition-colors"
                >
                  Data Deletion Request
                </button>
              </li>
              {onOpenCookieSettings && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenCookieSettings}
                    className="hover:text-white transition-colors"
                  >
                    Cookie Preferences
                  </button>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-gray-400">
          <span>&copy; {new Date().getFullYear()} LodgeHere. All rights reserved.</span>
          <span>Built for campus accommodation discovery.</span>
        </div>
      </div>
    </footer>
  );
};