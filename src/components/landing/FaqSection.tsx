import React, { useState } from "react";
import { ChevronDown, ChevronUp, HelpCircle } from "lucide-react";

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      question: "What is LodgeHere?",
      answer:
        "LodgeHere is a mobile-first student accommodation discovery platform designed specifically for Nigerian university communities. It connects students looking for lodges with verified property owners who have vacant accommodations around campus."
    },
    {
      question: "How do I find accommodation around my school?",
      answer:
        "Start by selecting your university (ABSU, UNN, or MOU). The system centers the discovery map around your campus. You can filter by room type (self-contain, single room, or shared flat), set your rent budget, and review listed amenities."
    },
    {
      question: "Can I explore lodges around my school on an interactive map?",
      answer:
        "Yes! LodgeHere is map-first. You can view property markers around your campus, toggle between 5-mile (walking distance) and 10-mile radius views, and tap markers to see real photos and rental prices."
    },
    {
      question: "How do I contact a landlord?",
      answer:
        "Every listing detail page includes direct contact buttons for Phone Call and WhatsApp. Tapping either option connects you straight to the property owner without having to pay inspection fees to intermediary agents."
    },
    {
      question: "How can property owners list their accommodation?",
      answer:
        "Landlords can create an account through the landlord portal, fill out a 5-minute structured property form with room specs, photos, and location coordinates, and submit for quick administrative review before going live to students."
    },
    {
      question: "Is LodgeHere free to use for students?",
      answer:
        "Yes! Browsing listings, checking campus map locations, comparing lodges, and contacting landlords is 100% free for students. LodgeHere does not charge students any booking or inspection commissions."
    }
  ];

  return (
    <section id="faqs" className="py-20 bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center space-y-3 mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-orange bg-brand-orange-light px-3 py-1 rounded-full">
            Answers & Clarifications
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-brand-charcoal tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-gray-500">
            Everything you need to know about discovering and listing student lodges on LodgeHere.
          </p>
        </div>

        {/* Accordion List */}
        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-gray-200/90 overflow-hidden transition-all duration-200 bg-white shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full py-4 px-5 sm:px-6 flex items-center justify-between text-left gap-4 hover:bg-gray-50/50 transition-colors"
                >
                  <span className="text-sm font-bold text-brand-charcoal">
                    {faq.question}
                  </span>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border transition-all ${
                    isOpen
                      ? "bg-brand-orange border-brand-orange text-white"
                      : "bg-gray-100 border-gray-200 text-gray-500"
                  }`}>
                    {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-5 pt-1 text-xs sm:text-sm text-gray-600 leading-relaxed border-t border-gray-100 bg-gray-50/40">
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
