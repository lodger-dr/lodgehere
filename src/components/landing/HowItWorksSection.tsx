import React from "react";
import { ArrowRight } from "lucide-react";

export const HowItWorksSection: React.FC<{ onExploreClick: () => void }> = ({ onExploreClick }) => {
  const steps = [
    {
      step: "01",
      title: "Pick your campus",
      description:
        "Choose your university anywhere in Nigeria. The map centres directly on your campus area."
    },
    {
      step: "02",
      title: "Check real distances",
      description:
        "Filter by rent, room type, water, and power - and see the exact distance in miles before you leave home."
    },
    {
      step: "03",
      title: "Message the landlord",
      description:
        "Call or WhatsApp the property owner in one tap. No middlemen, no inflated inspection charges."
    }
  ];

  return (
    <section id="how-it-works" className="py-12 sm:py-16 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Editorial Column */}
        <div className="lg:col-span-5 space-y-5">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-brand-orange">
              How It Works
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-charcoal tracking-tight leading-[1.1] mt-1.5">
              Three steps.{" "}
              <span className="text-gray-400">Zero middlemen.</span>
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed max-w-sm">
            LodgeHere connects students with landlords and property agents showcasing student lodges, hostels and apartments around Nigerian universities.
          </p>

          {/* Key Metrics Row */}
          <div className="pt-4 border-t border-gray-100 grid grid-cols-3 gap-3 max-w-sm">
            <div>
              <span className="block text-xl sm:text-2xl font-extrabold text-brand-charcoal">200+</span>
              <span className="text-[11px] text-gray-500 font-medium">Campuses</span>
            </div>
            <div>
              <span className="block text-xl sm:text-2xl font-extrabold text-brand-charcoal">5-10 mi</span>
              <span className="text-[11px] text-gray-500 font-medium">Gate Radius</span>
            </div>
            <div>
              <span className="block text-xl sm:text-2xl font-extrabold text-brand-orange">₦0</span>
              <span className="text-[11px] text-gray-500 font-medium">Broker Fee</span>
            </div>
          </div>
        </div>

        {/* Right Stacked Step Cards */}
        <div className="lg:col-span-7 space-y-3">
          {steps.map((item) => (
            <button
              key={item.step}
              type="button"
              onClick={onExploreClick}
              className="w-full text-left bg-[#F5F5F5]/70 hover:bg-[#F5F5F5] border border-gray-200/70 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 transition-colors group"
            >
              <div className="flex items-start gap-4">
                <span className="w-9 h-9 rounded-full bg-white border border-gray-200/80 text-xs font-extrabold text-brand-orange flex items-center justify-center shrink-0">
                  {item.step}
                </span>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-brand-charcoal">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-600 mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              <span className="w-8 h-8 rounded-full bg-white border border-gray-200/80 flex items-center justify-center text-brand-charcoal group-hover:bg-brand-orange group-hover:text-white group-hover:border-brand-orange transition-colors shrink-0">
                <ArrowRight size={14} />
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
