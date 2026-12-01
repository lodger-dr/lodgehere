import React from "react";
import { Check, Minus } from "lucide-react";

const COMPARISON_ROWS = [
  {
    aspect: "Discovery",
    traditional: "Walking street to street or relying on word of mouth.",
    lodgehere: "Browse available lodges around your campus in one place."
  },
  {
    aspect: "Location clarity",
    traditional: "Unclear distance from your campus gate until you visit.",
    lodgehere: "Listings are anchored to your selected school's coordinates."
  },
  {
    aspect: "Comparing options",
    traditional: "Hard to compare room types, rent, and utilities side by side.",
    lodgehere: "Filter by room type, budget, and amenities before visiting."
  },
  {
    aspect: "Contacting owners",
    traditional: "Multiple middlemen before reaching the property owner.",
    lodgehere: "Connect directly with landlords via phone or WhatsApp."
  }
];

export const WhyLodgeHereSection: React.FC = () => {
  return (
    <section id="why-lodgehere" className="py-14 sm:py-20 bg-white border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="max-w-xl space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-brand-charcoal tracking-tight">
            Why students and landlords use LodgeHere
          </h2>
          <p className="text-sm sm:text-base text-gray-600">
            A simpler way to discover off-campus accommodation around Nigerian universities.
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 bg-gray-50 border-b border-gray-200 text-xs font-bold text-gray-700">
            <div className="px-5 py-3.5 border-b md:border-b-0 md:border-r border-gray-200">
              Searching Without a Directory
            </div>
            <div className="px-5 py-3.5 text-brand-charcoal">
              Searching With LodgeHere
            </div>
          </div>

          <div className="divide-y divide-gray-200">
            {COMPARISON_ROWS.map((row) => (
              <div key={row.aspect} className="grid grid-cols-1 md:grid-cols-2 text-sm">
                <div className="px-5 py-4 border-b md:border-b-0 md:border-r border-gray-200 flex items-start gap-2.5 text-gray-600">
                  <Minus size={16} className="text-gray-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <span className="font-bold text-gray-800 block mb-0.5">{row.aspect}</span>
                    <span>{row.traditional}</span>
                  </div>
                </div>
                <div className="px-5 py-4 flex items-start gap-2.5 text-brand-charcoal bg-white">
                  <Check size={16} className="text-brand-orange-text shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <span className="font-bold block mb-0.5">{row.aspect}</span>
                    <span className="text-gray-700">{row.lodgehere}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};