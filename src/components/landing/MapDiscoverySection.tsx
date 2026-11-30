import React from "react";
import { MapPin, Compass, Navigation, Layers, ShieldCheck, CheckCircle2 } from "lucide-react";
import { Button } from "../common/Button";

export const MapDiscoverySection: React.FC<{ onExploreClick: () => void }> = ({ onExploreClick }) => {
  return (
    <section id="map-discovery" className="py-20 bg-brand-charcoal text-white relative overflow-hidden">
      {/* Decorative radial glows */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-brand-orange/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Value Messaging */}
          <div className="lg:col-span-5 space-y-6 text-center lg:text-left">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-orange bg-brand-orange/15 px-3 py-1 rounded-full border border-brand-orange/30">
              Geographic Discovery
            </span>

            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Map-First Discovery Around Your Campus
            </h2>

            <p className="text-sm text-gray-300 leading-relaxed">
              Never walk blindly through unfamiliar streets or rely on vague landmark descriptions. See exactly where every lodge sits relative to campus gates, lecture halls, and transport parks.
            </p>

            {/* Feature Checklist */}
            <div className="space-y-3.5 pt-2 text-left">
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-brand-orange text-white flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 size={13} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">5 & 10 Mile Radius Filters</h4>
                  <p className="text-xs text-gray-400">Instantly toggle between walking distance (5 miles) and expanded student areas (10 miles).</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-brand-orange text-white flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 size={13} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Campus Center Anchors</h4>
                  <p className="text-xs text-gray-400">Maps center on verified coordinates for ABSU Uturu, UNN Nsukka, and MOU Umudike without requiring GPS permission.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-brand-orange text-white flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 size={13} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Synchronized Price Markers</h4>
                  <p className="text-xs text-gray-400">Tap price pills directly on the map to preview room conditions, photos, and landlord contact info.</p>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <Button
                variant="primary"
                size="lg"
                onClick={onExploreClick}
                className="shadow-xl shadow-brand-orange/30 font-bold"
                icon={<Compass size={18} />}
              >
                Open Live Campus Map
              </Button>
            </div>
          </div>

          {/* Right Column: Visual Map Mockup / Showcase */}
          <div className="lg:col-span-7 relative">
            <div
              onClick={onExploreClick}
              className="relative aspect-[4/3] sm:aspect-[16/10] bg-gray-900 rounded-3xl overflow-hidden border-2 border-white/10 shadow-2xl cursor-pointer group"
            >
              {/* Map Graphic Layer */}
              <img
                src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=1200&q=80"
                alt="Map Exploration Interface"
                className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-charcoal via-brand-charcoal/40 to-transparent" />

              {/* Simulated Map Controls Top */}
              <div className="absolute top-4 inset-x-4 flex items-center justify-between">
                <div className="bg-brand-charcoal/90 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold text-white border border-white/10 flex items-center gap-1.5 shadow-lg">
                  <MapPin size={13} className="text-brand-orange" />
                  <span>UNN Nsukka Campus (Anchor)</span>
                </div>
                <div className="bg-brand-orange text-white px-3 py-1 rounded-full text-xs font-bold shadow-md">
                  Radius: 5 mi
                </div>
              </div>

              {/* Simulated Radius Circle & Markers */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                {/* 5-mile boundary ring */}
                <div className="w-64 h-64 sm:w-80 sm:h-80 rounded-full border-2 border-dashed border-brand-orange/50 bg-brand-orange/5 flex items-center justify-center animate-pulse">
                  {/* Center School Pin */}
                  <div className="bg-brand-charcoal text-white px-3 py-1.5 rounded-full border-2 border-white text-xs font-bold shadow-xl flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-brand-orange"></span>
                    <span>UNN Gate</span>
                  </div>
                </div>

                {/* Nearby Simulated Pin 1 */}
                <div className="absolute top-1/4 left-1/3 -translate-x-1/2 bg-white text-brand-charcoal px-2.5 py-1 rounded-full text-xs font-extrabold shadow-xl border-2 border-brand-orange">
                  ₦250k
                </div>

                {/* Nearby Simulated Pin 2 */}
                <div className="absolute bottom-1/3 right-1/4 bg-white text-brand-charcoal px-2.5 py-1 rounded-full text-xs font-extrabold shadow-xl border-2 border-brand-orange">
                  ₦180k
                </div>

                {/* Nearby Simulated Pin 3 */}
                <div className="absolute top-1/3 right-1/3 bg-brand-orange text-white px-2.5 py-1 rounded-full text-xs font-extrabold shadow-xl">
                  ₦280k
                </div>
              </div>

              {/* Bottom Expandable Bar Simulation */}
              <div className="absolute bottom-4 inset-x-4 bg-white/95 backdrop-blur-md text-brand-charcoal p-3.5 rounded-2xl shadow-xl flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-brand-orange text-white flex items-center justify-center shrink-0">
                    <Navigation size={16} />
                  </div>
                  <div>
                    <span className="text-xs font-bold block text-brand-charcoal">Interactive Campus Discovery</span>
                    <span className="text-[11px] text-gray-500">Tap markers to inspect lodge conditions & landlord contact</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-brand-orange group-hover:underline">Explore Map &rarr;</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
