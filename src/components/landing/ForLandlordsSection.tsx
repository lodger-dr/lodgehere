import React from "react";
import { Building2, ShieldCheck, Users, PhoneCall, TrendingUp, CheckCircle, ArrowRight } from "lucide-react";
import { Button } from "../common/Button";

interface ForLandlordsSectionProps {
  onListProperty: () => void;
}

export const ForLandlordsSection: React.FC<ForLandlordsSectionProps> = ({ onListProperty }) => {
  const landlordBenefits = [
    {
      title: "Direct Student Inquiries",
      description: "Students connect with you straight via Phone Call or WhatsApp. No third-party agents inflating prices or creating friction.",
      icon: PhoneCall
    },
    {
      title: "100% Targeted Student Traffic",
      description: "Reach students admitted to ABSU, UNN, and MOU actively searching for accommodation around their campuses.",
      icon: Users
    },
    {
      title: "Verified Landlord Trust Badge",
      description: "Properties verified by LodgeHere receive a verified badge, giving students and guardians the confidence to reach out.",
      icon: ShieldCheck
    },
    {
      title: "Instant Availability Control",
      description: "Update lodge status to unavailable in one tap once rooms are occupied, preventing unwanted calls during semesters.",
      icon: TrendingUp
    }
  ];

  return (
    <section id="for-landlords" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="bg-gradient-to-br from-brand-charcoal via-brand-charcoal to-brand-charcoal-light rounded-3xl p-8 sm:p-12 lg:p-16 text-white shadow-2xl relative overflow-hidden">
          
          {/* Subtle Orange Glow Backdrop */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-brand-orange/15 blur-3xl rounded-full pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
            
            {/* Left Column: Heading & Value Proposition */}
            <div className="lg:col-span-6 space-y-6">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-orange bg-brand-orange/20 px-3 py-1 rounded-full border border-brand-orange/30">
                For Property Owners & Landlords
              </span>

              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-tight">
                Make your property easier for students to find.
              </h2>

              <p className="text-sm text-gray-300 leading-relaxed">
                Put your accommodation in front of students actively searching for a place to stay around their school. Fill vacancies quickly without depending on roadside notices or paying middleman fees.
              </p>

              {/* 4 Feature Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {landlordBenefits.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={idx}
                      className="bg-white/5 border border-white/10 rounded-2xl p-4 hover:bg-white/10 transition-colors"
                    >
                      <div className="w-8 h-8 rounded-xl bg-brand-orange/20 text-brand-orange flex items-center justify-center mb-3">
                        <Icon size={16} />
                      </div>
                      <h4 className="text-xs font-bold text-white mb-1">{item.title}</h4>
                      <p className="text-[11px] text-gray-400 leading-relaxed">{item.description}</p>
                    </div>
                  );
                })}
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={onListProperty}
                  className="w-full sm:w-auto shadow-xl shadow-brand-orange/30 font-bold"
                  icon={<Building2 size={18} />}
                >
                  List Your Property
                </Button>
                <span className="text-xs text-gray-400">
                  New listings undergo quick administrative review.
                </span>
              </div>
            </div>

            {/* Right Column: Visual Landlord Dashboard Preview */}
            <div className="lg:col-span-6 relative">
              <div className="bg-white text-brand-charcoal rounded-3xl p-6 sm:p-7 shadow-2xl border border-gray-100 space-y-5">
                <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-brand-orange-light text-brand-orange flex items-center justify-center font-bold">
                      <Building2 size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-brand-charcoal">Landlord Management Suite</h4>
                      <p className="text-[11px] text-gray-400">Manage accommodation availability</p>
                    </div>
                  </div>
                  <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2.5 py-1 rounded-full border border-emerald-200">
                    Live Portal
                  </span>
                </div>

                {/* Simulated Stats Strip */}
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="bg-gray-50 p-3 rounded-2xl border border-gray-100">
                    <span className="text-xs text-gray-400 block font-medium">Active Lodges</span>
                    <span className="text-lg font-extrabold text-brand-charcoal">All Verified</span>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-2xl border border-gray-100">
                    <span className="text-xs text-gray-400 block font-medium">Commission</span>
                    <span className="text-lg font-extrabold text-brand-orange">0%</span>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-2xl border border-gray-100">
                    <span className="text-xs text-gray-400 block font-medium">Inquiries</span>
                    <span className="text-lg font-extrabold text-brand-charcoal">Direct</span>
                  </div>
                </div>

                {/* Submission Form Preview highlights */}
                <div className="bg-gray-50/80 rounded-2xl p-4 border border-gray-100 space-y-2.5 text-xs text-gray-600">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-gray-700">Structured Property Form</span>
                    <span className="text-brand-orange font-bold">5-Min Submission</span>
                  </div>
                  <div className="space-y-1.5 text-[11px] text-gray-500">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle size={13} className="text-emerald-500 shrink-0" />
                      <span>Pin exact lodge coordinates relative to campus gates</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle size={13} className="text-emerald-500 shrink-0" />
                      <span>Upload photos, rent terms, borehole water & meter specs</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle size={13} className="text-emerald-500 shrink-0" />
                      <span>Receive direct WhatsApp calls from enrolled students</span>
                    </div>
                  </div>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={onListProperty}
                  className="w-full justify-center font-bold text-xs"
                >
                  Start Listing Your Lodge
                </Button>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
