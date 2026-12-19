import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSchool } from '../../context/SchoolContext';
import { Listing, School, AdminRole } from '../../types/models';
import {
  AdminDashboardSnapshot,
  fetchAdminDashboardData,
  manageAdminRoleRpc,
  markAdminNotificationRead,
  resolveReportRpc,
  reviewListingRpc,
  reviewPropertyVerificationRpc,
  reviewLandlordKycRpc,
  reviewPropertyStatusRpc,
  setUserAccountStatusRpc,
  updateListingDetailsRpc,
  verifyLandlordRpc
} from '../../lib/adminApi';
import { AdminSidebar, AdminSectionId } from '../../components/admin/AdminSidebar';
import { AdminApprovalModal } from '../../components/admin/AdminApprovalModal';
import { SchoolManagerModal } from '../../components/admin/SchoolManagerModal';
import { AdminStudentsSection, AdminLandlordsSection } from '../../components/admin/AdminUsersSections';
import { AdminKycVerificationSection } from '../../components/admin/AdminKycVerificationSection';
import { AdminPropertyVerificationSection } from '../../components/admin/AdminPropertyVerificationSection';
import {
  AdminOverviewSection,
  AdminPropertiesSection,
  AdminReportsSection
} from '../../components/admin/AdminOperationsSections';
import {
  AdminActivityLogsSection,
  AdminNotificationsSection,
  AdminSettingsSection
} from '../../components/admin/AdminSystemSections';
import { AdminBlogSection } from '../../components/admin/AdminBlogSection';
import { Menu, RefreshCw, AlertTriangle, Loader2 } from 'lucide-react';

const SECTION_TITLES: Record<AdminSectionId, { title: string; subtitle: string }> = {
  overview: { title: 'Platform Overview', subtitle: 'Live metrics, recent registrations, and moderation queues.' },
  students: { title: 'Students Management', subtitle: 'Search, inspect, suspend, or reactivate student accounts.' },
  landlords: { title: 'Landlords Management', subtitle: 'Review landlord profiles, verification, and managed properties.' },
  kyc_verification: { title: 'Landlord KYC Verification', subtitle: 'Review identity verification applications, documents, and provider results.' },
  properties: { title: 'Properties Management', subtitle: 'Oversee all property listings across every status.' },
  property_verification: { title: 'Property Verification', subtitle: 'Inspect property photos, locations, and documents before student publication.' },
  pending: { title: 'Property Approval Centre', subtitle: 'Review pending submissions with the verification checklist.' },
  rejected: { title: 'Rejected & Returned Submissions', subtitle: 'Track rejected properties and requested changes.' },
  reports: { title: 'Reports Management', subtitle: 'Investigate user-submitted reports and record resolutions.' },
  blog: { title: 'Blog & Editorial', subtitle: 'Inspect draft and published articles, SEO metadata, and content previews.' },
  logs: { title: 'Activity Logs', subtitle: 'Immutable server-generated audit trail of platform actions.' },
  notifications: { title: 'Notifications', subtitle: 'Administrative alerts for submissions, registrations, and reports.' },
  settings: { title: 'Settings & Access Control', subtitle: 'RBAC team permissions, campuses, and security events.' }
};

