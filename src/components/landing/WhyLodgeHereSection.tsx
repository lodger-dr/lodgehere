import React from "react";
import { Check, X } from "lucide-react";

export const WhyLodgeHereSection: React.FC = () => {
  const oldWay = [
    "Paying ?5k�?10k just to be walked down a street",
    "Vague promises like 'two minutes from gate'",
    "Finding out the borehole is dry after paying rent",
    "Middlemen inflating prices on every call"
  ];

  const lodgeHereWay = [
    "Free map discovery with exact gate-to-lodge miles",
    "Upfront annual or semester rent with zero broker cut",
    "Clear water, prepaid meter, and security details",
    "Direct 1-tap WhatsApp & phone access to landlords"
  ];

  return (
    <section id="why-lodgehere" className="py-12 sm:py-16 bg-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="max-w-xl mb-8 sm:mb-10">
          <span className="text-[11px] font-bold uppercase tracking-widest text-brand-orange">
            Why LodgeHere
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal tracking-tight mt-1">
            House hunting shouldn&apos;t feel like a scam.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {/* Traditional */}
          <div className="rounded-2xl p-5 sm:p-6 bg-gray-50 border border-gray-200/80">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">
              Street Agents & Guesswork
            </h3>
            <ul className="space-y-3">
              {oldWay.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-xs sm:text-sm text-gray-600">
                  <X size={16} className="text-red-500 shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* LodgeHere */}
          <div className="rounded-2xl p-5 sm:p-6 bg-brand-charcoal text-white border border-brand-charcoal shadow-lg">
            <h3 className="text-sm font-bold text-brand-orange uppercase tracking-wider mb-4">
              LodgeHere
            </h3>
            <ul className="space-y-3">
              {lodgeHereWay.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-xs sm:text-sm text-gray-100">
                  <Check size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
