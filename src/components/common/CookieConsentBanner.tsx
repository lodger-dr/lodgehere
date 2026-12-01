import React, { useState, useEffect } from "react";
import { X } from "lucide-react";

export type CookiePreference = "all" | "essential" | null;

const STORAGE_KEY = "lh_cookie_consent";

export const getStoredCookiePreference = (): CookiePreference => {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    if (val === "all" || val === "essential") return val;
  } catch {
    // ignore storage errors
  }
  return null;
};

interface CookieConsentBannerProps {
  forceOpen?: boolean;
  onCloseForce?: () => void;
  onOpenCookiePolicy: () => void;
  onPreferenceChange?: (pref: "all" | "essential") => void;
}

export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({
  forceOpen = false,
  onCloseForce,
  onOpenCookiePolicy,
  onPreferenceChange
}) => {
  const [visible, setVisible] = useState<boolean>(false);

  useEffect(() => {
    if (forceOpen) {
      setVisible(true);
      return;
    }
    const existing = getStoredCookiePreference();
    if (!existing) {
      setVisible(true);
    }
  }, [forceOpen]);

  if (!visible) return null;

  const saveChoice = (choice: "all" | "essential") => {
    try {
      localStorage.setItem(STORAGE_KEY, choice);
    } catch {
      // ignore
    }
    setVisible(false);
    onCloseForce?.();
    onPreferenceChange?.(choice);
  };

  return (
    <aside
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed bottom-4 inset-x-4 sm:left-6 sm:right-auto sm:max-w-md z-50 bg-white border border-gray-200 rounded-xl shadow-xl p-4 sm:p-5 text-brand-charcoal animate-fade-in"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5">
          <h2 className="text-sm font-bold text-brand-charcoal">Cookie Preferences</h2>
          <p className="text-xs text-gray-600 leading-relaxed">
            LodgeHere uses essential storage for sign-in sessions and campus preferences, plus optional analytics to improve the service.{" "}
            <button
              type="button"
              onClick={onOpenCookiePolicy}
              className="font-semibold text-brand-orange-text underline underline-offset-2 hover:text-brand-charcoal transition-colors"
            >
              Read Cookie Policy
            </button>
          </p>
        </div>
        {forceOpen && (
          <button
            type="button"
            onClick={() => {
              setVisible(false);
              onCloseForce?.();
            }}
            aria-label="Close cookie preferences"
            className="p-1 rounded-lg text-gray-500 hover:text-brand-charcoal hover:bg-gray-100 transition-colors"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => saveChoice("essential")}
          className="py-2 px-3 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-brand-charcoal text-xs font-bold transition-colors duration-150"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => saveChoice("all")}
          className="py-2 px-3 rounded-lg bg-brand-charcoal hover:bg-brand-charcoal-light text-white text-xs font-bold transition-colors duration-150"
        >
          Accept All
        </button>
      </div>
    </aside>
  );
};