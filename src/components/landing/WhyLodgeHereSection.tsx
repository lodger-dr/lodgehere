import React from "react";
import { Check, X, Shield, MapPin, Scale, MessageSquare, Compass, Eye } from "lucide-react";

export const WhyLodgeHereSection: React.FC = () => {
  const comparisonItems = [
    {
      feature: "Discovery Method",
      traditional: "Walking streets under hot sun or browsing random WhatsApp group posts",
      lodgehere: "Interactive campus map with verified school coordinates and radius filters"
    },
    {
      feature: "Proximity to Campus",
      traditional: "Vague landmark estimates (\"just after junction\") leading to surprise commutes",
      lodgehere: "Exact distance calculated in miles relative to the main school gate"
    },
    {
      feature: "Landlord Contact",
      traditional: "Middlemen demanding inspection fees before showing you the property",
      lodgehere: "Direct 1-tap Phone Call and WhatsApp contact with the property owner"
    },
    {
      feature: "Pricing Transparency",
      traditional: "Uncertain hidden agent percentages and unpredictable rate markups",
      lodgehere: "Clear annual or semester rent stated upfront with payment terms"
    },
    {
      feature: "Essential Amenities",
      traditional: "Finding out borehole water is dry or electricity is unstable after paying",
      lodgehere: "Listed amenities specifying borehole water, prepaid meters, and security"
    }
  ];

  return (
    <section className="py-20 bg-gray-50/70 border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-orange bg-brand-orange-light px-3 py-1 rounded-full">
            The LodgeHere Advantage
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-brand-charcoal tracking-tight">
            Why Students & Landlords Choose LodgeHere
          </h2>
          <p className="text-sm text-gray-500 leading-relaxed">
            Comparing the traditional stress of searching for campus accommodation with the LodgeHere discovery experience.
          </p>
        </div>

        {/* Comparison Table / Cards */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-200/80 overflow-hidden max-w-4xl mx-auto">
          {/* Table Header */}
          <div className="grid grid-cols-12 bg-gray-50 border-b border-gray-200 p-4 sm:p-5 text-xs font-bold text-brand-charcoal">
            <div className="col-span-4 sm:col-span-3 text-gray-400 uppercase tracking-wider text-[11px]">
              Key Factor
            </div>
            <div className="col-span-4 sm:col-span-4 text-red-600 flex items-center gap-1.5">
              <X size={15} className="shrink-0" />
              <span>Traditional Hunting</span>
            </div>
            <div className="col-span-4 sm:col-span-5 text-brand-orange flex items-center gap-1.5 font-extrabold">
              <Check size={16} strokeWidth={3} className="shrink-0 text-brand-orange" />
              <span>With LodgeHere</span>
            </div>
          </div>

          {/* Rows */}
          <div className="divide-y divide-gray-100 text-xs">
            {comparisonItems.map((item, idx) => (
              <div
                key={idx}
                className="grid grid-cols-12 p-4 sm:p-5 items-center hover:bg-gray-50/50 transition-colors gap-2"
              >
                <div className="col-span-12 sm:col-span-3 font-bold text-brand-charcoal sm:pr-2">
                  {item.feature}
                </div>
                <div className="col-span-6 sm:col-span-4 text-gray-500 flex items-start gap-2 pr-2">
                  <span className="text-red-400 mt-0.5 shrink-0">&times;</span>
                  <span>{item.traditional}</span>
                </div>
                <div className="col-span-6 sm:col-span-5 text-brand-charcoal font-medium flex items-start gap-2 bg-brand-orange-light/20 p-2 sm:p-2.5 rounded-xl border border-brand-orange/20">
                  <Check size={14} className="text-brand-orange mt-0.5 shrink-0" strokeWidth={2.5} />
                  <span>{item.lodgehere}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};
