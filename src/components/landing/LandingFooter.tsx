import React from "react";
import { Compass, Mail, Phone, MapPin, ShieldCheck, Heart } from "lucide-react";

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
    <footer className="bg-brand-charcoal-dark text-white border-t border-white/10 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-brand-charcoal flex items-center justify-center p-1 border border-white/15">
                <svg width="20" height="20" viewBox="0 0 512 512">
                  <path
                    d="M256 96 L400 216 L360 216 L360 384 C360 397 349 408 336 408 L176 408 C163 408 152 397 152 384 L152 216 L112 216 Z"
                    fill="#F45B2A"
                  />
                  <circle cx="256" cy="272" r="44" fill="#FFFFFF" />
                </svg>
              </div>
              <span className="font-extrabold text-lg text-white tracking-tight">
                LodgeHere<span className="text-brand-orange">.</span>
              </span>
            </div>

            <p className="text-xs text-gray-400 max-w-sm leading-relaxed">
              LodgeHere connects students searching for accommodation with landlords who have available lodges around Nigerian university campuses. Designed to make student living simpler, transparent, and accessible.
            </p>

            <div className="flex items-center gap-2 text-xs text-gray-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
              <span>Serving Abia State University, UNN Nsukka & MOU Umudike</span>
            </div>
          </div>

          {/* Student Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">For Students</h4>
            <ul className="space-y-2 text-xs text-gray-400">
              <li>
                <button onClick={onExploreClick} className="hover:text-brand-orange transition-colors">
                  Find Lodges
                </button>
              </li>
              <li>
                <button onClick={onExploreClick} className="hover:text-brand-orange transition-colors">
                  Campus Map Discovery
                </button>
              </li>
              <li>
                <button onClick={onExploreClick} className="hover:text-brand-orange transition-colors">
                  Saved Lodges
                </button>
              </li>
              <li>
                <button onClick={onSignInClick} className="hover:text-brand-orange transition-colors">
                  Student Sign In
                </button>
              </li>
            </ul>
          </div>

          {/* Landlord Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">For Landlords</h4>
            <ul className="space-y-2 text-xs text-gray-400">
              <li>
                <button onClick={onLandlordClick} className="hover:text-brand-orange transition-colors">
                  List Your Property
                </button>
              </li>
              <li>
                <button onClick={onLandlordClick} className="hover:text-brand-orange transition-colors">
                  Landlord Dashboard
                </button>
              </li>
              <li>
                <button onClick={onLandlordClick} className="hover:text-brand-orange transition-colors">
                  Verification Guidelines
                </button>
              </li>
              <li>
                <button onClick={onSignInClick} className="hover:text-brand-orange transition-colors">
                  Landlord Sign In
                </button>
              </li>
            </ul>
          </div>

          {/* Supported Campuses */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Campuses</h4>
            <ul className="space-y-2 text-xs text-gray-400">
              <li>ABSU (Uturu Campus)</li>
              <li>UNN (Nsukka Campus)</li>
              <li>MOU (Umudike Campus)</li>
              <li className="text-[11px] text-brand-orange font-semibold pt-1">
                More campuses rolling out soon
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Strip */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <div>
            &copy; {new Date().getFullYear()} LodgeHere Inc. All rights reserved.
          </div>

          <div className="flex items-center gap-6 text-[11px]">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Trust & Safety</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
