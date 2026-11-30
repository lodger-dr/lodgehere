import React from "react";
import { GraduationCap, Compass, MessageSquareText, ArrowRight, Check } from "lucide-react";

export const HowItWorksSection: React.FC<{ onExploreClick: () => void }> = ({ onExploreClick }) => {
  const steps = [
    {
      step: "01",
      title: "Choose Your School",
      description:
        "Select your university campus anchor — ABSU, UNN, or MOU. The platform immediately focuses your discovery on lodges located within a practical student commuting radius.",
      icon: GraduationCap,
      accent: "bg-blue-50 text-blue-600 border-blue-200"
    },
    {
      step: "02",
      title: "Explore Available Lodges",
      description:
        "Filter by rent budget, room type (self-contain, single room, or shared flat), and essential amenities like constant borehole water, prepaid meters, and security.",
      icon: Compass,
      accent: "bg-brand-orange-light text-brand-orange border-brand-orange/30"
    },
    {
      step: "03",
      title: "Connect with the Landlord",
      description:
        "Initiate contact directly with the property owner via Phone Call or WhatsApp. No intermediary agents, no inflated agency fees, and no inspection charge extortion.",
      icon: MessageSquareText,
      accent: "bg-emerald-50 text-emerald-600 border-emerald-200"
    }
  ];

  return (
    <section id="how-it-works" className="py-20 bg-white border-y border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-orange bg-brand-orange-light px-3 py-1 rounded-full">
            Transparent Student Journey
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-brand-charcoal tracking-tight">
            How LodgeHere Works
          </h2>
          <p className="text-sm text-gray-500 leading-relaxed">
            Finding off-campus accommodation should not involve walking through unfamiliar streets under the sun or paying arbitrary agent commissions.
          </p>
        </div>

        {/* 3 Step Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {steps.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-gray-50/70 hover:bg-white rounded-3xl p-6 sm:p-7 border border-gray-100 hover:border-gray-200 hover:shadow-xl transition-all duration-300 relative group flex flex-col justify-between"
              >
                <div>
                  {/* Step Number & Icon Header */}
                  <div className="flex items-center justify-between mb-5">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border shadow-sm ${item.accent}`}>
                      <Icon size={22} strokeWidth={2.2} />
                    </div>
                    <span className="font-extrabold text-2xl text-gray-300 group-hover:text-brand-orange transition-colors">
                      {item.step}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-lg font-bold text-brand-charcoal mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {/* Sub-feature bullet */}
                <div className="pt-4 mt-4 border-t border-gray-200/60 flex items-center gap-2 text-[11px] font-semibold text-gray-500">
                  <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <Check size={10} strokeWidth={3} />
                  </div>
                  <span>{idx === 0 ? "Saved for your return visits" : idx === 1 ? "Synchronized map markers" : "Direct WhatsApp & Phone intent"}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA bar */}
        <div className="mt-12 text-center">
          <button
            onClick={onExploreClick}
            className="inline-flex items-center gap-2 text-xs font-bold text-brand-orange hover:text-brand-orange-hover hover:underline"
          >
            <span>Start exploring campus lodges now</span>
            <ArrowRight size={14} />
          </button>
        </div>

      </div>
    </section>
  );
};
