import React from "react";
import { MapPin, ArrowRight } from "lucide-react";

interface MapDiscoverySectionProps {
  onExploreClick: () => void;
}

export const MapDiscoverySection: React.FC<MapDiscoverySectionProps> = ({ onExploreClick }) => {
  return (
    <section className="py-14 sm:py-20 bg-white border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-5 space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-brand-charcoal tracking-tight">
            Explore lodges by campus location
          </h2>
          <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
            LodgeHere anchors map discovery to your selected university’s saved coordinates, helping you see distance from campus gates without requiring device GPS.
          </p>
          <ul className="space-y-2.5 text-sm text-gray-700">
            <li className="flex items-start gap-2.5">
              <MapPin size={16} className="text-brand-orange-text shrink-0 mt-0.5" aria-hidden="true" />
              <span>Filter within 5 or 10 miles of your campus gate.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin size={16} className="text-brand-orange-text shrink-0 mt-0.5" aria-hidden="true" />
              <span>Switch campuses anytime to compare areas.</span>
            </li>
          </ul>
          <button
            type="button"
            onClick={onExploreClick}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand-charcoal hover:bg-brand-charcoal-light text-white text-sm font-bold transition-colors duration-150"
          >
            <span>Open Map Discovery</span>
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-xl border border-gray-200 bg-gray-100 p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between text-xs text-gray-600 border-b border-gray-200 pb-3">
              <span className="font-bold text-brand-charcoal">Campus Radius Preview (Schematic)</span>
              <span>Live map inside app</span>
            </div>
            <div className="relative h-56 sm:h-64 rounded-lg bg-white border border-gray-200 overflow-hidden flex items-center justify-center">
              <div className="w-44 h-44 rounded-full border-2 border-dashed border-brand-orange/50 flex items-center justify-center">
                <div className="px-3.5 py-2 rounded-lg bg-brand-charcoal text-white text-xs font-bold shadow-sm">
                  University Campus Anchor
                </div>
              </div>
            </div>
            <p className="text-xs text-gray-600">
              Interactive vector map with live published lodges opens when you click Go to App.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};