import React, { useEffect, useState } from "react";

interface SplashScreenProps {
  /** Whether app initialization/session check has finished */
  isReady: boolean;
  /** Called once the slide-out animation completes */
  onComplete: () => void;
  /** Minimum time (ms) the splash remains visible so entrance + hold complete */
  minDisplayMs?: number;
}

const WORDMARK_LETTERS = [
  { char: "L", colorClass: "text-brand-orange" },
  { char: "o", colorClass: "text-brand-orange" },
  { char: "d", colorClass: "text-brand-orange" },
  { char: "g", colorClass: "text-brand-orange" },
  { char: "e", colorClass: "text-brand-orange" },
  { char: "H", colorClass: "text-brand-charcoal" },
  { char: "e", colorClass: "text-brand-charcoal" },
  { char: "r", colorClass: "text-brand-charcoal" },
  { char: "e", colorClass: "text-brand-charcoal" }
] as const;

export const SplashScreen: React.FC<SplashScreenProps> = ({
  isReady,
  onComplete,
  minDisplayMs = 1350
}) => {
  const [minElapsed, setMinElapsed] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

  // Stage 2 + 3: Ensure sequential entrance and brief hold finish before exiting
  useEffect(() => {
    const minDelay = prefersReducedMotion ? 350 : minDisplayMs;
    const minTimer = window.setTimeout(() => setMinElapsed(true), minDelay);
    return () => window.clearTimeout(minTimer);
  }, [minDisplayMs, prefersReducedMotion]);

  // Stage 4: Trigger sequential exit once hold completes and app is ready
  useEffect(() => {
    if (!minElapsed || !isReady || isExiting) return;
    setIsExiting(true);
  }, [minElapsed, isReady, isExiting]);

  // Stage 5: Reveal application immediately after exit animation finishes
  useEffect(() => {
    if (!isExiting) return;
    const exitDuration = prefersReducedMotion ? 220 : 760;
    const doneTimer = window.setTimeout(onComplete, exitDuration);
    return () => window.clearTimeout(doneTimer);
  }, [isExiting, onComplete, prefersReducedMotion]);

  return (
    <div
      className={`fixed inset-0 z-[100] w-full h-[100dvh] bg-white flex items-center justify-center p-6 select-none overflow-hidden ${
        isExiting ? "splash-backdrop-out pointer-events-none" : ""
      }`}
      role="status"
      aria-live="polite"
      aria-label="LodgeHere"
    >
      <h1
        className="inline-flex items-baseline font-display font-extrabold tracking-tight leading-none text-4xl sm:text-5xl md:text-6xl"
        aria-label="LodgeHere"
      >
        {WORDMARK_LETTERS.map((item, idx) => {
          const delayMs = prefersReducedMotion
            ? 0
            : isExiting
            ? idx * 45
            : idx * 55;

          return (
            <span
              key={idx}
              aria-hidden="true"
              style={{ animationDelay: `${delayMs}ms` }}
              className={`inline-block will-change-transform ${item.colorClass} ${
                isExiting ? "splash-letter-out" : "splash-letter-in"
              }`}
            >
              {item.char}
            </span>
          );
        })}
      </h1>
    </div>
  );
};