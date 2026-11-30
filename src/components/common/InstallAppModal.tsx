import React, { useState, useEffect } from "react";
import { Download, X, Smartphone, Share2, PlusSquare, Sparkles } from "lucide-react";
import { Button } from "./Button";

export const InstallAppModal: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // 1. Check if already installed / running in standalone mode
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as any).standalone === true;

    if (isStandalone) {
      setIsInstalled(true);
      return;
    }

    // 2. Detect iOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIosDevice);

    // 3. Listen for Chromium/Android beforeinstallprompt
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Show prompt after brief delay if not dismissed previously
      const hasDismissed = sessionStorage.getItem("lh_install_dismissed");
      if (!hasDismissed) {
        setTimeout(() => setIsOpen(true), 1500);
      }
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    // If iOS and not standalone, show prompt after delay
    if (isIosDevice && !sessionStorage.getItem("lh_install_dismissed")) {
      setTimeout(() => setIsOpen(true), 2000);
    }

    // Fallback for browsers: show install banner if not dismissed
    const timer = setTimeout(() => {
      if (!sessionStorage.getItem("lh_install_dismissed")) {
        setIsOpen(true);
      }
    }, 2500);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      clearTimeout(timer);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
      setIsOpen(false);
    } else if (isIOS) {
      // iOS users need to use the Safari Share Menu
      // Keep modal open to show steps
    } else {
      // Browser instructions
      alert("To install on this device: tap the menu button (â‹® or share) in your browser address bar and select \"Install App\" or \"Add to Home screen\".");
      setIsOpen(false);
    }
  };

  const handleDismiss = () => {
    setIsOpen(false);
    sessionStorage.setItem("lh_install_dismissed", "true");
  };

  if (!isOpen || isInstalled) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-4 bg-brand-charcoal/60 backdrop-blur-sm animate-fade-in">
      <div
        className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl border border-gray-100 space-y-4 relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle orange accent glow at top */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-brand-orange via-orange-400 to-brand-orange" />

        {/* Close Button */}
        <button
          onClick={handleDismiss}
          className="absolute top-4 right-4 p-1 rounded-full text-gray-400 hover:text-brand-charcoal hover:bg-gray-100 transition-colors"
          aria-label="Close"
        >
          <X size={18} />
        </button>

        {/* Header with App Icon */}
        <div className="flex items-center gap-3 pt-1">
          <div className="w-12 h-12 rounded-2xl bg-brand-charcoal flex items-center justify-center shadow-md p-1 border border-gray-800 shrink-0">
            <svg width="28" height="28" viewBox="0 0 512 512">
              <path
                d="M256 96 L400 216 L360 216 L360 384 C360 397 349 408 336 408 L176 408 C163 408 152 397 152 384 L152 216 L112 216 Z"
                fill="#F45B2A"
              />
              <circle cx="256" cy="272" r="44" fill="#FFFFFF" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="font-bold text-base text-brand-charcoal leading-tight">
                Install App on Your Phone
              </h3>
              <span className="bg-brand-orange-light text-brand-orange text-[10px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                <Sparkles size={10} /> Fast
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Get direct 1-tap home screen access
            </p>
          </div>
        </div>

        {/* Benefits list */}
        <div className="p-3 bg-gray-50 rounded-2xl space-y-2 text-xs text-gray-600">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-brand-orange/15 text-brand-orange flex items-center justify-center shrink-0">
              <Smartphone size={10} />
            </div>
            <span>Full-screen campus map without browser URL bars</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-emerald-500/15 text-emerald-600 flex items-center justify-center shrink-0">
              <Download size={10} />
            </div>
            <span>Saves battery and loads lodges instantly</span>
          </div>
        </div>

        {/* iOS Step Guide if on Apple device */}
        {isIOS && (
          <div className="p-3 bg-amber-50 border border-amber-200/80 rounded-2xl text-xs text-amber-900 space-y-1.5">
            <span className="font-bold block text-[11px]">To install on iPhone or iPad:</span>
            <div className="flex items-center gap-2 text-[11px]">
              <span className="font-semibold">1.</span>
              <span>Tap the <Share2 size={13} className="inline text-blue-600 mx-0.5" /> <strong>Share</strong> button in Safari</span>
            </div>
            <div className="flex items-center gap-2 text-[11px]">
              <span className="font-semibold">2.</span>
              <span>Scroll down and tap <PlusSquare size={13} className="inline text-gray-800 mx-0.5" /> <strong>Add to Home Screen</strong></span>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDismiss}
            className="flex-1 text-xs text-gray-500 hover:text-brand-charcoal"
          >
            Maybe Later
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleInstallClick}
            className="flex-1 text-xs font-bold shadow-md shadow-brand-orange/25"
            icon={<Download size={14} />}
          >
            {isIOS ? "Got It" : "Install App"}
          </Button>
        </div>
      </div>
    </div>
  );
};
