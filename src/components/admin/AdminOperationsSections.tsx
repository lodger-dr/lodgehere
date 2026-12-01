import React, { useState, useMemo } from 'react';
import {
  AdminActivityLogRecord,
  AdminLandlordRecord,
  AdminUserRecord,
  Listing,
  ListingReport,
  ListingStatus,
  OwnershipVerificationStatus,
  School
} from '../../types/models';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { EmptyState } from '../common/EmptyState';
import { formatPrice } from '../../lib/mapUtils';
import { AdminSectionId } from './AdminSidebar';
import {
  GraduationCap,
  Users,
  Building2,
  Clock,
  CheckCircle2,
  XCircle,
  Ban,
  Flag,
  Search,
  MapPin,
  Eye,
  ArrowRight
} from 'lucide-react';

interface OverviewProps {
  users: AdminUserRecord[];
  landlords: AdminLandlordRecord[];
  listings: Listing[];
  reports: ListingReport[];
  logs: AdminActivityLogRecord[];
  onNavigateSection: (section: AdminSectionId) => void;
  onInspectListing: (listing: Listing) => void;
}

export const AdminOverviewSection: React.FC<OverviewProps> = ({
  users,
  landlords,
  listings,
  reports,
  logs,
  onNavigateSection,
  onInspectListing
}) => {
  const studentsCount = users.filter((u) => u.role === 'student').length;
  const landlordsCount = landlords.length;
  const totalProperties = listings.length;
  const pendingApprovals = listings.filter((l) => l.status === 'pending_review');
  const approvedCount = listings.filter((l) => l.status === 'published').length;
  const rejectedCount = listings.filter((l) => l.status === 'rejected').length;
  const suspendedAccounts = users.filter((u) => u.account_status === 'suspended').length;
  const openReports = reports.filter((r) => r.status === 'pending' || r.status === 'investigating');

  const kpis = [
    { label: 'Total Students', value: studentsCount, icon: <GraduationCap size={16} />, tone: 'text-brand-charcoal', target: 'students' as AdminSectionId },
    { label: 'Total Landlords', value: landlordsCount, icon: <Users size={16} />, tone: 'text-brand-charcoal', target: 'landlords' as AdminSectionId },
    { label: 'Total Properties', value: totalProperties, icon: <Building2 size={16} />, tone: 'text-brand-charcoal', target: 'properties' as AdminSectionId },
    { label: 'Pending Approvals', value: pendingApprovals.length, icon: <Clock size={16} />, tone: 'text-amber-600', target: 'pending' as AdminSectionId },
    { label: 'Approved Listings', value: approvedCount, icon: <CheckCircle2 size={16} />, tone: 'text-emerald-600', target: 'properties' as AdminSectionId },
    { label: 'Rejected Listings', value: rejectedCount, icon: <XCircle size={16} />, tone: 'text-red-600', target: 'rejected' as AdminSectionId },
    { label: 'Suspended Accounts', value: suspendedAccounts, icon: <Ban size={16} />, tone: 'text-slate-600', target: 'students' as AdminSectionId },
    { label: 'Open Reports', value: openReports.length, icon: <Flag size={16} />, tone: 'text-red-600', target: 'reports' as AdminSectionId }
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {kpis.map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            onClick={() => onNavigateSection(kpi.target)}
            className="text-left bg-white p-4 rounded-xl border border-gray-200 hover:border-brand-orange/50 transition-colors space-y-2"
          >
            <div className="flex items-center justify-between text-gray-500 text-xs font-medium">
              <span>{kpi.label}</span>
              <span className={kpi.tone}>{kpi.icon}</span>
            </div>
            <div className={`text-2xl font-bold tracking-tight ${kpi.tone}`}>{kpi.value}</div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Pending Queue */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-brand-charcoal">Properties Awaiting Review</h2>
            <button
              type="button"
              onClick={() => onNavigateSection('pending')}
              className="text-xs font-semibold text-brand-orange-text hover:underline flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight size={13} />
            </button>
          </div>
          {pendingApprovals.length === 0 ? (
            <p className="text-xs text-gray-500 py-4 text-center">No properties currently awaiting review.</p>
          ) : (
            <div className="space-y-2">
              {pendingApprovals.slice(0, 5).map((l) => (
                <div key={l.id} className="p-2.5 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-brand-charcoal truncate">{l.title}</div>
                    <div className="text-[11px] text-gray-500 truncate">
                      {formatPrice(l.price_amount)} · {l.landlord?.display_name || 'Landlord'}
                    </div>
                  </div>
                  <Button variant="primary" size="sm" onClick={() => onInspectListing(l)}>
                    Review
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Open Reports */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-brand-charcoal">Reports Requiring Attention</h2>
            <button
              type="button"
              onClick={() => onNavigateSection('reports')}
              className="text-xs font-semibold text-brand-orange-text hover:underline flex items-center gap-1"
            >
              <span>Manage reports</span>
              <ArrowRight size={13} />
            </button>
          </div>
          {openReports.length === 0 ? (
            <p className="text-xs text-gray-500 py-4 text-center">No open user reports.</p>
          ) : (
            <div className="space-y-2">
              {openReports.slice(0, 5).map((r) => (
                <div key={r.id} className="p-2.5 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-brand-charcoal truncate">{r.listing_title}</div>
                    <div className="text-[11px] text-gray-500 capitalize">{r.reason.replace(/_/g, ' ')}</div>
                  </div>
                  <Badge variant="pending" size="sm">{r.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Registrations & Admin Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
          <h2 className="text-sm font-bold text-brand-charcoal">Recent Registrations</h2>
          {users.length === 0 ? (
            <p className="text-xs text-gray-500 py-3">No user registrations recorded yet.</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {users.slice(0, 5).map((u) => (
                <div key={u.id} className="py-2 flex items-center justify-between text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-brand-charcoal truncate">{u.full_name || u.email}</div>
                    <div className="text-[11px] text-gray-500 truncate">{u.email}</div>
                  </div>
                  <Badge variant="neutral" size="sm">{u.role}</Badge>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-brand-charcoal">Recent Administrative Actions</h2>
            <button
              type="button"
              onClick={() => onNavigateSection('logs')}
              className="text-xs font-semibold text-brand-orange-text hover:underline"
            >
              Full log
            </button>
          </div>
          {logs.length === 0 ? (
            <p className="text-xs text-gray-500 py-3">No administrative actions recorded yet.</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {logs.slice(0, 5).map((log) => (
                <div key={log.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-brand-charcoal truncate">{log.action.replace(/_/g, ' ')}</div>
                    <div className="text-[11px] text-gray-500 truncate">
                      {log.admin_name} · {log.entity_type}
                    </div>
                  </div>
                  <span className="text-[10px] text-gray-400 shrink-0">
                    {new Date(log.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface PropertiesSectionProps {
  listings: Listing[];
  schools: School[];
  mode: 'all' | 'pending' | 'rejected';
  onInspectListing: (listing: Listing) => void;
}

export const AdminPropertiesSection: React.FC<PropertiesSectionProps> = ({
  listings,
  schools,
  mode,
  onInspectListing
}) => {
  const [statusFilter, setStatusFilter] = useState<ListingStatus | 'all'>(
    mode === 'pending' ? 'pending_review' : mode === 'rejected' ? 'rejected' : 'all'
  );
  const [verificationFilter, setVerificationFilter] = useState<OwnershipVerificationStatus | 'all'>('all');
  const [schoolFilter, setSchoolFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return listings.filter((l) => {
      if (mode === 'pending' && l.status !== 'pending_review') return false;
      if (mode === 'rejected' && l.status !== 'rejected' && l.status !== 'changes_requested') return false;
      if (mode === 'all' && statusFilter !== 'all' && l.status !== statusFilter) return false;
      if (verificationFilter !== 'all' && (l.ownership_verification_status || 'not_submitted') !== verificationFilter) return false;
      if (schoolFilter !== 'all' && !l.school_ids?.includes(schoolFilter)) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          l.title.toLowerCase().includes(q) ||
          l.address.toLowerCase().includes(q) ||
          (l.landlord?.display_name || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [listings, mode, statusFilter, verificationFilter, schoolFilter, search]);

  return (
    <div className="space-y-4">
      <div className="bg-white p-3.5 rounded-xl border border-gray-200 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search properties by title, address or landlord..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange/30"
          />
        </div>
        {mode === 'all' && (
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-lg"
            aria-label="Filter properties by status"
          >
            <option value="all">All Statuses</option>
            <option value="pending_review">Pending</option>
            <option value="published">Approved / Published</option>
            <option value="rejected">Rejected</option>
            <option value="changes_requested">Changes Requested</option>
            <option value="suspended">Suspended</option>
            <option value="paused">Paused</option>
          </select>
        )}
        <select
          value={verificationFilter}
          onChange={(e) => setVerificationFilter(e.target.value as any)}
          className="px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-lg"
          aria-label="Filter properties by ownership verification"
        >
          <option value="all">All Verification States</option>
          <option value="pending_verification">Pending Verification</option>
          <option value="not_submitted">Not Submitted</option>
          <option value="verified">Verified</option>
          <option value="changes_requested">Verification Changes Requested</option>
          <option value="rejected">Verification Rejected</option>
        </select>
        <select
          value={schoolFilter}
          onChange={(e) => setSchoolFilter(e.target.value)}
          className="px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-lg"
          aria-label="Filter properties by campus"
        >
          <option value="all">All Campuses</option>
          {schools.map((s) => (
            <option key={s.id} value={s.id}>
              {s.short_name}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Building2 size={26} />}
          title="No properties match"
          description="There are no property listings matching your current filter."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map((l) => (
            <div key={l.id} className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col justify-between gap-3">
              <div className="flex gap-3">
                {l.photos?.[0]?.storage_path ? (
                  <img
                    src={l.photos[0].storage_path}
                    alt={l.title}
                    className="w-20 h-20 rounded-lg object-cover border border-gray-200 shrink-0"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-400 shrink-0">
                    <Building2 size={20} />
                  </div>
                )}
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-brand-charcoal truncate">{l.title}</h3>
                    <Badge
                      variant={
                        l.status === 'published'
                          ? 'available'
                          : l.status === 'pending_review'
                          ? 'pending'
                          : 'unavailable'
                      }
                      size="sm"
                    >
                      {l.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div className="text-xs font-semibold text-brand-orange-text">
                    {formatPrice(l.price_amount)} / {l.price_period.replace('per_', '')}
                  </div>
                  <div className="text-[11px] text-gray-500 flex items-center gap-1 truncate">
                    <MapPin size={11} className="shrink-0" />
                    <span className="truncate">{l.address}</span>
                  </div>
                  <div className="text-[11px] text-gray-600">
                    Landlord: <strong>{l.landlord?.display_name || 'Unknown'}</strong>
                  </div>
                  <div className="flex items-center gap-1.5 pt-0.5">
                    <span className="text-[10px] text-gray-500 font-medium">Ownership:</span>
                    <Badge
                      variant={
                        l.ownership_verification_status === 'verified'
                          ? 'available'
                          : l.ownership_verification_status === 'pending_verification'
                          ? 'pending'
                          : l.ownership_verification_status === 'changes_requested'
                          ? 'brand'
                          : l.ownership_verification_status === 'rejected'
                          ? 'unavailable'
                          : 'neutral'
                      }
                      size="sm"
                    >
                      {(l.ownership_verification_status || 'not_submitted').replace(/_/g, ' ')}
                    </Badge>
                  </div>
                </div>
              </div>

              {(l.rejection_reason || l.review_feedback) && (
                <div className="p-2 bg-red-50 border border-red-200/80 rounded-lg text-[11px] text-red-700">
                  <strong>Note:</strong> {l.rejection_reason || l.review_feedback}
                </div>
              )}

              <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                <span className="text-[11px] text-gray-400">
                  Updated {new Date(l.updated_at).toLocaleDateString()}
                </span>
                <Button variant="primary" size="sm" onClick={() => onInspectListing(l)} leftIcon={<Eye size={13} />}>
                  {l.status === 'pending_review' ? 'Open Approval Checklist' : 'Inspect & Manage'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

interface ReportsSectionProps {
  reports: ListingReport[];
  listings: Listing[];
  onResolveReport: (
    reportId: string,
    status: 'investigating' | 'resolved' | 'dismissed',
    notes?: string,
    actionTaken?: string
  ) => Promise<void>;
  onInspectListing: (listing: Listing) => void;
}

export const AdminReportsSection: React.FC<ReportsSectionProps> = ({
  reports,
  listings,
  onResolveReport,
  onInspectListing
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'investigating' | 'resolved' | 'dismissed'>('all');
  const [activeReport, setActiveReport] = useState<ListingReport | null>(null);
  const [notes, setNotes] = useState('');
  const [actionTaken, setActionTaken] = useState('');
  const [busy, setBusy] = useState(false);

  const filtered = reports.filter((r) => statusFilter === 'all' || r.status === statusFilter);

  const handleUpdate = async (status: 'investigating' | 'resolved' | 'dismissed') => {
    if (!activeReport) return;
    setBusy(true);
    try {
      await onResolveReport(activeReport.id, status, notes.trim() || undefined, actionTaken.trim() || undefined);
      setActiveReport(null);
      setNotes('');
      setActionTaken('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white p-3.5 rounded-xl border border-gray-200 flex items-center gap-3">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as any)}
          className="px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-lg"
          aria-label="Filter reports by status"
        >
          <option value="all">All Reports ({reports.length})</option>
          <option value="pending">Pending</option>
          <option value="investigating">Under Investigation</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Flag size={26} />}
          title="No reports found"
          description="No user reports match the selected filter."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((r) => {
            const linkedListing = listings.find((l) => l.id === r.listing_id);
            return (
              <div key={r.id} className="bg-white rounded-xl border border-gray-200 p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-brand-charcoal">{r.listing_title}</div>
                    <div className="text-xs text-gray-500 capitalize">
                      Category: {r.reason.replace(/_/g, ' ')} · Reported {new Date(r.created_at).toLocaleString()}
                    </div>
                  </div>
                  <Badge
                    variant={r.status === 'resolved' ? 'available' : r.status === 'dismissed' ? 'unavailable' : 'pending'}
                    size="sm"
                  >
                    {r.status}
                  </Badge>
                </div>
                {r.details && <p className="text-xs text-gray-700 bg-gray-50 p-2.5 rounded-lg border border-gray-100">{r.details}</p>}
                {r.resolution_notes && (
                  <p className="text-xs text-emerald-800 bg-emerald-50 p-2.5 rounded-lg border border-emerald-200">
                    <strong>Resolution:</strong> {r.resolution_notes} {r.action_taken ? `(${r.action_taken})` : ''}
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  {linkedListing && (
                    <Button variant="ghost" size="sm" onClick={() => onInspectListing(linkedListing)}>
                      Inspect Property
                    </Button>
                  )}
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      setActiveReport(r);
                      setNotes(r.resolution_notes || '');
                      setActionTaken(r.action_taken || '');
                    }}
                  >
                    Investigate / Resolve
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(activeReport)}
        onClose={() => setActiveReport(null)}
        title="Investigate & Resolve Report"
        maxWidth="md"
      >
        {activeReport && (
          <div className="space-y-4 text-xs">
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
              <div className="font-bold text-brand-charcoal">{activeReport.listing_title}</div>
              <div className="text-gray-600 capitalize">Reason: {activeReport.reason.replace(/_/g, ' ')}</div>
              {activeReport.details && <div className="text-gray-700 pt-1">{activeReport.details}</div>}
            </div>
            <div>
              <label className="block font-semibold text-brand-charcoal mb-1">Action Taken</label>
              <input
                type="text"
                value={actionTaken}
                onChange={(e) => setActionTaken(e.target.value)}
                placeholder="e.g. Suspended listing, warned landlord, verified no issue"
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-brand-charcoal mb-1">Resolution Notes</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Document investigation findings..."
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg"
              />
            </div>
            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-gray-100">
              <Button variant="outline" size="sm" disabled={busy} onClick={() => handleUpdate('investigating')}>
                Mark Investigating
              </Button>
              <Button variant="ghost" size="sm" disabled={busy} onClick={() => handleUpdate('dismissed')}>
                Dismiss
              </Button>
              <Button variant="primary" size="sm" disabled={busy} onClick={() => handleUpdate('resolved')}>
                Resolve Report
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
