import React from "react";
import { ArrowRight } from "lucide-react";

export const HowItWorksSection: React.FC<{ onExploreClick: () => void }> = ({ onExploreClick }) => {
  const steps = [
    {
      step: "01",
      title: "Pick your campus",
      description:
        "Choose ABSU, UNN, MOUAU, FUTO, or IMSU. The map centres directly on your school gate."
    },
    {
      step: "02",
      title: "Check real distances",
      description:
        "Filter by rent, room type, water, and power�and see the exact distance in miles before you leave home."
    },
    {
      step: "03",
      title: "Message the landlord",
      description:
        "Call or WhatsApp the property owner in one tap. No middlemen, no inflated inspection charges."
    }
  ];

  return (
    <section id="how-it-works" className="py-12 sm:py-16 bg-gray-50/70 border-y border-gray-100">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-brand-orange">
              How It Works
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal tracking-tight mt-1">
              Three steps. Zero middlemen.
            </h2>
          </div>
          <button
            type="button"
            onClick={onExploreClick}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-charcoal hover:text-brand-orange transition-colors self-start sm:self-auto"
          >
            <span>Open live map</span>
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {steps.map((item) => (
            <div
              key={item.step}
              className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-200/70 flex flex-col justify-between"
            >
              <div>
                <span className="text-xs font-extrabold text-brand-orange tracking-widest">
                  {item.step}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-brand-charcoal mt-2">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 mt-2 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
