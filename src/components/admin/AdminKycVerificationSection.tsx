import React, { useState } from 'react';
import { LandlordKycSubmission } from '../../types/models';
import { getLandlordKycDocSignedUrl } from '../../lib/adminApi';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import {
  ShieldCheck,
  FileText,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ExternalLink,
  MapPin
} from 'lucide-react';

interface AdminKycVerificationSectionProps {
  submissions: LandlordKycSubmission[];
  onReviewKyc: (
    submissionId: string,
    decision: 'approved' | 'rejected' | 'resubmission_required',
    rejectionReason?: string,
    notes?: string
  ) => Promise<void>;
}

export const AdminKycVerificationSection: React.FC<AdminKycVerificationSectionProps> = ({
  submissions,
  onReviewKyc
}) => {
  const [filter, setFilter] = useState<'all' | 'pending_review' | 'approved' | 'rejected' | 'resubmission_required'>('pending_review');
  const [selected, setSelected] = useState<LandlordKycSubmission | null>(null);
  const [notes, setNotes] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = submissions.filter((s) => (filter === 'all' ? true : s.verification_status === filter));

  const openDocument = async (path?: string | null) => {
    if (!path) return;
    const url = await getLandlordKycDocSignedUrl(path);
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleDecision = async (decision: 'approved' | 'rejected' | 'resubmission_required') => {
    if (!selected) return;
    if ((decision === 'rejected' || decision === 'resubmission_required') && !reason.trim()) {
      setError('Please enter a reason or instruction for the landlord.');
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await onReviewKyc(selected.id, decision, reason.trim() || undefined, notes.trim() || undefined);
      setSelected(null);
      setReason('');
      setNotes('');
    } catch (err: any) {
      setError(err?.message || 'Failed to record KYC decision.');
    } finally {
      setBusy(false);
    }
  };

  const badgeFor = (status: LandlordKycSubmission['verification_status']) => {
    switch (status) {
      case 'approved':
        return <Badge variant="available" size="sm">Approved</Badge>;
      case 'pending_review':
        return <Badge variant="pending" size="sm">Pending Review</Badge>;
      case 'rejected':
        return <Badge variant="unavailable" size="sm">Rejected</Badge>;
      default:
        return <Badge variant="brand" size="sm">Resubmission Required</Badge>;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-xl overflow-x-auto">
          {(
            [
              { id: 'pending_review', label: 'Pending' },
              { id: 'resubmission_required', label: 'Resubmission' },
              { id: 'approved', label: 'Approved' },
              { id: 'rejected', label: 'Rejected' },
              { id: 'all', label: 'All' }
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filter === tab.id ? 'bg-white text-brand-charcoal shadow-sm' : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <span className="text-xs text-gray-500 font-medium">{filtered.length} application(s)</span>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-sm text-gray-500">
          No landlord KYC applications in this filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2.5">
            {filtered.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => {
                  setSelected(sub);
                  setNotes(sub.reviewer_notes || '');
                  setReason(sub.rejection_reason || '');
                  setError(null);
                }}
                className={`w-full text-left p-4 rounded-2xl border bg-white transition-all ${
                  selected?.id === sub.id
                    ? 'border-[#F45B2A] ring-2 ring-[#F45B2A]/20'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-brand-charcoal truncate">
                      {sub.landlord?.full_name || sub.landlord?.display_name || 'Landlord'}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {sub.landlord?.user?.email || sub.landlord?.phone} • {sub.landlord?.account_type || 'individual'}
                    </p>
                  </div>
                  {badgeFor(sub.verification_status)}
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] text-gray-500">
                  <span className="uppercase font-semibold">{sub.identity_document_type}</span>
                  <span>Ref: {sub.identity_verification_reference}</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={11} /> {sub.lga}, {sub.state}
                  </span>
                </div>
              </button>
            ))}
          </div>

          <div>
            {selected ? (
              <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4 sticky top-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-brand-charcoal flex items-center gap-2">
                      <ShieldCheck size={18} className="text-[#F45B2A]" />
                      <span>{selected.landlord?.full_name || selected.landlord?.display_name}</span>
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Submitted {new Date(selected.submitted_at).toLocaleString()}
                    </p>
                  </div>
                  {badgeFor(selected.verification_status)}
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs bg-gray-50 p-3.5 rounded-xl border border-gray-100">
                  <div>
                    <span className="text-gray-400 block">Account Type</span>
                    <span className="font-semibold capitalize">{selected.landlord?.account_type || 'individual'}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">ID Type</span>
                    <span className="font-semibold uppercase">{selected.identity_document_type}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-gray-400 block">Verification Reference</span>
                    <span className="font-mono font-semibold">{selected.identity_verification_reference}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-gray-400 block">Residential Address</span>
                    <span className="font-medium">
                      {selected.residential_address}, {selected.lga}, {selected.state}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {selected.identity_document_path && (
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={<FileText size={14} />}
                      onClick={() => openDocument(selected.identity_document_path)}
                    >
                      View ID Document <ExternalLink size={12} className="ml-1" />
                    </Button>
                  )}
                  {selected.business_auth_document_path && (
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={<FileText size={14} />}
                      onClick={() => openDocument(selected.business_auth_document_path)}
                    >
                      View Business/Auth Doc <ExternalLink size={12} className="ml-1" />
                    </Button>
                  )}
                </div>

                <div className="space-y-3 pt-2 border-t border-gray-100">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Internal Review Notes (Admin Only)
                    </label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Optional internal audit notes..."
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#F45B2A]/30"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Rejection / Resubmission Reason (Required if rejecting)
                    </label>
                    <textarea
                      rows={2}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Explain clearly what needs to be corrected..."
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#F45B2A]/30"
                    />
                  </div>

                  {error && (
                    <p className="text-xs text-red-600 font-medium">{error}</p>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={busy}
                      icon={<CheckCircle2 size={14} />}
                      onClick={() => handleDecision('approved')}
                      className="!bg-emerald-600 hover:!bg-emerald-700"
                    >
                      Approve KYC
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={busy}
                      icon={<RotateCcw size={14} />}
                      onClick={() => handleDecision('resubmission_required')}
                    >
                      Request Resubmission
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={busy}
                      icon={<XCircle size={14} />}
                      onClick={() => handleDecision('rejected')}
                      className="!text-red-600 hover:!bg-red-50"
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-xs text-gray-500">
                Select a KYC application on the left to review details and documents.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
