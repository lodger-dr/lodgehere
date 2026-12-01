import React, { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      question: "Which campuses are currently supported?",
      answer:
        "LodgeHere currently covers ABSU, UNN, MOUAU, FUTO, and IMSU, centering the map around each campus gate with 5-mile and 10-mile radius filters."
    },
    {
      question: "Do students pay any agent or inspection fee?",
      answer:
        "No. Searching lodges, checking exact campus distances, and contacting landlords on WhatsApp or phone are 100% free for students."
    },
    {
      question: "How do I contact a landlord?",
      answer:
        "Open any lodge on the map and tap Phone Call or WhatsApp to message the property owner directly."
    },
    {
      question: "How do landlords list vacant rooms?",
      answer:
        "Sign up as a Landlord, pin your lodge location on the map, add room pricing and amenities, and submit for quick verification."
    }
  ];

  return (
    <section id="faqs" className="py-12 sm:py-16 bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <span className="text-[11px] font-bold uppercase tracking-widest text-brand-orange">
            FAQs
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal tracking-tight mt-1">
            Common questions
          </h2>
        </div>

        <div className="space-y-2.5">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={faq.question}
                className="rounded-2xl border border-gray-200/80 overflow-hidden bg-white"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full py-4 px-4 sm:px-5 flex items-center justify-between text-left gap-4 hover:bg-gray-50/70 transition-colors"
                >
                  <span className="text-xs sm:text-sm font-bold text-brand-charcoal">
                    {faq.question}
                  </span>
                  <span className="text-gray-400 shrink-0">
                    {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </span>
                </button>

                {isOpen && (
                  <div className="px-4 sm:px-5 pb-4 pt-1 text-xs sm:text-sm text-gray-600 leading-relaxed border-t border-gray-100">
                    {faq.answer}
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
