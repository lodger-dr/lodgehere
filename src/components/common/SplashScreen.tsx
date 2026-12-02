import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

interface SplashScreenProps {
  /** Whether app initialization/session check has finished */
  isReady: boolean;
  /** Called once the slide-out animation completes */
  onComplete: () => void;
  /** Minimum time (ms) the splash remains visible so slide-in + hold can play */
  minDisplayMs?: number;
  /** Optional status text shown only if loading takes longer than the intro */
  statusMessage?: string;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  isReady,
  onComplete,
  minDisplayMs = 1350,
  statusMessage = "Restoring your session..."
}) => {
  const [minElapsed, setMinElapsed] = useState(false);
  const [showStatus, setShowStatus] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  // Ensure the slide-in + brief hold completes before allowing slide-out
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const minDelay = prefersReduced ? 350 : minDisplayMs;
    const minTimer = window.setTimeout(() => setMinElapsed(true), minDelay);
    const statusTimer = window.setTimeout(() => setShowStatus(true), 950);

    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(statusTimer);
    };
  }, [minDisplayMs]);

  // Trigger slide-out once both min duration elapsed and app is ready
  useEffect(() => {
    if (!minElapsed || !isReady || isExiting) return;
    setIsExiting(true);
  }, [minElapsed, isReady, isExiting]);

  // Notify parent once slide-out finishes
  useEffect(() => {
    if (!isExiting) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const exitDuration = prefersReduced ? 220 : 500;
    const doneTimer = window.setTimeout(onComplete, exitDuration);
    return () => window.clearTimeout(doneTimer);
  }, [isExiting, onComplete]);

  return (
    <div
      className={`fixed inset-0 z-[100] bg-white grainy-surface flex flex-col items-center justify-center p-6 select-none overflow-hidden ${
        isExiting ? "splash-backdrop-out pointer-events-none" : ""
      }`}
      role="status"
      aria-live="polite"
      aria-label="Loading LodgeHere"
    >
      <div className="relative flex flex-col items-center">
        {/* Kinetic Wordmark */}
        <h1 className="inline-flex items-baseline font-display font-extrabold tracking-tight leading-none text-4xl sm:text-5xl md:text-6xl">
          <span
            className={`inline-block text-brand-charcoal will-change-transform ${
              isExiting ? "splash-lodge-out" : "splash-lodge-in"
            }`}
          >
            Lodge
          </span>
          <span
            className={`inline-block text-brand-orange will-change-transform ${
              isExiting ? "splash-here-out" : "splash-here-in"
            }`}
          >
            Here
          </span>
        </h1>

        {/* Grounding accent bar */}
        <div
          aria-hidden="true"
          className={`mt-3 h-1 w-24 sm:w-28 rounded-sm bg-gradient-to-r from-brand-charcoal via-brand-orange to-brand-orange will-change-transform ${
            isExiting ? "splash-ground-out" : "splash-ground-in"
          }`}
        />
      </div>

      {/* Quiet status indicator only if auth/session is still loading after intro */}
      <div
        className={`mt-6 h-5 flex items-center gap-2 text-xs text-gray-500 transition-opacity duration-200 ${
          showStatus && !isReady && !isExiting ? "opacity-100" : "opacity-0"
        }`}
      >
        <Loader2 size={14} className="animate-spin text-brand-orange" />
        <span>{statusMessage}</span>
      </div>
    </div>
  );
};
