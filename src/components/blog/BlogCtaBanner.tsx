import React from "react";
import { ArrowRight, Building2, Search } from "lucide-react";

interface BlogCtaBannerProps {
  onExploreClick: () => void;
  onLandlordClick: () => void;
}

export const BlogCtaBanner: React.FC<BlogCtaBannerProps> = ({
  onExploreClick,
  onLandlordClick
}) => {
  return (
    <section
      aria-label="LodgeHere platform call to action"
      className="bg-brand-charcoal text-white rounded-xl p-6 sm:p-8 lg:p-10"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h2 className="font-display font-extrabold text-xl sm:text-2xl tracking-tight text-white">
            Ready to find a lodge or list your property?
          </h2>
          <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
            LodgeHere connects students searching for accommodation around their schools with landlords and relevant property agents showcasing available properties across Nigeria.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onExploreClick}
            className="inline-flex items-center justify-center gap-2 bg-brand-orange hover:bg-brand-orange-hover text-white text-sm font-bold px-5 py-3 rounded-lg transition-colors duration-150"
          >
            <Search size={16} aria-hidden="true" />
            <span>Find Accommodation</span>
          </button>

          <button
            type="button"
            onClick={onLandlordClick}
            className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/20 text-sm font-bold px-5 py-3 rounded-lg transition-colors duration-150"
          >
            <Building2 size={16} aria-hidden="true" />
            <span>List Your Property</span>
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
};
