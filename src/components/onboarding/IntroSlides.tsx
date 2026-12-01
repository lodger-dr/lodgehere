import React, { useState, useRef } from "react";
import { ArrowRight, ArrowLeft } from "lucide-react";

interface IntroSlidesProps {
  onGetStarted: () => void;
  onBrowsePublic: () => void;
}

const SLIDES = [
  {
    id: "discover",
    heading: "Discover Student Lodges",
    copy: "Find available accommodation around your school without unnecessary stress.",
    illustration: (
      <svg viewBox="0 0 280 200" className="w-full max-w-[260px] h-auto" aria-hidden="true">
        <rect x="20" y="24" width="240" height="152" rx="24" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="2" />
        <path d="M20 90 Q95 65 150 96 T260 80" fill="none" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
        <path d="M70 24 L95 176" fill="none" stroke="#CBD5E1" strokeWidth="3" strokeDasharray="6 6" />
        <circle cx="145" cy="88" r="34" fill="#F45B2A" fillOpacity="0.12" />
        <path d="M145 58 C131 58 120 69 120 83 C120 101 145 124 145 124 C145 124 170 101 170 83 C170 69 159 58 145 58 Z" fill="#F45B2A" />
        <circle cx="145" cy="83" r="9" fill="#FFFFFF" />
        <rect x="44" y="132" width="66" height="24" rx="12" fill="#24272B" />
        <rect x="54" y="141" width="46" height="6" rx="3" fill="#FFFFFF" />
        <rect x="174" y="42" width="62" height="22" rx="11" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
        <rect x="184" y="50" width="42" height="6" rx="3" fill="#24272B" />
      </svg>
    )
  },
  {
    id: "explore",
    heading: "Explore Before You Decide",
    copy: "View lodge pictures, prices, locations and important details before making a decision.",
    illustration: (
      <svg viewBox="0 0 280 200" className="w-full max-w-[260px] h-auto" aria-hidden="true">
        <rect x="34" y="22" width="212" height="156" rx="20" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
        <rect x="48" y="36" width="184" height="78" rx="12" fill="#24272B" />
        <path d="M140 52 L172 78 L162 78 L162 102 L118 102 L118 78 L108 78 Z" fill="#F45B2A" />
        <circle cx="140" cy="82" r="7" fill="#FFFFFF" />
        <rect x="48" y="126" width="110" height="10" rx="5" fill="#24272B" />
        <rect x="48" y="144" width="76" height="8" rx="4" fill="#94A3B8" />
        <rect x="172" y="126" width="60" height="26" rx="10" fill="#F45B2A" fillOpacity="0.14" />
        <rect x="182" y="136" width="40" height="6" rx="3" fill="#F45B2A" />
      </svg>
    )
  },
  {
    id: "connect",
    heading: "Connect With Landlords",
    copy: "Find accommodation and connect directly with the people offering it.",
    illustration: (
      <svg viewBox="0 0 280 200" className="w-full max-w-[260px] h-auto" aria-hidden="true">
        <rect x="28" y="34" width="136" height="64" rx="18" fill="#24272B" />
        <rect x="46" y="54" width="84" height="8" rx="4" fill="#FFFFFF" />
        <rect x="46" y="70" width="56" height="6" rx="3" fill="#94A3B8" />
        <rect x="116" y="106" width="136" height="64" rx="18" fill="#F45B2A" />
        <rect x="134" y="126" width="92" height="8" rx="4" fill="#FFFFFF" />
        <rect x="134" y="142" width="62" height="6" rx="3" fill="#FED7AA" />
        <circle cx="222" cy="58" r="18" fill="#ECFDF5" stroke="#10B981" strokeWidth="2" />
        <path d="M214 58 L220 64 L231 52" fill="none" stroke="#10B981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }
];

export const IntroSlides: React.FC<IntroSlidesProps> = ({ onGetStarted, onBrowsePublic }) => {
  const [step, setStep] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const isLast = step === SLIDES.length - 1;
  const current = SLIDES[step];

  const handleNext = () => {
    if (isLast) {
      onGetStarted();
    } else {
      setStep((prev) => Math.min(prev + 1, SLIDES.length - 1));
    }
  };

  const handlePrev = () => {
    setStep((prev) => Math.max(prev - 1, 0));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 45 && !isLast) setStep((prev) => prev + 1);
    else if (diff < -45 && step > 0) setStep((prev) => prev - 1);
    touchStartX.current = null;
  };

  return (
    <div
      className="min-h-screen bg-white flex flex-col justify-between p-5 sm:p-8 max-w-md mx-auto w-full select-none"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-brand-charcoal flex items-center justify-center p-1">
            <svg width="16" height="16" viewBox="0 0 512 512" aria-hidden="true">
              <path
                d="M256 96 L400 216 L360 216 L360 384 C360 397 349 408 336 408 L176 408 C163 408 152 397 152 384 L152 216 L112 216 Z"
                fill="#F45B2A"
              />
              <circle cx="256" cy="272" r="44" fill="#FFFFFF" />
            </svg>
          </div>
          <span className="font-extrabold text-sm text-brand-charcoal tracking-tight">
            LodgeHere<span className="text-brand-orange">.</span>
          </span>
        </div>

        <button
          type="button"
          onClick={onBrowsePublic}
          className="text-xs font-semibold text-gray-500 hover:text-brand-charcoal px-2 py-1 rounded-lg transition-colors"
        >
          Skip
        </button>
      </div>

      {/* Card Slide Content */}
      <div key={current.id} className="my-auto py-8 flex flex-col items-center text-center space-y-6 animate-fade-in">
        <div className="w-full flex items-center justify-center py-2">
          {current.illustration}
        </div>

        <div className="space-y-2.5 max-w-xs">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal tracking-tight leading-tight">
            {current.heading}
          </h1>
          <p className="text-sm text-gray-600 leading-relaxed">
            {current.copy}
          </p>
        </div>
      </div>

      {/* Bottom Progress & Controls */}
      <div className="space-y-5 pb-2">
        {/* Progress Dots */}
        <div className="flex items-center justify-center gap-2" role="tablist" aria-label="Onboarding slides">
          {SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(idx)}
              aria-label={`Slide ${idx + 1} of ${SLIDES.length}`}
              aria-selected={step === idx}
              className={`h-2 rounded-full transition-all duration-300 ${
                step === idx ? "w-7 bg-brand-orange" : "w-2 bg-gray-200 hover:bg-gray-300"
              }`}
            />
          ))}
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center gap-3">
          {step > 0 && (
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous slide"
              className="p-3.5 rounded-2xl border border-gray-200 text-brand-charcoal hover:bg-gray-50 transition-colors"
            >
              <ArrowLeft size={18} />
            </button>
          )}

          <button
            type="button"
            onClick={handleNext}
            className="flex-1 py-3.5 px-6 rounded-2xl bg-brand-charcoal hover:bg-brand-orange text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 shadow-sm"
          >
            <span>{isLast ? "Get Started" : "Next"}</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
