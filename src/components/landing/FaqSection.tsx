import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { trackEvent } from "../../lib/analytics";

const FAQS = [
  {
    question: "What is LodgeHere?",
    answer:
      "LodgeHere is a student accommodation discovery platform that helps students find lodges around their university and connect directly with landlords."
  },
  {
    question: "How do I find accommodation?",
    answer:
      "Click Go to App, select your school, and browse available lodges by room type, price range, or distance from campus."
  },
  {
    question: "Can I explore lodges around my school?",
    answer:
      "Yes. You select your school during setup or from the campus selector, and LodgeHere centers discovery around that school's location."
  },
  {
    question: "How do I contact a landlord?",
    answer:
      "Open any lodge listing and use the Phone or WhatsApp contact option. You will be asked to sign in if you have not already."
  },
  {
    question: "How can I list my property?",
    answer:
      "Select List Your Property, create a landlord account, and complete identity verification (KYC). Once approved, submit your lodge details and photos for property verification before going live."
  },
  {
    question: "Is LodgeHere free to use?",
    answer:
      "Browsing and discovering student lodges on LodgeHere is free for students, with no hidden platform fees."
  }
];

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faqs" className="py-14 sm:py-20 bg-gray-50/70 border-b border-gray-200">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-brand-charcoal tracking-tight">
            Frequently asked questions
          </h2>
          <p className="text-sm sm:text-base text-gray-600">
            Clear answers about using LodgeHere as a student or landlord.
          </p>
        </div>

        <div className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white overflow-hidden">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            const buttonId = `faq-button-${idx}`;
            const panelId = `faq-panel-${idx}`;
            return (
              <div key={item.question}>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => {
                    const nextOpen = !isOpen;
                    setOpenIndex(nextOpen ? idx : null);
                    if (nextOpen) {
                      void trackEvent("faq_expanded", { question: item.question, index: idx });
                    }
                  }}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-gray-50 transition-colors duration-150"
                >
                  <span className="text-sm sm:text-base font-bold text-brand-charcoal">
                    {item.question}
                  </span>
                  <ChevronDown
                    size={18}
                    aria-hidden="true"
                    className={`text-gray-500 shrink-0 transition-transform duration-150 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div id={panelId} role="region" aria-labelledby={buttonId} className="px-5 pb-4 text-sm text-gray-700 leading-relaxed">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};