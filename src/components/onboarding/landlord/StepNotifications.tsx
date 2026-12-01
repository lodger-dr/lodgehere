import React, { useState } from "react";
import { NotificationStatus } from "../../../context/AuthContext";
import { Bell, ArrowRight, Loader2 } from "lucide-react";

interface StepNotificationsProps {
  onComplete: (status: NotificationStatus) => Promise<void>;
}

export const StepNotifications: React.FC<StepNotificationsProps> = ({ onComplete }) => {
  const [saving, setSaving] = useState(false);

  const handleAllow = async () => {
    setSaving(true);
    let status: NotificationStatus = "dismissed";

    if (typeof window !== "undefined" && "Notification" in window) {
      try {
        const perm = await window.Notification.requestPermission();
        if (perm === "granted") status = "granted";
        else if (perm === "denied") status = "denied";
        else status = "dismissed";
      } catch {
        status = "dismissed";
      }
    }

    await onComplete(status);
  };

  const handleNotNow = async () => {
    setSaving(true);
    await onComplete("dismissed");
  };

  return (
    <div className="space-y-6 py-2">
      <div className="w-12 h-12 rounded-xl bg-orange-50 border border-orange-200 text-brand-orange flex items-center justify-center">
        <Bell size={24} />
      </div>

      <div className="space-y-2">
        <h2 className="text-xl font-extrabold text-brand-charcoal tracking-tight">
          Stay updated on your properties
        </h2>
        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
          Turn on browser notifications to hear immediately when your property review is approved
          or when a student makes an enquiry.
        </p>
      </div>

      <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-600 space-y-1">
        <p className="font-semibold text-brand-charcoal">What you will receive:</p>
        <p>• Property review outcomes (approved, rejected, or corrections needed)</p>
        <p>• New student enquiries on your active listings</p>
      </div>

      <div className="space-y-2.5 pt-1">
        <button
          type="button"
          onClick={handleAllow}
          disabled={saving}
          className="w-full py-3.5 px-4 rounded-lg bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
        >
          {saving ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              <span>Opening dashboard...</span>
            </>
          ) : (
            <>
              <span>Allow Notifications</span>
              <ArrowRight size={16} />
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleNotNow}
          disabled={saving}
          className="w-full py-3 px-4 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold text-sm transition-colors disabled:opacity-60"
        >
          Not Now
        </button>
      </div>

      <p className="text-[11px] text-gray-400 text-center">
        You can change your notification preference anytime in Profile &amp; Settings.
      </p>
    </div>
  );
};
