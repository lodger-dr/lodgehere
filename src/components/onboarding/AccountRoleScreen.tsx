import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { Wordmark } from "../common/Wordmark";
import {
  Building2,
  GraduationCap,
  ArrowRight,
  AlertCircle,
  Loader2,
  LogOut
} from "lucide-react";

interface AccountRoleScreenProps {
  onRoleConfirmed: (role: "student" | "landlord") => void;
}

export const AccountRoleScreen: React.FC<AccountRoleScreenProps> = ({ onRoleConfirmed }) => {
  const { user, confirmInitialRole, logout } = useAuth();
  const [selected, setSelected] = useState<"student" | "landlord">("landlord");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleContinue = async () => {
    setError("");
    setSaving(true);
    try {
      await confirmInitialRole(selected);
      onRoleConfirmed(selected);
    } catch (err: any) {
      setError(err?.message || "Unable to save your account type. Please try again.");
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col justify-between p-5 sm:p-8 max-w-md mx-auto w-full font-sans">
      <div className="flex items-center justify-between pt-1">
        <Wordmark size="sm" />
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-brand-charcoal py-1"
        >
          <LogOut size={14} />
          <span>Sign out</span>
        </button>
      </div>

      <div className="my-auto py-6 space-y-6">
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-widest text-brand-orange">
            Choose Account Type
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal tracking-tight">
            How do you intend to use LodgeHere?
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
            {user?.email ? `Signed in as ${user.email}. ` : ""}
            Select your account type to continue. This determines your dashboard and tools.
          </p>
        </div>

        <div className="space-y-3" role="radiogroup" aria-label="Choose account type">
          <button
            type="button"
            role="radio"
            aria-checked={selected === "student"}
            onClick={() => setSelected("student")}
            className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-start gap-3.5 ${
              selected === "student"
                ? "border-brand-orange bg-orange-50/40"
                : "border-gray-200 hover:border-gray-300 bg-white"
            }`}
          >
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                selected === "student"
                  ? "bg-brand-orange text-white"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              <GraduationCap size={20} />
            </div>
            <div>
              <p className="text-sm font-bold text-brand-charcoal">Student</p>
              <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">
                Search verified lodges near your campus, save favourites, and contact landlords.
              </p>
            </div>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={selected === "landlord"}
            onClick={() => setSelected("landlord")}
            className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-start gap-3.5 ${
              selected === "landlord"
                ? "border-brand-orange bg-orange-50/40"
                : "border-gray-200 hover:border-gray-300 bg-white"
            }`}
          >
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                selected === "landlord"
                  ? "bg-brand-orange text-white"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              <Building2 size={20} />
            </div>
            <div>
              <p className="text-sm font-bold text-brand-charcoal">Landlord / Property Manager</p>
              <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">
                List your properties, manage room availability, and receive student enquiries.
              </p>
            </div>
          </button>
        </div>

        {error && (
          <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleContinue}
          disabled={saving}
          className="w-full py-3.5 px-4 rounded-lg bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
        >
          {saving ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <span>
                {selected === "landlord"
                  ? "Continue as Landlord / Property Manager"
                  : "Continue as Student"}
              </span>
              <ArrowRight size={16} />
            </>
          )}
        </button>
      </div>

      <p className="text-[11px] text-gray-400 text-center">
        Account roles are protected and cannot be switched later from the browser.
      </p>
    </div>
  );
};
