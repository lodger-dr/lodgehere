import React from "react";
import { ArrowRight, Check } from "lucide-react";

interface ForLandlordsSectionProps {
  onListProperty: () => void;
}

export const ForLandlordsSection: React.FC<ForLandlordsSectionProps> = ({ onListProperty }) => {
  const perks = [
    "Students reach you directly on WhatsApp or phone",
    "Pin your lodge once for ABSU, UNN, MOUAU, FUTO & IMSU traffic",
    "Mark rooms unavailable in one tap when filled"
  ];

  return (
    <section id="for-landlords" className="py-12 sm:py-16 bg-gray-50/70 border-t border-gray-100">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="bg-brand-charcoal text-white rounded-3xl p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl space-y-4">
            <span className="text-[11px] font-bold uppercase tracking-widest text-brand-orange">
              For Landlords
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
              Got vacant rooms? Put them on the campus map in 3 minutes.
            </h2>
            <ul className="space-y-2.5 pt-1">
              {perks.map((perk) => (
                <li key={perk} className="flex items-start gap-2.5 text-xs sm:text-sm text-gray-300">
                  <Check size={16} className="text-brand-orange shrink-0 mt-0.5" />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="shrink-0">
            <button
              type="button"
              onClick={onListProperty}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-xs sm:text-sm px-6 py-3.5 rounded-xl transition-colors shadow-lg shadow-brand-orange/25"
            >
              <span>List Your Property</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
