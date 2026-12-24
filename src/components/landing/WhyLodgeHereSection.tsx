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
    aspect: "Contacting providers",
    traditional: "Unclear contacts before reaching the landlord or agent.",
    lodgehere: "Connect directly with landlords and property agents via phone or WhatsApp."
  }
];

export const WhyLodgeHereSection: React.FC = () => {
  return (
    <section id="why-lodgehere" className="py-14 sm:py-20 bg-white border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-6 space-y-3">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-brand-charcoal tracking-tight">
              About LodgeHere
            </h2>
            <p className="text-sm text-gray-700 leading-relaxed">
              LodgeHere is a Nigerian student accommodation platform dedicated to helping students find suitable places to stay around their universities.
            </p>
            <p className="text-sm text-gray-700 leading-relaxed">
              We connect students searching for accommodation with landlords and property agents showcasing available student lodges, hostels and apartments.
            </p>
            <p className="text-sm text-gray-700 leading-relaxed">
              Whether you&apos;re preparing for admission, returning for another academic session or relocating to a new university environment, LodgeHere makes discovering accommodation around your school easier.
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-6 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-brand-charcoal tracking-tight">
                Our Mission
              </h2>
              <p className="text-sm text-gray-700 leading-relaxed">
                Our mission is to simplify student accommodation discovery across Nigeria by connecting students with accommodation providers through one accessible digital platform.
              </p>
            </div>
            <p className="text-sm font-bold text-brand-orange-text border-t border-gray-200 pt-3">
              Your next stay starts here.
            </p>
          </div>
        </div>

        <div className="max-w-xl space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-brand-charcoal tracking-tight">
            Why students, landlords and agents use LodgeHere
          </h2>
          <p className="text-sm sm:text-base text-gray-600">
            A simpler way to discover student hostels, lodges and apartments around Nigerian universities.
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