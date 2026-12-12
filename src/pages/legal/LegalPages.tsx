import React, { useState } from "react";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { trackEvent } from "../../lib/analytics";

export type LegalPageType = "privacy" | "terms" | "cookies" | "data-deletion";

interface LegalPageProps {
  page: LegalPageType;
  onNavigate: (to: string) => void;
  onBack: () => void;
}

export const LegalPage: React.FC<LegalPageProps> = ({ page, onNavigate, onBack }) => {
  const { user } = useAuth();
  const [deletionEmail, setDeletionEmail] = useState(user?.email || "");
  const [deletionReason, setDeletionReason] = useState("");
  const [deletionConfirmed, setDeletionConfirmed] = useState(false);
  const [deletionSubmitted, setDeletionSubmitted] = useState(false);

  const handleDeletionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deletionEmail.trim() || !deletionConfirmed) return;
    trackEvent("data_deletion_requested", {
      email: deletionEmail.trim().toLowerCase(),
      has_reason: Boolean(deletionReason.trim())
    });
    setDeletionSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-white text-brand-charcoal">
      <header className="border-b border-gray-200 bg-white sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-charcoal hover:text-brand-orange-text transition-colors"
          >
            <ArrowLeft size={16} />
            <span>Back to LodgeHere</span>
          </button>

          <nav aria-label="Legal sections" className="flex items-center gap-4 text-xs sm:text-sm font-medium">
            <button
              type="button"
              onClick={() => onNavigate("/privacy")}
              className={page === "privacy" ? "font-bold text-brand-orange-text" : "text-gray-600 hover:text-brand-charcoal"}
            >
              Privacy
            </button>
            <button
              type="button"
              onClick={() => onNavigate("/terms")}
              className={page === "terms" ? "font-bold text-brand-orange-text" : "text-gray-600 hover:text-brand-charcoal"}
            >
              Terms
            </button>
            <button
              type="button"
              onClick={() => onNavigate("/cookies")}
              className={page === "cookies" ? "font-bold text-brand-orange-text" : "text-gray-600 hover:text-brand-charcoal"}
            >
              Cookies
            </button>
            <button
              type="button"
              onClick={() => onNavigate("/data-deletion")}
              className={page === "data-deletion" ? "font-bold text-brand-orange-text" : "text-gray-600 hover:text-brand-charcoal"}
            >
              Data Deletion
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-6">
        {page === "privacy" && (
          <article className="space-y-5">
            <h1 className="text-3xl font-extrabold tracking-tight">Privacy Policy</h1>
            <p className="text-sm text-gray-600">Effective date: 1 December 2026</p>
            <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
              LodgeHere collects only the minimum information required to operate student accommodation discovery and connect students with landlords.
            </p>
            <section className="space-y-2">
              <h2 className="text-lg font-bold">1. Information we collect</h2>
              <ul className="list-disc pl-5 text-sm text-gray-700 space-y-1.5">
                <li><strong>Students:</strong> Name, email address, selected university campus, and optional notification preference. We do not request device GPS location during student onboarding.</li>
                <li><strong>Landlords:</strong> Name, email address, phone/WhatsApp contact number for student enquiries, and submitted property details.</li>
              </ul>
            </section>
            <section className="space-y-2">
              <h2 className="text-lg font-bold">2. How we use your data</h2>
              <p className="text-sm text-gray-700 leading-relaxed">
                Your data is used to authenticate your session, anchor map discovery to your selected campus, save lodges, and log enquiries you initiate. We do not sell personal data to third parties.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-lg font-bold">3. Your rights & deletion</h2>
              <p className="text-sm text-gray-700 leading-relaxed">
                You may update your profile or request permanent deletion of your account and personal records at any time via our{" "}
                <button
                  type="button"
                  onClick={() => onNavigate("/data-deletion")}
                  className="font-semibold text-brand-orange-text underline underline-offset-2"
                >
                  Data Deletion Request
                </button>{" "}
                page.
              </p>
            </section>
          </article>
        )}

        {page === "terms" && (
          <article className="space-y-5">
            <h1 className="text-3xl font-extrabold tracking-tight">Terms of Service</h1>
            <p className="text-sm text-gray-600">Effective date: 1 December 2026</p>
            <section className="space-y-2">
              <h2 className="text-lg font-bold">1. Platform role</h2>
              <p className="text-sm text-gray-700 leading-relaxed">
                LodgeHere is an accommodation discovery directory connecting students and landlords. LodgeHere does not own, manage, or inspect properties in person and does not charge hidden platform fees to students browsing listings.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-lg font-bold">2. Landlord responsibilities</h2>
              <p className="text-sm text-gray-700 leading-relaxed">
                Landlords must provide accurate pricing, photos, and availability status. Listings remain pending until reviewed by a platform administrator and may be removed if reported as inaccurate or misleading.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-lg font-bold">3. Student safety</h2>
              <p className="text-sm text-gray-700 leading-relaxed">
                Students should inspect properties in person and verify tenancy agreements before making any payment to a landlord.
              </p>
            </section>
          </article>
        )}

        {page === "cookies" && (
          <article className="space-y-5">
            <h1 className="text-3xl font-extrabold tracking-tight">Cookie Policy</h1>
            <p className="text-sm text-gray-600">Effective date: 1 December 2026</p>
            <section className="space-y-2">
              <h2 className="text-lg font-bold">1. Essential storage</h2>
              <p className="text-sm text-gray-700 leading-relaxed">
                We use essential browser storage to keep you signed in, remember your selected campus, and store your cookie preference. These cannot be disabled without breaking sign-in.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-lg font-bold">2. Optional analytics</h2>
              <p className="text-sm text-gray-700 leading-relaxed">
                If you select “Accept All” in the cookie banner, LodgeHere loads privacy-friendly page performance analytics. Choosing “Essential Only” disables optional analytics.
              </p>
            </section>
          </article>
        )}

        {page === "data-deletion" && (
          <article className="space-y-5">
            <h1 className="text-3xl font-extrabold tracking-tight">Data Deletion Request</h1>
            <p className="text-sm text-gray-700 leading-relaxed">
              Submit this form to request permanent deletion of your LodgeHere account, saved lodges, and enquiry records.
            </p>

            {deletionSubmitted ? (
              <div className="p-5 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-900 space-y-2">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <CheckCircle2 size={18} className="text-emerald-700" />
                  <span>Deletion request recorded</span>
                </div>
                <p className="text-xs sm:text-sm">
                  We have logged your deletion request for <strong>{deletionEmail}</strong>. For urgent requests, contact{" "}
                  <a
                    href="mailto:support@lodgehere.com.ng"
                    className="font-semibold underline underline-offset-2 hover:text-emerald-950"
                  >
                    support@lodgehere.com.ng
                  </a>.
                </p>
              </div>
            ) : (
              <form onSubmit={handleDeletionSubmit} className="space-y-4 p-5 rounded-xl border border-gray-200 bg-gray-50">
                <div>
                  <label htmlFor="delete-email" className="block text-xs font-bold text-brand-charcoal mb-1.5">
                    Account Email Address
                  </label>
                  <input
                    id="delete-email"
                    type="email"
                    required
                    value={deletionEmail}
                    onChange={(e) => setDeletionEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-brand-orange"
                  />
                </div>

                <div>
                  <label htmlFor="delete-reason" className="block text-xs font-bold text-brand-charcoal mb-1.5">
                    Reason (Optional)
                  </label>
                  <textarea
                    id="delete-reason"
                    rows={3}
                    value={deletionReason}
                    onChange={(e) => setDeletionReason(e.target.value)}
                    placeholder="Optional feedback"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-brand-orange"
                  />
                </div>

                <label className="flex items-start gap-2.5 text-xs text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={deletionConfirmed}
                    onChange={(e) => setDeletionConfirmed(e.target.checked)}
                    className="mt-0.5 rounded border-gray-300 text-brand-orange focus:ring-brand-orange"
                  />
                  <span>
                    I confirm that I want my account and associated personal data deleted from LodgeHere.
                  </span>
                </label>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-brand-charcoal hover:bg-brand-charcoal-light text-white text-sm font-bold transition-colors duration-150"
                >
                  Submit Deletion Request
                </button>
              </form>
            )}
          </article>
        )}
      </main>
    </div>
  );
};