import React from "react";
import { BrandIcon } from "../common/BrandIcon";

interface LandingFooterProps {
  onExploreClick: () => void;
  onLandlordClick: () => void;
  onSignInClick: () => void;
  onNavigateLegal?: (path: string) => void;
  onOpenCookieSettings?: () => void;
  onNavigate?: (path: string) => void;
  currentRoute?: string;
}

export const LandingFooter: React.FC<LandingFooterProps> = ({
  onExploreClick,
  onLandlordClick,
  onSignInClick,
  onNavigateLegal,
  onOpenCookieSettings,
  onNavigate,
  currentRoute = "/"
}) => {
  const scrollTo = (id: string) => {
    if (currentRoute !== "/" && onNavigate) {
      onNavigate("/");
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 120);
      return;
    }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer className="bg-brand-charcoal text-gray-300 py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <BrandIcon className="w-7 h-7 shrink-0" />
              <span className="font-display font-extrabold text-base text-white">
                LodgeHere
              </span>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed max-w-xs">
              Nigerian student accommodation platform connecting students with landlords and property agents around universities across Nigeria. Your next stay starts here.
            </p>
            <p className="text-xs text-gray-400">
              Contact:{" "}
              <a
                href="mailto:support@lodgehere.com.ng"
                className="text-gray-200 hover:text-white underline-offset-2 hover:underline transition-colors"
              >
                support@lodgehere.com.ng
              </a>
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
              <li>
                <a
                  href="/blog"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    if (onNavigate) {
                      e.preventDefault();
                      onNavigate("/blog");
                    }
                  }}
                  className="hover:text-white transition-colors"
                >
                  Blog
                </a>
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
                  Register as a Landlord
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