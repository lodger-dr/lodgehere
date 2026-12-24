import React from "react";
import { ArrowRight, Check } from "lucide-react";

interface ForLandlordsSectionProps {
  onListProperty: () => void;
}

const LANDLORD_POINTS = [
  "Reach students actively searching for hostels, lodges and apartments around your school.",
  "Built for landlords and property agents showcasing student accommodation.",
  "Publish room photos, pricing, and utilities clearly.",
  "Receive direct calls and WhatsApp messages from prospective student tenants.",
  "Listings go through admin review before appearing in search."
];

export const ForLandlordsSection: React.FC<ForLandlordsSectionProps> = ({ onListProperty }) => {
  return (
    <section id="for-landlords" className="py-14 sm:py-20 bg-brand-charcoal text-white border-b border-gray-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-6 space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
            Showcase student accommodation around university communities.
          </h2>
          <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
            Landlords and property agents can showcase available student lodges, hostels and apartments to students searching around their school from one portal.
          </p>
          <ul className="space-y-2.5 text-sm text-gray-200">
            {LANDLORD_POINTS.map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <Check size={16} className="text-brand-orange shrink-0 mt-0.5" aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <div className="pt-2">
            <button
              type="button"
              onClick={onListProperty}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-brand-orange hover:bg-brand-orange-hover text-white text-sm font-bold transition-colors duration-150"
            >
              <span>Register as a Landlord</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-xl overflow-hidden border border-white/15 bg-brand-charcoal-dark aspect-[16/10]">
            <img
              src="/images/landlord-property.svg"
              alt="Modern residential building exterior suitable for student housing"
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
};