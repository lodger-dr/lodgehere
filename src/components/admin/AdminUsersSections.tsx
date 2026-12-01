import React, { useState, useMemo } from 'react';
import { AdminLandlordRecord, AdminUserRecord, Listing } from '../../types/models';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { EmptyState } from '../common/EmptyState';
import { AdminConfirmModal } from './AdminConfirmModal';
import { getSignedPrivateFileUrl } from '../../lib/adminApi';
import { formatPrice } from '../../lib/mapUtils';
import {
  Search,
  GraduationCap,
  Users,
  Eye,
  Ban,
  CheckCircle2,
  Building2,
  ShieldCheck,
  FileText
} from 'lucide-react';

interface StudentsSectionProps {
  students: AdminUserRecord[];
  onSetUserStatus: (userId: string, status: 'active' | 'suspended', reason?: string) => Promise<void>;
}

export const AdminStudentsSection: React.FC<StudentsSectionProps> = ({
  students,
  onSetUserStatus
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [page, setPage] = useState(1);
  const [selectedStudent, setSelectedStudent] = useState<AdminUserRecord | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<AdminUserRecord | null>(null);
  const pageSize = 12;

  const filtered = useMemo(() => {
    return students.filter((s) => {
      if (statusFilter !== 'all' && s.account_status !== statusFilter) return false;
      if (dateFrom && s.created_at.slice(0, 10) < dateFrom) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          (s.full_name || '').toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          (s.phone || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [students, statusFilter, dateFrom, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-4">
      <div className="bg-white p-3.5 rounded-xl border border-gray-200 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search students by name, email or phone..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange/30"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as any);
            setPage(1);
          }}
          className="px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-lg"
          aria-label="Filter by student account status"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => {
            setDateFrom(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-lg"
          aria-label="Filter registered after date"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<GraduationCap size={26} />}
          title="No students found"
          description="Try adjusting your search or status filter."
        />
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-4 py-3 font-semibold">Student</th>
                  <th className="px-4 py-3 font-semibold">Phone</th>
                  <th className="px-4 py-3 font-semibold">Registered</th>
                  <th className="px-4 py-3 font-semibold">Activity</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paginated.map((s) => (
                  <tr key={s.id} className="hover:bg-gray-50/70">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-brand-charcoal">{s.full_name || 'Unnamed Student'}</div>
                      <div className="text-[11px] text-gray-500">{s.email}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{s.phone || '—'}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {new Date(s.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {s.saved_count || 0} saved · {s.enquiries_count || 0} enquiries
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={s.account_status === 'active' ? 'available' : 'unavailable'} size="sm">
                        {s.account_status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                      <Button variant="ghost" size="sm" onClick={() => setSelectedStudent(s)} leftIcon={<Eye size={13} />}>
                        View
                      </Button>
                      <Button
                        variant={s.account_status === 'active' ? 'danger' : 'primary'}
                        size="sm"
                        onClick={() => setConfirmTarget(s)}
                        leftIcon={s.account_status === 'active' ? <Ban size={13} /> : <CheckCircle2 size={13} />}
                      >
                        {s.account_status === 'active' ? 'Suspend' : 'Reactivate'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="px-4 py-2.5 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
              <span>Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filtered.length)} of {filtered.length}</span>
              <div className="flex gap-1.5">
                <Button variant="ghost" size="sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>Prev</Button>
                <Button variant="ghost" size="sm" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Student Profile Modal */}
      <Modal
        isOpen={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title="Student Profile"
        maxWidth="md"
      >
        {selectedStudent && (
          <div className="space-y-3 text-xs">
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
              <div className="text-sm font-bold text-brand-charcoal">{selectedStudent.full_name || 'Unnamed Student'}</div>
              <div className="text-gray-600">{selectedStudent.email}</div>
              <div className="text-gray-600">Phone: {selectedStudent.phone || 'Not provided'}</div>
              <div className="text-gray-600">Registered: {new Date(selectedStudent.created_at).toLocaleString()}</div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 bg-white border border-gray-200 rounded-xl">
                <div className="text-gray-500">Saved Properties</div>
                <div className="text-lg font-bold text-brand-charcoal">{selectedStudent.saved_count || 0}</div>
              </div>
              <div className="p-3 bg-white border border-gray-200 rounded-xl">
                <div className="text-gray-500">Enquiries Made</div>
                <div className="text-lg font-bold text-brand-charcoal">{selectedStudent.enquiries_count || 0}</div>
              </div>
            </div>
            {selectedStudent.account_status === 'suspended' && selectedStudent.suspended_reason && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700">
                <strong>Suspension Reason:</strong> {selectedStudent.suspended_reason}
              </div>
            )}
          </div>
        )}
      </Modal>

      <AdminConfirmModal
        isOpen={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        title={confirmTarget?.account_status === 'active' ? 'Suspend Student Account' : 'Reactivate Student Account'}
        description={
          confirmTarget?.account_status === 'active'
            ? `Suspending ${confirmTarget?.full_name || confirmTarget?.email} will block their access to LodgeHere.`
            : `Reactivating ${confirmTarget?.full_name || confirmTarget?.email} will restore their account access.`
        }
        confirmLabel={confirmTarget?.account_status === 'active' ? 'Suspend Account' : 'Reactivate Account'}
        variant={confirmTarget?.account_status === 'active' ? 'danger' : 'primary'}
        requireReason={confirmTarget?.account_status === 'active'}
        onConfirm={async (reason) => {
          if (!confirmTarget) return;
          await onSetUserStatus(
            confirmTarget.id,
            confirmTarget.account_status === 'active' ? 'suspended' : 'active',
            reason
          );
        }}
      />
    </div>
  );
};

interface LandlordsSectionProps {
  landlords: AdminLandlordRecord[];
  listings: Listing[];
  onSetUserStatus: (userId: string, status: 'active' | 'suspended', reason?: string) => Promise<void>;
  onVerifyLandlord: (landlordProfileId: string, status: 'verified' | 'unverified' | 'suspended', notes?: string) => Promise<void>;
  onInspectListing: (listing: Listing) => void;
}

export const AdminLandlordsSection: React.FC<LandlordsSectionProps> = ({
  landlords,
  listings,
  onSetUserStatus,
  onVerifyLandlord,
  onInspectListing
}) => {
  const [search, setSearch] = useState('');
  const [verificationFilter, setVerificationFilter] = useState<'all' | 'verified' | 'unverified' | 'suspended'>('all');
  const [selectedLandlord, setSelectedLandlord] = useState<AdminLandlordRecord | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<AdminLandlordRecord | null>(null);
  const [signedDocUrl, setSignedDocUrl] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return landlords.filter((l) => {
      if (verificationFilter !== 'all' && l.verification_status !== verificationFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          l.display_name.toLowerCase().includes(q) ||
          l.phone.toLowerCase().includes(q) ||
          (l.user?.email || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [landlords, verificationFilter, search]);

  const openLandlordDetail = async (landlord: AdminLandlordRecord) => {
    setSelectedLandlord(landlord);
    setSignedDocUrl(null);
    if (landlord.verification_doc_path) {
      const url = await getSignedPrivateFileUrl('landlord-verification-docs', landlord.verification_doc_path);
      setSignedDocUrl(url);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white p-3.5 rounded-xl border border-gray-200 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search landlords by name, email or phone..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange/30"
          />
        </div>
        <select
          value={verificationFilter}
          onChange={(e) => setVerificationFilter(e.target.value as any)}
          className="px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-lg"
          aria-label="Filter landlords by verification status"
        >
          <option value="all">All Verification States</option>
          <option value="verified">Verified</option>
          <option value="unverified">Unverified</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users size={26} />}
          title="No landlords found"
          description="No landlord accounts match your current filters."
        />
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-4 py-3 font-semibold">Landlord</th>
                  <th className="px-4 py-3 font-semibold">Contact</th>
                  <th className="px-4 py-3 font-semibold">Properties</th>
                  <th className="px-4 py-3 font-semibold">Verification</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((l) => {
                  const ownedCount = listings.filter((p) => p.landlord_id === l.id).length;
                  const isSuspended = l.user?.account_status === 'suspended' || l.verification_status === 'suspended';
                  return (
                    <tr key={l.id} className="hover:bg-gray-50/70">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-brand-charcoal">{l.display_name}</div>
                        <div className="text-[11px] text-gray-500">{l.user?.email || 'No email'}</div>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{l.phone || '—'}</td>
                      <td className="px-4 py-3 text-gray-700 font-medium">{ownedCount} listing(s)</td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            l.verification_status === 'verified'
                              ? 'available'
                              : l.verification_status === 'suspended'
                              ? 'unavailable'
                              : 'pending'
                          }
                          size="sm"
                        >
                          {l.verification_status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                        <Button variant="ghost" size="sm" onClick={() => openLandlordDetail(l)} leftIcon={<Eye size={13} />}>
                          Manage
                        </Button>
                        <Button
                          variant={isSuspended ? 'primary' : 'danger'}
                          size="sm"
                          onClick={() => setConfirmTarget(l)}
                        >
                          {isSuspended ? 'Reactivate' : 'Suspend'}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Landlord Detail Modal */}
      <Modal
        isOpen={Boolean(selectedLandlord)}
        onClose={() => setSelectedLandlord(null)}
        title={selectedLandlord ? `Landlord: ${selectedLandlord.display_name}` : 'Landlord'}
        maxWidth="xl"
      >
        {selectedLandlord && (
          <div className="space-y-4 text-xs max-h-[75vh] overflow-y-auto pr-1">
            <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="text-sm font-bold text-brand-charcoal">{selectedLandlord.display_name}</div>
                <div className="text-gray-600">Email: {selectedLandlord.user?.email || '—'}</div>
                <div className="text-gray-600">Phone: {selectedLandlord.phone} {selectedLandlord.whatsapp_number ? `· WhatsApp: ${selectedLandlord.whatsapp_number}` : ''}</div>
                <div className="text-gray-500">Joined: {new Date(selectedLandlord.created_at).toLocaleDateString()}</div>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedLandlord.verification_status !== 'verified' ? (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => onVerifyLandlord(selectedLandlord.id, 'verified', 'Verified by admin')}
                    leftIcon={<ShieldCheck size={14} />}
                  >
                    Mark Verified
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onVerifyLandlord(selectedLandlord.id, 'unverified', 'Verification revoked')}
                  >
                    Revoke Verification
                  </Button>
                )}
              </div>
            </div>

            {signedDocUrl && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2 text-blue-900 font-medium">
                  <FileText size={15} />
                  <span>Private Verification Document (5-min signed URL)</span>
                </div>
                <a
                  href={signedDocUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
                >
                  Open Document
                </a>
              </div>
            )}

            <div className="space-y-2">
              <div className="font-bold text-brand-charcoal flex items-center gap-1.5">
                <Building2 size={14} className="text-brand-orange" />
                <span>Managed Properties</span>
              </div>
              {listings.filter((p) => p.landlord_id === selectedLandlord.id).length === 0 ? (
                <p className="text-gray-500 py-2">This landlord has not submitted any properties yet.</p>
              ) : (
                <div className="space-y-2">
                  {listings
                    .filter((p) => p.landlord_id === selectedLandlord.id)
                    .map((prop) => (
                      <div
                        key={prop.id}
                        className="p-3 bg-white border border-gray-200 rounded-xl flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-brand-charcoal truncate">{prop.title}</div>
                          <div className="text-[11px] text-gray-500 truncate">
                            {formatPrice(prop.price_amount)} · {prop.address}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Badge
                            variant={
                              prop.status === 'published'
                                ? 'available'
                                : prop.status === 'pending_review'
                                ? 'pending'
                                : 'unavailable'
                            }
                            size="sm"
                          >
                            {prop.status.replace('_', ' ')}
                          </Badge>
                          <Button variant="ghost" size="sm" onClick={() => onInspectListing(prop)}>
                            Review
                          </Button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <AdminConfirmModal
        isOpen={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        title={confirmTarget?.user?.account_status === 'suspended' ? 'Reactivate Landlord' : 'Suspend Landlord Account'}
        description={
          confirmTarget?.user?.account_status === 'suspended'
            ? `Reactivate ${confirmTarget?.display_name}? Their properties retain their individual statuses.`
            : `Suspending ${confirmTarget?.display_name} will block their account and suspend their published listings without transferring ownership.`
        }
        confirmLabel={confirmTarget?.user?.account_status === 'suspended' ? 'Reactivate Landlord' : 'Suspend Landlord'}
        variant={confirmTarget?.user?.account_status === 'suspended' ? 'primary' : 'danger'}
        requireReason={confirmTarget?.user?.account_status !== 'suspended'}
        onConfirm={async (reason) => {
          if (!confirmTarget) return;
          const nextStatus = confirmTarget.user?.account_status === 'suspended' ? 'active' : 'suspended';
          await onSetUserStatus(confirmTarget.user_id, nextStatus, reason);
        }}
      />
    </div>
  );
};
