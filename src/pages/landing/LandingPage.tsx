import React from "react";
import { LandingNav } from "../../components/landing/LandingNav";
import { LandingHero } from "../../components/landing/LandingHero";
import { HowItWorksSection } from "../../components/landing/HowItWorksSection";
import { DiscoverSection } from "../../components/landing/DiscoverSection";
import { MapDiscoverySection } from "../../components/landing/MapDiscoverySection";
import { ForLandlordsSection } from "../../components/landing/ForLandlordsSection";
import { WhyLodgeHereSection } from "../../components/landing/WhyLodgeHereSection";
import { FaqSection } from "../../components/landing/FaqSection";
import { LandingCtaSection } from "../../components/landing/LandingCtaSection";
import { LandingFooter } from "../../components/landing/LandingFooter";
import { AccommodationType } from "../../types/models";

interface LandingPageProps {
  onExploreClick: (schoolId?: string, accommodationType?: AccommodationType | "all") => void;
  onLandlordClick: () => void;
  onSignInClick: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onExploreClick,
  onLandlordClick,
  onSignInClick
}) => {
  return (
    <div className="min-h-screen bg-white text-brand-charcoal selection:bg-brand-orange selection:text-white">
      {/* 1. Top Navigation */}
      <LandingNav
        onExploreClick={() => onExploreClick()}
        onLandlordClick={onLandlordClick}
        onSignInClick={onSignInClick}
      />

      {/* 2. Hero Section with Interactive University Search Dock */}
      <LandingHero
        onFindAccommodation={(schoolId, accommodationType) => onExploreClick(schoolId, accommodationType)}
        onListProperty={onLandlordClick}
      />

      {/* 3. How LodgeHere Works (3-Step Student Flow) */}
      <HowItWorksSection onExploreClick={() => onExploreClick()} />

      {/* 4. Discover Accommodation (Showcase Cards & Filter Demonstration) */}
      <DiscoverSection onExploreClick={() => onExploreClick()} />

      {/* 5. Map-Based Discovery (Geographic Exploration & Proximity Feature) */}
      <MapDiscoverySection onExploreClick={() => onExploreClick()} />

      {/* 6. For Landlords (Dedicated Property Owner Section) */}
      <ForLandlordsSection onListProperty={onLandlordClick} />

      {/* 7. Why LodgeHere? (Traditional vs. LodgeHere Comparison) */}
      <WhyLodgeHereSection />

      {/* 8. Frequently Asked Questions (Accordion) */}
      <FaqSection />

      {/* 9. Final High-Conversion Call To Action */}
      <LandingCtaSection
        onExploreClick={() => onExploreClick()}
        onLandlordClick={onLandlordClick}
      />

      {/* 10. Comprehensive Footer */}
      <LandingFooter
        onExploreClick={() => onExploreClick()}
        onLandlordClick={onLandlordClick}
        onSignInClick={onSignInClick}
      />
    </div>
  );
};
