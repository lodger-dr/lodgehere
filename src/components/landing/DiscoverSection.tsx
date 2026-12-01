import React, { useState } from "react";
import { MapPin, ArrowRight } from "lucide-react";

interface DiscoverSectionProps {
  onExploreClick: () => void;
}

type SampleCategory = "all" | "self_contain" | "single_room" | "one_bedroom";

const SAMPLE_SHOWCASE = [
  {
    id: "sample-1",
    category: "self_contain" as const,
    typeLabel: "Self-Contain",
    title: "Sample Self-Contain Unit",
    area: "Campus Gate Area",
    distance: "0.4 mi from campus",
    features: ["Running water", "Tiled floor", "Fenced compound"],
    image:
      "/images/sample-self-contain.svg",
    alt: "Sample self-contain student room with bed, study desk, and window light"
  },
  {
    id: "sample-2",
    category: "one_bedroom" as const,
    typeLabel: "1-Bedroom Flat",
    title: "Sample 1-Bedroom Apartment",
    area: "University Road",
    distance: "0.8 mi from campus",
    features: ["Separate living room", "Kitchenette", "Prepaid meter"],
    image:
      "/images/sample-one-bedroom.svg",
    alt: "Sample one-bedroom apartment living area with sofa and dining table"
  },
  {
    id: "sample-3",
    category: "single_room" as const,
    typeLabel: "Single Room",
    title: "Sample Student Lodge Room",
    area: "Student Village",
    distance: "0.6 mi from campus",
    features: ["Security gate", "Shared kitchen", "Borehole water"],
    image:
      "/images/sample-single-room.svg",
    alt: "Sample single student room with clean flooring and modern lighting"
  }
];

export const DiscoverSection: React.FC<DiscoverSectionProps> = ({ onExploreClick }) => {
  const [filter, setFilter] = useState<SampleCategory>("all");

  const visibleItems =
    filter === "all"
      ? SAMPLE_SHOWCASE
      : SAMPLE_SHOWCASE.filter((item) => item.category === filter);

  return (
    <section id="discover" className="py-14 sm:py-20 bg-gray-50/70 border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-xl space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-brand-charcoal tracking-tight">
              Discover accommodation around campus
            </h2>
            <p className="text-sm sm:text-base text-gray-600">
              Illustrative layout preview. Real, admin-reviewed landlord listings appear inside the app.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Sample room types">
            {[
              { id: "all", label: "All" },
              { id: "self_contain", label: "Self-Contain" },
              { id: "one_bedroom", label: "1-Bedroom" },
              { id: "single_room", label: "Single Room" }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                onClick={() => setFilter(tab.id as SampleCategory)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors duration-150 ${
                  filter === tab.id
                    ? "bg-brand-charcoal text-white"
                    : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleItems.map((item) => (
            <article
              key={item.id}
              className="bg-white rounded-xl border border-gray-200 overflow-hidden flex flex-col"
            >
              <div className="aspect-[16/10] bg-gray-100 overflow-hidden">
                <img
                  src={item.image}
                  alt={item.alt}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-gray-600">
                    <span className="font-bold text-brand-orange-text">{item.typeLabel}</span>
                    <span>Sample preview</span>
                  </div>
                  <h3 className="font-display text-base font-bold text-brand-charcoal">
                    {item.title}
                  </h3>
                  <p className="text-xs text-gray-600 flex items-center gap-1.5">
                    <MapPin size={13} aria-hidden="true" />
                    <span>
                      {item.area} • {item.distance}
                    </span>
                  </p>
                </div>

                <div className="pt-3 border-t border-gray-100 flex flex-wrap gap-1.5">
                  {item.features.map((feat) => (
                    <span
                      key={feat}
                      className="px-2.5 py-1 rounded-md bg-gray-100 text-xs font-medium text-gray-700"
                    >
                      {feat}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="flex items-center justify-between flex-wrap gap-4 pt-2">
          <p className="text-xs text-gray-600">
            Sample cards are for layout demonstration only and do not represent live availability or prices.
          </p>
          <button
            type="button"
            onClick={onExploreClick}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand-orange hover:bg-brand-orange-hover text-white text-sm font-bold transition-colors duration-150"
          >
            <span>Browse Live Lodges</span>
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
};