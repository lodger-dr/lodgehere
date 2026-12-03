import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Upload,
  FileText,
  Lock
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLandlordKyc } from '../../hooks/useLandlordKyc';
import { IdentityDocumentType, LandlordAccountType } from '../../types/models';
import { Wordmark } from '../../components/common/Wordmark';
import { Button } from '../../components/common/Button';

interface LandlordKycPageProps {
  onBackToDashboard: () => void;
}

const ID_TYPE_LABELS: { value: IdentityDocumentType; label: string; hint: string }[] = [
  { value: 'nin', label: 'National ID (NIN)', hint: '11-digit National Identification Number' },
  { value: 'international_passport', label: 'International Passport', hint: 'Nigerian e-Passport number' },
  { value: 'drivers_licence', label: "Driver's Licence", hint: 'FRSC Driver Licence number' },
  { value: 'voters_card', label: "Voter's Card (PVC)", hint: 'INEC Voter Identification Number' }
];

export const LandlordKycPage: React.FC<LandlordKycPageProps> = ({ onBackToDashboard }) => {
  const { user } = useAuth();
  const { kycStatus, latestSubmission, isSubmitting, error, submitKyc } = useLandlordKyc();

  const [fullName, setFullName] = useState(
    user?.landlordProfile?.full_name || user?.full_name || ''
  );
  const [phoneNumber, setPhoneNumber] = useState(
    user?.landlordProfile?.phone_number || user?.landlordProfile?.phone || user?.phone || ''
  );
  const [accountType, setAccountType] = useState<LandlordAccountType>(
    user?.landlordProfile?.account_type || 'individual'
  );
  const [businessName, setBusinessName] = useState(
    user?.landlordProfile?.business_name || ''
  );
  const [idType, setIdType] = useState<IdentityDocumentType>(
    latestSubmission?.identity_document_type || 'nin'
  );
  const [idNumber, setIdNumber] = useState('');
  const [identityFile, setIdentityFile] = useState<File | null>(null);
  const [businessAuthFile, setBusinessAuthFile] = useState<File | null>(null);
  const [residentialAddress, setResidentialAddress] = useState(
    latestSubmission?.residential_address || ''
  );
  const [stateName, setStateName] = useState(latestSubmission?.state || '');
  const [lga, setLga] = useState(latestSubmission?.lga || '');

  const [formError, setFormError] = useState<string | null>(null);
  const [justSubmitted, setJustSubmitted] = useState(false);

  useEffect(() => {
    if (latestSubmission) {
      setIdType(latestSubmission.identity_document_type);
      setResidentialAddress(latestSubmission.residential_address || '');
      setStateName(latestSubmission.state || '');
      setLga(latestSubmission.lga || '');
    }
  }, [latestSubmission]);

  const isPending = kycStatus === 'pending_review' || justSubmitted;
  const isApproved = kycStatus === 'approved';
  const isRejected = kycStatus === 'rejected' || kycStatus === 'resubmission_required';
  const needsBusinessDocs = accountType === 'property_manager' || accountType === 'agent';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (isPending) {
      setFormError('Your verification is already under review.');
      return;
    }

    if (!fullName.trim() || !phoneNumber.trim()) {
      setFormError('Please provide your legal full name and phone number.');
      return;
    }
    if (!idNumber.trim() && !identityFile) {
      setFormError('Please enter your identification number or upload a clear scan of your ID.');
      return;
    }
    if (!residentialAddress.trim() || !stateName.trim() || !lga.trim()) {
      setFormError('Please complete your residential address, state, and Local Government Area.');
      return;
    }
    if (needsBusinessDocs && !businessName.trim()) {
      setFormError('Please enter your business or agency name.');
      return;
    }
    if (needsBusinessDocs && !businessAuthFile) {
      setFormError('Please upload your business registration or management authorisation document.');
      return;
    }

    try {
      await submitKyc({
        fullName,
        phoneNumber,
        accountType,
        businessName,
        identityDocumentType: idType,
        identityNumber: idNumber,
        identityFile,
        businessAuthFile,
        residentialAddress,
        state: stateName,
        lga
      });
      setJustSubmitted(true);
    } catch (err: any) {
      setFormError(err?.message || 'Unable to submit KYC verification.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-200/80">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-brand-charcoal"
          >
            <ArrowLeft size={16} />
            <span>Back to Dashboard</span>
          </button>
          <Wordmark size="sm" />
        </div>
      </header>

      <main className="flex-1 max-w-2xl mx-auto w-full p-4 sm:p-6 pb-16 space-y-5">
        <div className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6 shadow-sm">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#F45B2A]/10 text-[#F45B2A] flex items-center justify-center shrink-0">
              <ShieldCheck size={22} />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-brand-charcoal tracking-tight">
                Let&apos;s verify your identity.
              </h1>
              <p className="text-xs sm:text-sm text-gray-600 mt-1 leading-relaxed">
                To protect students and maintain trust on LodgeHere, we verify landlords before
                allowing property listings.
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 text-[11px] text-gray-500 bg-gray-50 border border-gray-200/80 rounded-xl px-3 py-2">
            <Lock size={13} className="text-emerald-600 shrink-0" />
            <span>
              Your identity documents are stored in a private, restricted bucket and only accessed
              by authorized LodgeHere reviewers.
            </span>
          </div>
        </div>

        {isApproved && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center space-y-3">
            <CheckCircle2 size={36} className="text-emerald-600 mx-auto" />
            <h2 className="text-lg font-bold text-emerald-950">Your account is verified!</h2>
            <p className="text-sm text-emerald-800">
              Your identity has been verified. You can now add and manage property listings on
              LodgeHere.
            </p>
            <Button variant="primary" size="sm" onClick={onBackToDashboard}>
              Go to Landlord Dashboard
            </Button>
          </div>
        )}

        {isPending && !isApproved && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center space-y-3">
            <Clock size={36} className="text-amber-600 mx-auto" />
            <h2 className="text-lg font-bold text-amber-950">
              {justSubmitted
                ? 'Verification submitted successfully.'
                : 'Your verification is under review.'}
            </h2>
            <p className="text-sm text-amber-900 max-w-md mx-auto">
              Your information is being reviewed. We&apos;ll notify you once your verification is
              complete. You can continue using permitted dashboard features in the meantime.
            </p>
            <Button variant="secondary" size="sm" onClick={onBackToDashboard}>
              Return to Dashboard
            </Button>
          </div>
        )}

        {!isApproved && !isPending && (
          <form onSubmit={handleSubmit} className="space-y-5">
            {isRejected && (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-3">
                <AlertTriangle size={18} className="text-red-600 shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm text-red-900">
                  <p className="font-bold">Your verification could not be approved.</p>
                  {(user?.landlordProfile?.kyc_rejection_reason || latestSubmission?.rejection_reason) && (
                    <p className="mt-1">
                      <strong>Reason:</strong>{' '}
                      {user?.landlordProfile?.kyc_rejection_reason ||
                        latestSubmission?.rejection_reason}
                    </p>
                  )}
                  <p className="mt-1 text-red-700">
                    Please correct the details below and resubmit your application.
                  </p>
                </div>
              </div>
            )}

            {(formError || error) && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                {formError || error}
              </div>
            )}

            {/* Personal Information */}
            <section className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4 shadow-sm">
              <h2 className="text-sm font-bold text-brand-charcoal">1. Personal Information</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Legal Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="As shown on your government ID"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F45B2A]/30 focus:border-[#F45B2A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="e.g. 08012345678"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F45B2A]/30 focus:border-[#F45B2A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    disabled
                    value={user?.email || ''}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-500 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    Account Type *
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'individual', label: 'Individual Landlord' },
                        { id: 'property_manager', label: 'Property Manager' },
                        { id: 'agent', label: 'Authorised Agent' }
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAccountType(opt.id)}
                        className={`px-3 py-2.5 rounded-xl border text-xs font-semibold transition-all ${
                          accountType === opt.id
                            ? 'border-[#F45B2A] bg-[#F45B2A]/10 text-[#F45B2A]'
                            : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {needsBusinessDocs && (
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Business / Agency Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Registered business or property management firm"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F45B2A]/30 focus:border-[#F45B2A]"
                    />
                  </div>
                )}
              </div>
            </section>

            {/* Identity Verification */}
            <section className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4 shadow-sm">
              <h2 className="text-sm font-bold text-brand-charcoal">2. Identity Verification</h2>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Government-Issued ID Type *
                </label>
                <select
                  value={idType}
                  onChange={(e) => setIdType(e.target.value as IdentityDocumentType)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#F45B2A]/30 focus:border-[#F45B2A]"
                >
                  {ID_TYPE_LABELS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-gray-500 mt-1">
                  {ID_TYPE_LABELS.find((i) => i.value === idType)?.hint}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Identification Number (for secure provider verification)
                </label>
                <input
                  type="text"
                  value={idNumber}
                  onChange={(e) => setIdNumber(e.target.value)}
                  placeholder="Enter ID number"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F45B2A]/30 focus:border-[#F45B2A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Upload ID Photograph or Scan (JPG, PNG, or PDF)
                </label>
                <label className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-dashed border-gray-300 bg-gray-50/70 hover:bg-gray-50 cursor-pointer">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {identityFile ? (
                      <FileText size={18} className="text-[#F45B2A] shrink-0" />
                    ) : (
                      <Upload size={18} className="text-gray-400 shrink-0" />
                    )}
                    <span className="text-xs text-gray-700 truncate">
                      {identityFile ? identityFile.name : 'Choose a clear photo or scan of your ID'}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-[#F45B2A] shrink-0">Browse</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,application/pdf"
                    className="hidden"
                    onChange={(e) => setIdentityFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>

              {needsBusinessDocs && (
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    Business Registration / Landlord Authorisation Document *
                  </label>
                  <label className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-dashed border-gray-300 bg-gray-50/70 hover:bg-gray-50 cursor-pointer">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {businessAuthFile ? (
                        <FileText size={18} className="text-[#F45B2A] shrink-0" />
                      ) : (
                        <Upload size={18} className="text-gray-400 shrink-0" />
                      )}
                      <span className="text-xs text-gray-700 truncate">
                        {businessAuthFile
                          ? businessAuthFile.name
                          : 'Upload CAC certificate or signed management authorisation'}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-[#F45B2A] shrink-0">Browse</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,application/pdf"
                      className="hidden"
                      onChange={(e) => setBusinessAuthFile(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>
              )}
            </section>

            {/* Additional Information */}
            <section className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4 shadow-sm">
              <h2 className="text-sm font-bold text-brand-charcoal">3. Residential Address</h2>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Residential Address *
                </label>
                <input
                  type="text"
                  required
                  value={residentialAddress}
                  onChange={(e) => setResidentialAddress(e.target.value)}
                  placeholder="Street address"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F45B2A]/30 focus:border-[#F45B2A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">State *</label>
                  <input
                    type="text"
                    required
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    placeholder="e.g. Enugu"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F45B2A]/30 focus:border-[#F45B2A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Local Government Area (LGA) *
                  </label>
                  <input
                    type="text"
                    required
                    value={lga}
                    onChange={(e) => setLga(e.target.value)}
                    placeholder="e.g. Nsukka"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F45B2A]/30 focus:border-[#F45B2A]"
                  />
                </div>
              </div>
            </section>

            <div className="flex items-center justify-end gap-3">
              <Button type="button" variant="secondary" onClick={onBackToDashboard}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={isSubmitting}
                className="!bg-[#F45B2A] hover:!bg-[#d94a1c]"
              >
                {isSubmitting ? 'Submitting...' : 'Submit for Verification'}
              </Button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
};
