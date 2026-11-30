import React from "react";
import { Compass, Building2, ArrowRight } from "lucide-react";
import { Button } from "../common/Button";

interface LandingCtaSectionProps {
  onExploreClick: () => void;
  onLandlordClick: () => void;
}

export const LandingCtaSection: React.FC<LandingCtaSectionProps> = ({
  onExploreClick,
  onLandlordClick
}) => {
  return (
    <section className="py-20 bg-brand-charcoal text-white relative overflow-hidden">
      {/* Dynamic Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-brand-orange/15 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-6">
        
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-orange/20 border border-brand-orange/40 text-brand-orange text-xs font-bold">
          <span>Student Living Made Easier</span>
        </div>

        <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight max-w-2xl mx-auto">
          Your next place could be{" "}
          <span className="text-brand-orange">closer than you think.</span>
        </h2>

        <p className="text-sm sm:text-base text-gray-300 max-w-xl mx-auto leading-relaxed">
          Start exploring accommodation options around your school with LodgeHere. Stop wandering unfamiliar streets and connect with verified property owners today.
        </p>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button
            variant="primary"
            size="lg"
            onClick={onExploreClick}
            className="w-full sm:w-auto shadow-xl shadow-brand-orange/30 font-bold px-8 py-3.5 text-sm"
            icon={<Compass size={18} />}
          >
            Find Accommodation
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={onLandlordClick}
            className="w-full sm:w-auto text-white border-white/20 hover:bg-white/10 px-7 py-3.5 text-sm"
            icon={<Building2 size={16} />}
          >
            List Your Property
          </Button>
        </div>

      </div>
    </section>
  );
};