export const AdminDashboardPage: React.FC = () => {
  const { user, logout } = useAuth();
  const { schools, addSchool, updateSchool } = useSchool();

  const [activeSection, setActiveSection] = useState<AdminSectionId>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [snapshot, setSnapshot] = useState<AdminDashboardSnapshot>({
    users: [],
    landlords: [],
    listings: [],
    reports: [],
    notifications: [],
    activityLogs: [],
    securityEvents: [],
    adminPermissions: [],
    propertyReviews: [],
    kycSubmissions: [],
    currentAdminRole: 'admin'
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Modals
  const [inspectingListing, setInspectingListing] = useState<Listing | null>(null);
  const [isSchoolModalOpen, setIsSchoolModalOpen] = useState(false);
  const [editingSchool, setEditingSchool] = useState<School | null>(null);

  const loadData = useCallback(async (silent = false) => {
    if (!user?.id) return;
    if (!silent) setLoading(true);
    else setRefreshing(true);
    setActionError(null);
    try {
      const data = await fetchAdminDashboardData(user.id);
      setSnapshot(data);
    } catch (err: any) {
      setActionError(err?.message || 'Failed to load administrative data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  const handleReviewKyc = async (
    submissionId: string,
    decision: 'approved' | 'rejected' | 'resubmission_required',
    rejectionReason?: string,
    notes?: string
  ) => {
    setActionError(null);
    await reviewLandlordKycRpc(submissionId, decision, rejectionReason, notes);
    await loadData(true);
  };

  const handleReviewPropertyStatus = async (
    listingId: string,
    decision: 'under_review' | 'verified' | 'rejected' | 'resubmission_required',
    reason?: string
  ) => {
    setActionError(null);
    await reviewPropertyStatusRpc(listingId, decision, reason);
    await loadData(true);
  };

  const handleVerificationDecision = async (
    listingId: string,
    decision: 'verified' | 'rejected' | 'changes_requested',
    feedback?: string
  ) => {
    setActionError(null);
    await reviewPropertyVerificationRpc(listingId, decision, feedback);
    await loadData(true);
  };

  const handleReviewDecision = async (
    listingId: string,
    decision: 'approve' | 'reject' | 'request_changes' | 'suspend' | 'republish',
    reason?: string,
    feedback?: string
  ) => {
    setActionError(null);
    await reviewListingRpc(listingId, decision, reason, feedback);
    await loadData(true);
  };

  const handleSaveListingEdit = async (
    listingId: string,
    payload: {
      title: string;
      description: string;
      price_amount: number;
      price_period: string;
      address: string;
      available_rooms: number;
      availability: string;
    }
  ) => {
    setActionError(null);
    await updateListingDetailsRpc(listingId, payload);
    await loadData(true);
  };

  const handleSetUserStatus = async (userId: string, status: 'active' | 'suspended', reason?: string) => {
    setActionError(null);
    await setUserAccountStatusRpc(userId, status, reason);
    await loadData(true);
  };

  const handleVerifyLandlord = async (
    landlordProfileId: string,
    status: 'verified' | 'unverified' | 'suspended',
    notes?: string
  ) => {
    setActionError(null);
    await verifyLandlordRpc(landlordProfileId, status, notes);
    await loadData(true);
  };

  const handleResolveReport = async (
    reportId: string,
    status: 'investigating' | 'resolved' | 'dismissed',
    notes?: string,
    actionTaken?: string
  ) => {
    setActionError(null);
    await resolveReportRpc(reportId, status, notes, actionTaken);
    await loadData(true);
  };

  const handleManageAdminRole = async (email: string, role: AdminRole, isActive: boolean) => {
    setActionError(null);
    await manageAdminRoleRpc(email, role, isActive);
    await loadData(true);
  };

  const handleMarkNotificationRead = async (id?: string, markAll = false) => {
    await markAdminNotificationRead(id, markAll);
    await loadData(true);
  };

  const students = snapshot.users.filter((u) => u.role === 'student');
  const pendingApprovalsCount = snapshot.listings.filter((l) => l.status === 'pending_review').length;
  const rejectedCount = snapshot.listings.filter(
    (l) => l.status === 'rejected' || l.status === 'changes_requested'
  ).length;
  const openReportsCount = snapshot.reports.filter(
    (r) => r.status === 'pending' || r.status === 'investigating'
  ).length;
  const unreadNotifsCount = snapshot.notifications.filter((n) => !n.is_read).length;

  const headerMeta = SECTION_TITLES[activeSection];

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans">
      <AdminSidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        adminEmail={user?.email || ''}
        adminRole={snapshot.currentAdminRole}
        onLogout={logout}
        counts={{
          pendingKyc: snapshot.kycSubmissions.filter((k) => k.verification_status === 'pending_review').length,
          pendingPropertyVerification: snapshot.listings.filter(
            (l) => l.verification_status === 'pending_verification' || l.verification_status === 'under_review'
          ).length,
          pendingApprovals: pendingApprovalsCount,
          rejectedSubmissions: rejectedCount,
          openReports: openReportsCount,
          unreadNotifications: unreadNotifsCount
        }}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="h-14 bg-white border-b border-gray-200 px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold text-brand-charcoal truncate">
                {headerMeta.title}
              </h1>
              <p className="text-[11px] text-gray-500 hidden sm:block truncate">
                {headerMeta.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => loadData(true)}
            disabled={refreshing || loading}
            className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-brand-charcoal flex items-center gap-1.5 shrink-0"
          >
            <RefreshCw size={13} className={refreshing ? 'animate-spin text-brand-orange' : ''} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto space-y-4">
          {actionError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
              <AlertTriangle size={15} className="shrink-0" />
              <span>{actionError}</span>
            </div>
          )}

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-2 text-xs text-gray-500">
              <Loader2 size={22} className="animate-spin text-brand-orange" />
              <span>Loading live platform data...</span>
            </div>
          ) : (
            <>
              {activeSection === 'overview' && (
                <AdminOverviewSection
                  users={snapshot.users}
                  landlords={snapshot.landlords}
                  listings={snapshot.listings}
                  reports={snapshot.reports}
                  logs={snapshot.activityLogs}
                  onNavigateSection={setActiveSection}
                  onInspectListing={setInspectingListing}
                />
              )}
              {activeSection === 'students' && (
                <AdminStudentsSection
                  students={students}
                  onSetUserStatus={handleSetUserStatus}
                />
              )}
              {activeSection === 'kyc_verification' && (
                <AdminKycVerificationSection
                  submissions={snapshot.kycSubmissions}
                  onReviewKyc={handleReviewKyc}
                />
              )}

              {activeSection === 'property_verification' && (
                <AdminPropertyVerificationSection
                  listings={snapshot.listings}
                  onReviewPropertyStatus={handleReviewPropertyStatus}
                  onInspectListing={setInspectingListing}
                />
              )}

              {activeSection === 'landlords' && (
                <AdminLandlordsSection
                  landlords={snapshot.landlords}
                  listings={snapshot.listings}
                  onSetUserStatus={handleSetUserStatus}
                  onVerifyLandlord={handleVerifyLandlord}
                  onInspectListing={setInspectingListing}
                />
              )}
              {activeSection === 'properties' && (
                <AdminPropertiesSection
                  listings={snapshot.listings}
                  schools={schools}
                  mode="all"
                  onInspectListing={setInspectingListing}
                />
              )}
              {activeSection === 'pending' && (
                <AdminPropertiesSection
                  listings={snapshot.listings}
                  schools={schools}
                  mode="pending"
                  onInspectListing={setInspectingListing}
                />
              )}
              {activeSection === 'rejected' && (
                <AdminPropertiesSection
                  listings={snapshot.listings}
                  schools={schools}
                  mode="rejected"
                  onInspectListing={setInspectingListing}
                />
              )}
              {activeSection === 'reports' && (
                <AdminReportsSection
                  reports={snapshot.reports}
                  listings={snapshot.listings}
                  onResolveReport={handleResolveReport}
                  onInspectListing={setInspectingListing}
                />
              )}
              {activeSection === 'blog' && <AdminBlogSection />}
              {activeSection === 'logs' && (
                <AdminActivityLogsSection logs={snapshot.activityLogs} />
              )}
              {activeSection === 'notifications' && (
                <AdminNotificationsSection
                  notifications={snapshot.notifications}
                  onMarkRead={handleMarkNotificationRead}
                />
              )}
              {activeSection === 'settings' && (
                <AdminSettingsSection
                  currentUserEmail={user?.email || ''}
                  currentAdminRole={snapshot.currentAdminRole}
                  adminPermissions={snapshot.adminPermissions}
                  securityEvents={snapshot.securityEvents}
                  schools={schools}
                  onManageAdminRole={handleManageAdminRole}
                  onOpenAddSchool={() => {
                    setEditingSchool(null);
                    setIsSchoolModalOpen(true);
                  }}
                  onOpenEditSchool={(s) => {
                    setEditingSchool(s);
                    setIsSchoolModalOpen(true);
                  }}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Property Approval & Edit Modal */}
      <AdminApprovalModal
        listing={inspectingListing}
        reviews={snapshot.propertyReviews}
        isOpen={Boolean(inspectingListing)}
        onClose={() => setInspectingListing(null)}
        onVerificationDecision={handleVerificationDecision}
        onReviewDecision={handleReviewDecision}
        onSaveEdit={handleSaveListingEdit}
      />

      {/* Campus / School Manager Modal */}
      <SchoolManagerModal
        isOpen={isSchoolModalOpen}
        onClose={() => setIsSchoolModalOpen(false)}
        initialSchool={editingSchool}
        onSave={(data) => {
          if (editingSchool) {
            updateSchool({ ...editingSchool, ...data });
          } else {
            addSchool(data);
          }
        }}
      />
    </div>
  );
};
