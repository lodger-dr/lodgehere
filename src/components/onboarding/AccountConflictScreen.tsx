import React from "react";
import { UserRole } from "../../types/models";
import { RoleConflict } from "../../context/AuthContext";
import { Wordmark } from "../common/Wordmark";
import { ShieldAlert, ArrowRight, LogOut } from "lucide-react";

interface AccountConflictScreenProps {
  email: string;
  conflict: RoleConflict;
  onContinueToDashboard: (role: UserRole) => void;
  onSignOut: () => void;
}

const ROLE_LABELS: Record<UserRole, string> = {
  student: "Student",
  landlord: "Landlord / Property Manager",
  admin: "Administrator"
};

export const AccountConflictScreen: React.FC<AccountConflictScreenProps> = ({
  email,
  conflict,
  onContinueToDashboard,
  onSignOut
}) => {
  const existingLabel = ROLE_LABELS[conflict.existingRole];
  const attemptedLabel = ROLE_LABELS[conflict.attemptedRole];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-between p-5 sm:p-8 font-sans">
      <div className="max-w-md w-full mx-auto pt-2">
        <Wordmark size="sm" />
      </div>

      <div className="max-w-md w-full mx-auto bg-white rounded-xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-5">
        <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
          <ShieldAlert size={24} />
        </div>

        <div className="space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-widest text-amber-700">
            Account Role Conflict
          </span>
          <h1 className="text-xl font-extrabold text-brand-charcoal tracking-tight">
            This account is registered as a {existingLabel}
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
            You signed in with <strong>{email}</strong> while attempting to open{" "}
            <strong>{attemptedLabel}</strong> access. For your security, an existing LodgeHere
            account cannot be silently switched to another role.
          </p>
        </div>

        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={() => onContinueToDashboard(conflict.existingRole)}
            className="w-full py-3 px-4 rounded-lg bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <span>Continue to {existingLabel} Dashboard</span>
            <ArrowRight size={16} />
          </button>

          <button
            type="button"
            onClick={onSignOut}
            className="w-full py-3 px-4 rounded-lg border border-gray-200 hover:bg-gray-50 text-brand-charcoal font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <LogOut size={15} />
            <span>Sign out and use a different account</span>
          </button>
        </div>
      </div>

      <div className="max-w-md w-full mx-auto text-center text-[11px] text-gray-400">
        Need a separate landlord account? Sign out and register with a different email or Google account.
      </div>
    </div>
  );
};
