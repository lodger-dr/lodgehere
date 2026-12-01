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
  onNavigateLegal: (path: string) => void;
  onOpenCookieSettings: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onExploreClick,
  onLandlordClick,
  onSignInClick,
  onNavigateLegal,
  onOpenCookieSettings
}) => {
  return (
    <div className="min-h-screen bg-white text-brand-charcoal selection:bg-brand-orange selection:text-white">
      <LandingNav
        onExploreClick={() => onExploreClick()}
        onLandlordClick={onLandlordClick}
        onSignInClick={onSignInClick}
      />

      <main>
        <LandingHero
          onFindAccommodation={(schoolId, accommodationType) => onExploreClick(schoolId, accommodationType)}
          onListProperty={onLandlordClick}
        />

        <HowItWorksSection onExploreClick={() => onExploreClick()} />

        <DiscoverSection onExploreClick={() => onExploreClick()} />

        <MapDiscoverySection onExploreClick={() => onExploreClick()} />

        <ForLandlordsSection onListProperty={onLandlordClick} />

        <WhyLodgeHereSection />

        <FaqSection />

        <LandingCtaSection
          onExploreClick={() => onExploreClick()}
          onLandlordClick={onLandlordClick}
        />
      </main>

      <LandingFooter
        onExploreClick={() => onExploreClick()}
        onLandlordClick={onLandlordClick}
        onSignInClick={onSignInClick}
        onNavigateLegal={onNavigateLegal}
        onOpenCookieSettings={onOpenCookieSettings}
      />
    </div>
  );
};