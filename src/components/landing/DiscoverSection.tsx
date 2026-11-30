import React, { useState } from "react";
import { MapPin, Compass, ShieldCheck, Droplet, Zap, Shield, ArrowRight } from "lucide-react";
import { Button } from "../common/Button";

interface DiscoverSectionProps {
  onExploreClick: () => void;
}

export const DiscoverSection: React.FC<DiscoverSectionProps> = ({ onExploreClick }) => {
  const [activeTab, setActiveTab] = useState<"all" | "self_contain" | "single_room" | "flat">("all");

  const sampleShowcases = [
    {
      id: "demo-1",
      title: "Diamond Crest Executive Suites",
      campus: "University of Nigeria, Nsukka (UNN)",
      distance: "0.4 mi from Campus Gate",
      type: "self_contain",
      typeLabel: "Self Contain",
      price: "₦280,000",
      period: "/yr",
      image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80",
      features: ["Constant Borehole Water", "Prepaid Meter", "Gated Security", "Tiled Floors"]
    },
    {
      id: "demo-2",
      title: "Greenview Scholar Lodge",
      campus: "Abia State University (ABSU)",
      distance: "0.6 mi from Main Campus",
      type: "single_room",
      typeLabel: "Single Room",
      price: "₦160,000",
      period: "/yr",
      image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80",
      features: ["Borehole Water", "Fenced Compound", "Prepaid Meter"]
    },
    {
      id: "demo-3",
      title: "Royal Palms Student Residence",
      campus: "Michael Okpara University (MOU)",
      distance: "0.5 mi from Campus Gate",
      type: "flat",
      typeLabel: "2-Bed Shared Flat",
      price: "₦420,000",
      period: "/yr",
      image: "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80",
      features: ["Private Balcony", "Prepaid Meter", "Constant Water", "Security Guard"]
    }
  ];

  const filteredShowcases = activeTab === "all"
    ? sampleShowcases
    : sampleShowcases.filter((s) => s.type === activeTab);

  return (
    <section id="discover" className="py-20 bg-gray-50/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header with Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-2 max-w-xl">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-orange bg-brand-orange-light px-3 py-1 rounded-full">
              Student Accommodation Discovery
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-brand-charcoal tracking-tight">
              Compare Lodges Before You Visit
            </h2>
            <p className="text-xs sm:text-sm text-gray-500">
              Clear specifications, campus distance, and verified landlord contact options for every lodge.
            </p>
          </div>

          {/* Type Filter Buttons */}
          <div className="flex items-center gap-1.5 p-1 bg-white rounded-2xl border border-gray-200/80 shadow-sm self-start">
            {[
              { id: "all", label: "All Types" },
              { id: "self_contain", label: "Self-Contain" },
              { id: "single_room", label: "Single Room" },
              { id: "flat", label: "Flat" }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === tab.id
                    ? "bg-brand-charcoal text-white shadow-sm"
                    : "text-gray-500 hover:text-brand-charcoal hover:bg-gray-50"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Accommodation Cards Grid (Inspired by La Maison & Havenly) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredShowcases.map((lodge) => (
            <div
              key={lodge.id}
              onClick={onExploreClick}
              className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col group"
            >
              {/* Image Frame with Badge Overlay */}
              <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
                <img
                  src={lodge.image}
                  alt={lodge.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 bg-brand-charcoal/85 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
                  {lodge.typeLabel}
                </div>
                <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-md text-emerald-700 text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                  <ShieldCheck size={13} className="text-emerald-600" />
                  <span>Verified Landlord</span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-brand-orange flex items-center gap-1">
                      <MapPin size={13} />
                      {lodge.distance}
                    </span>
                    <span className="text-xs text-gray-400 font-medium">
                      {lodge.campus.split("(")[1]?.replace(")", "") || "Campus"}
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-brand-charcoal group-hover:text-brand-orange transition-colors">
                    {lodge.title}
                  </h3>

                  {/* Feature Tags */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {lodge.features.map((f, i) => (
                      <span
                        key={i}
                        className="text-[10px] font-medium bg-gray-50 text-gray-600 px-2 py-0.5 rounded-lg border border-gray-100"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Price & Action Row */}
                <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-gray-400 block">Rent Amount</span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-lg font-extrabold text-brand-charcoal">
                        {lodge.price}
                      </span>
                      <span className="text-xs text-gray-500 font-medium">
                        {lodge.period}
                      </span>
                    </div>
                  </div>

                  <div className="w-9 h-9 rounded-full bg-brand-orange/10 group-hover:bg-brand-orange text-brand-orange group-hover:text-white flex items-center justify-center transition-colors">
                    <ArrowRight size={16} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Realistic Demo Disclaimer */}
        <p className="mt-8 text-center text-[11px] text-gray-400 max-w-xl mx-auto">
          Showcase presentation of student accommodation specifications. Live listings update as registered landlords submit properties for administrative review.
        </p>

        {/* Explore CTA */}
        <div className="mt-8 text-center">
          <Button
            variant="primary"
            size="md"
            onClick={onExploreClick}
            className="shadow-lg shadow-brand-orange/20 font-bold"
            icon={<Compass size={16} />}
          >
            Launch Full Accommodation Discovery
          </Button>
        </div>

      </div>
    </section>
  );
};
