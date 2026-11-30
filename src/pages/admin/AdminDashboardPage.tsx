import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSchool } from '../../context/SchoolContext';
import { useListings } from '../../hooks/useListings';
import { Listing, School, ListingStatus } from '../../types/models';
import { SchoolManagerModal } from '../../components/admin/SchoolManagerModal';
import { RejectReasonModal } from '../../components/admin/RejectReasonModal';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import {
  ShieldAlert,
  GraduationCap,
  Building2,
  CheckCircle,
  PauseCircle,
  Plus,
  Search,
  MapPin,
  Clock,
  Archive,
  AlertTriangle,
  History,
  Check
} from 'lucide-react';
import { formatPrice } from '../../lib/mapUtils';

interface AuditLogEntry {
  id: string;
  action: string;
  entity: string;
  adminName: string;
  details?: string;
  timestamp: string;
}

export const AdminDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { schools, addSchool, updateSchool } = useSchool();
  const { allListings, updateListingStatus } = useListings();

  // Active admin tab: moderation | schools | reports | audit
  const [activeAdminTab, setActiveAdminTab] = useState<'moderation' | 'schools' | 'reports' | 'audit'>('moderation');

  // Moderation filters
  const [statusFilter, setStatusFilter] = useState<ListingStatus | 'all'>('pending_review');
  const [schoolFilter, setSchoolFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [isSchoolModalOpen, setIsSchoolModalOpen] = useState(false);
  const [editingSchool, setEditingSchool] = useState<School | null>(null);
  const [rejectingListing, setRejectingListing] = useState<Listing | null>(null);

  // Student reports state
  const [reports, setReports] = useState<any[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('lh_listing_reports') || '[]');
    } catch {
      return [];
    }
  });

  // Audit logs state
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('lh_moderation_logs') || '[]');
    } catch {
      return [];
    }
  });

  const recordAudit = (action: string, entity: string, details?: string) => {
    const entry: AuditLogEntry = {
      id: 'log-' + Math.random().toString(36).substr(2, 8),
      action,
      entity,
      adminName: user?.full_name || 'Admin',
      details,
      timestamp: new Date().toISOString()
    };
    const updated = [entry, ...auditLogs];
    setAuditLogs(updated);
    localStorage.setItem('lh_moderation_logs', JSON.stringify(updated.slice(0, 100)));
  };

  // KPIs
  const totalListings = allListings.length;
  const pendingApprovals = allListings.filter((l) => l.status === 'pending_review').length;
  const publishedListings = allListings.filter((l) => l.status === 'published').length;
  const reportedCount = reports.filter((r) => r.status === 'pending').length;

  // Filtered listings for moderation queue
  const filteredListings = allListings.filter((l) => {
    if (statusFilter !== 'all' && l.status !== statusFilter) return false;
    if (schoolFilter !== 'all' && !l.school_ids?.includes(schoolFilter)) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        l.title.toLowerCase().includes(q) ||
        l.address.toLowerCase().includes(q) ||
        (l.landlord?.display_name && l.landlord.display_name.toLowerCase().includes(q))
      );
    }
    return true;
  });

  // Actions
  const handleApprove = (listing: Listing) => {
    updateListingStatus(listing.id, 'published');
    recordAudit('Approved & Published', `Listing: "${listing.title}"`, `Set to Published status`);
  };

  const handleConfirmReject = (reason: string) => {
    if (rejectingListing) {
      updateListingStatus(rejectingListing.id, 'rejected', reason);
      recordAudit('Rejected Listing', `Listing: "${rejectingListing.title}"`, `Reason: ${reason}`);
      setRejectingListing(null);
    }
  };

  const handlePause = (listing: Listing) => {
    updateListingStatus(listing.id, 'paused');
    recordAudit('Paused Listing', `Listing: "${listing.title}"`);
  };

  const handleArchive = (listing: Listing) => {
    updateListingStatus(listing.id, 'archived');
    recordAudit('Archived Listing', `Listing: "${listing.title}"`);
  };

  const handleResolveReport = (reportId: string, actionText: string) => {
    const updated = reports.map((r) =>
      r.id === reportId ? { ...r, status: 'resolved' } : r
    );
    setReports(updated);
    localStorage.setItem('lh_listing_reports', JSON.stringify(updated));
    recordAudit('Resolved Report', `Report ${reportId}`, actionText);
  };

  return (
    <div className="flex-1 max-w-4xl mx-auto w-full p-4 pb-24 overflow-y-auto space-y-5">
      {/* 1. Header & KPI Cards */}
      <header className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-brand-charcoal tracking-tight">
              Operations & Moderation Console
            </h1>
            <Badge variant="charcoal" size="sm">ADMIN</Badge>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Review accommodation submissions, manage active university campuses, and monitor reports.
          </p>
        </div>

        {pendingApprovals > 0 && (
          <div className="px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-xl text-xs font-semibold text-amber-800 flex items-center gap-1.5 shrink-0 animate-pulse">
            <Clock size={14} className="text-amber-600" />
            <span>{pendingApprovals} Pending Review</span>
          </div>
        )}
      </header>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="p-3 bg-white border border-gray-100 rounded-2xl shadow-sm">
          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
            Pending Queue
          </span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-xl font-extrabold text-amber-600">{pendingApprovals}</span>
            <span className="text-xs text-gray-400 font-normal">awaiting review</span>
          </div>
        </div>

        <div className="p-3 bg-white border border-gray-100 rounded-2xl shadow-sm">
          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
            Published Active
          </span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-xl font-extrabold text-brand-charcoal">{publishedListings}</span>
            <span className="text-xs text-gray-400 font-normal">/ {totalListings} total</span>
          </div>
        </div>

        <div className="p-3 bg-white border border-gray-100 rounded-2xl shadow-sm">
          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
            Campuses
          </span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-xl font-extrabold text-brand-charcoal">{schools.length}</span>
            <span className="text-xs text-gray-400 font-normal">active anchors</span>
          </div>
        </div>

        <div className="p-3 bg-white border border-gray-100 rounded-2xl shadow-sm">
          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
            Flagged Reports
          </span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-xl font-extrabold text-red-600">{reportedCount}</span>
            <span className="text-xs text-gray-400 font-normal">in queue</span>
          </div>
        </div>
      </div>

      {/* 2. Admin Navigation Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-gray-100 rounded-xl overflow-x-auto">
        {(
          [
            { id: 'moderation', label: `Moderation Queue (${pendingApprovals})`, icon: Building2 },
            { id: 'schools', label: `University Campuses (${schools.length})`, icon: GraduationCap },
            { id: 'reports', label: `Trust & Reports (${reportedCount})`, icon: ShieldAlert },
            { id: 'audit', label: `Audit Trail (${auditLogs.length})`, icon: History }
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const isActive = activeAdminTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveAdminTab(tab.id)}
              className={`py-2 px-3.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                isActive
                  ? 'bg-white text-brand-charcoal shadow-sm'
                  : 'text-gray-500 hover:text-brand-charcoal'
              }`}
            >
              <Icon size={14} className={isActive ? 'text-brand-orange' : ''} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3. TAB CONTENT */}

      {/* TAB A: MODERATION QUEUE */}
      {activeAdminTab === 'moderation' && (
        <div className="space-y-3.5">
          {/* Filter & Search Bar */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
              <input
                type="text"
                placeholder="Search listing title, address, or landlord..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange"
              />
            </div>

            <div className="flex gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-3 py-2 text-xs bg-white border border-gray-200 rounded-xl focus:outline-none font-medium"
              >
                <option value="pending_review">Pending Review</option>
                <option value="published">Published</option>
                <option value="rejected">Rejected</option>
                <option value="paused">Paused</option>
                <option value="all">All Statuses</option>
              </select>

              <select
                value={schoolFilter}
                onChange={(e) => setSchoolFilter(e.target.value)}
                className="px-3 py-2 text-xs bg-white border border-gray-200 rounded-xl focus:outline-none font-medium"
              >
                <option value="all">All Schools</option>
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.short_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Listings List */}
          {filteredListings.length === 0 ? (
            <EmptyState
              icon={<CheckCircle size={26} className="text-emerald-500" />}
              title="Moderation Queue Clear"
              description="No accommodation listings match the selected filters."
            />
          ) : (
            <div className="space-y-3">
              {filteredListings.map((listing) => {
                const coverPhoto =
                  listing.photos && listing.photos.length > 0
                    ? listing.photos[0].storage_path
                    : 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80';

                return (
                  <div
                    key={listing.id}
                    className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <img
                          src={coverPhoto}
                          alt={listing.title}
                          className="w-16 h-16 rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <Badge
                              variant={
                                listing.status === 'published'
                                  ? 'available'
                                  : listing.status === 'pending_review'
                                  ? 'pending'
                                  : 'unavailable'
                              }
                              size="sm"
                            >
                              {listing.status.toUpperCase()}
                            </Badge>
                            <span className="text-xs font-semibold text-brand-orange">
                              {formatPrice(listing.price_amount, listing.price_period)}
                            </span>
                          </div>

                          <h3 className="font-bold text-sm text-brand-charcoal truncate">
                            {listing.title}
                          </h3>
                          <div className="flex items-center gap-1 text-xs text-gray-400 mt-0.5">
                            <MapPin size={12} className="shrink-0" />
                            <span className="truncate">{listing.address}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0 text-xs">
                        <span className="font-semibold text-brand-charcoal block">
                          {listing.landlord?.display_name || 'Landlord'}
                        </span>
                        <span className="text-gray-400 block">{listing.landlord?.phone}</span>
                        {listing.landlord?.whatsapp_number && (
                          <span className="text-[11px] text-emerald-600 block">
                            WA: {listing.landlord.whatsapp_number}
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-gray-600 leading-relaxed bg-gray-50 p-2.5 rounded-xl">
                      {listing.description}
                    </p>

                    {listing.rejection_reason && (
                      <div className="p-2 bg-red-50 text-red-700 rounded-xl text-xs flex items-center gap-1.5">
                        <AlertTriangle size={14} className="shrink-0" />
                        <span>Rejection Reason: {listing.rejection_reason}</span>
                      </div>
                    )}

                    {/* Moderation Controls */}
                    <div className="pt-2 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="text-[11px] text-gray-400">
                        Coords: {listing.latitude.toFixed(4)}, {listing.longitude.toFixed(4)}
                      </div>

                      <div className="flex items-center gap-1.5">
                        {listing.status !== 'published' && (
                          <Button
                            variant="primary"
                            size="sm"
                            icon={<Check size={14} />}
                            onClick={() => handleApprove(listing)}
                            className="bg-emerald-600 hover:bg-emerald-700"
                          >
                            Approve & Publish
                          </Button>
                        )}

                        {listing.status !== 'rejected' && (
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => setRejectingListing(listing)}
                          >
                            Reject
                          </Button>
                        )}

                        {listing.status === 'published' && (
                          <Button
                            variant="outline"
                            size="sm"
                            icon={<PauseCircle size={14} />}
                            onClick={() => handlePause(listing)}
                          >
                            Pause
                          </Button>
                        )}

                        <Button
                          variant="ghost"
                          size="sm"
                          icon={<Archive size={14} />}
                          onClick={() => handleArchive(listing)}
                          className="text-gray-400"
                        >
                          Archive
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB B: SCHOOL MANAGEMENT */}
      {activeAdminTab === 'schools' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Configured Campus Anchors
            </span>
            <Button
              variant="primary"
              size="sm"
              icon={<Plus size={15} />}
              onClick={() => {
                setEditingSchool(null);
                setIsSchoolModalOpen(true);
              }}
            >
              Add University Campus
            </Button>
          </div>

          <div className="space-y-2.5">
            {schools.map((school) => (
              <div
                key={school.id}
                className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-brand-charcoal text-white flex items-center justify-center font-bold text-xs shrink-0">
                    <GraduationCap size={20} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-brand-charcoal truncate">
                        {school.name} ({school.short_name})
                      </h4>
                      <Badge variant={school.is_active ? 'available' : 'unavailable'} size="sm">
                        {school.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {school.city_state} • Coords: [{school.campus_latitude.toFixed(4)}, {school.campus_longitude.toFixed(4)}]
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingSchool(school);
                      setIsSchoolModalOpen(true);
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      updateSchool({ ...school, is_active: !school.is_active });
                      recordAudit(
                        school.is_active ? 'Deactivated School' : 'Activated School',
                        school.short_name
                      );
                    }}
                    className={school.is_active ? 'text-gray-500' : 'text-emerald-600'}
                  >
                    {school.is_active ? 'Deactivate' : 'Activate'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB C: TRUST & REPORTS QUEUE */}
      {activeAdminTab === 'reports' && (
        <div className="space-y-3.5">
          <div className="p-3 bg-amber-50 border border-amber-200/80 rounded-2xl text-xs text-amber-900 leading-snug">
            Student reports highlight pricing discrepancies, unavailable lodges, or suspicious activity. Investigate and take immediate action.
          </div>

          {reports.length === 0 ? (
            <EmptyState
              icon={<ShieldAlert size={26} className="text-emerald-600" />}
              title="No Reports Filed"
              description="No student trust or safety reports have been submitted."
            />
          ) : (
            <div className="space-y-3">
              {reports.map((report) => (
                <div
                  key={report.id}
                  className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <Badge variant={report.status === 'pending' ? 'pending' : 'available'} size="sm">
                      {report.status.toUpperCase()}
                    </Badge>
                    <span className="text-[11px] text-gray-400">
                      {new Date(report.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-bold text-sm text-brand-charcoal">
                      Target: {report.listing_title || 'Listing ' + report.listing_id}
                    </h4>
                    <p className="text-xs font-semibold text-red-600 mt-0.5 capitalize">
                      Reason: {report.reason.replace(/_/g, ' ')}
                    </p>
                    {report.details && (
                      <p className="text-xs text-gray-600 mt-1 bg-gray-50 p-2 rounded-xl">
                        "{report.details}"
                      </p>
                    )}
                  </div>

                  {report.status === 'pending' && (
                    <div className="pt-2 border-t border-gray-100 flex items-center justify-end gap-2 text-xs">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleResolveReport(report.id, 'Dismissed')}
                      >
                        Dismiss
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => {
                          updateListingStatus(report.listing_id, 'paused', 'Paused due to report investigation');
                          handleResolveReport(report.id, 'Paused listing and resolved report');
                        }}
                      >
                        Pause Property & Resolve
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB D: AUDIT TRAIL */}
      {activeAdminTab === 'audit' && (
        <div className="space-y-3">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">
            Administrative Action Logs (Recorded for Compliance)
          </span>

          {auditLogs.length === 0 ? (
            <EmptyState
              icon={<History size={26} />}
              title="Audit Log Clean"
              description="Actions taken by administrators will be permanently logged here."
            />
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-100 overflow-hidden shadow-sm">
              {auditLogs.map((log) => (
                <div key={log.id} className="p-3 text-xs flex items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <strong className="text-brand-charcoal">{log.action}</strong>
                      <span className="text-gray-400">•</span>
                      <span className="text-gray-600">{log.entity}</span>
                    </div>
                    {log.details && <p className="text-[11px] text-gray-500">{log.details}</p>}
                    <span className="text-[10px] text-gray-400 block">By: {log.adminName}</span>
                  </div>
                  <span className="text-[10px] text-gray-400 shrink-0">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      <SchoolManagerModal
        isOpen={isSchoolModalOpen}
        onClose={() => {
          setIsSchoolModalOpen(false);
          setEditingSchool(null);
        }}
        onSave={(schoolData) => {
          if (editingSchool) {
            updateSchool(schoolData);
            recordAudit('Updated Campus', schoolData.short_name);
          } else {
            addSchool(schoolData);
            recordAudit('Added Campus', schoolData.short_name);
          }
        }}
        initialSchool={editingSchool}
      />

      <RejectReasonModal
        isOpen={!!rejectingListing}
        onClose={() => setRejectingListing(null)}
        onConfirmReject={handleConfirmReject}
        listingTitle={rejectingListing?.title || 'Listing'}
      />
    </div>
  );
};