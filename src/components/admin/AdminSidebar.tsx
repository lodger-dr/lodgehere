import React from 'react';
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  Building2,
  ClipboardCheck,
  XCircle,
  Flag,
  History,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  LogOut,
  X,
  BookOpen
} from 'lucide-react';
import { AdminRole } from '../../types/models';

export type AdminSectionId =
  | 'overview'
  | 'students'
  | 'landlords'
  | 'kyc_verification'
  | 'properties'
  | 'property_verification'
  | 'pending'
  | 'rejected'
  | 'reports'
  | 'blog'
  | 'logs'
  | 'notifications'
  | 'settings';

interface AdminSidebarProps {
  activeSection: AdminSectionId;
  onSelectSection: (section: AdminSectionId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  adminEmail: string;
  adminRole: AdminRole;
  onLogout: () => void;
  counts: {
    pendingKyc: number;
    pendingPropertyVerification: number;
    pendingApprovals: number;
    rejectedSubmissions: number;
    openReports: number;
    unreadNotifications: number;
  };
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeSection,
  onSelectSection,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  adminEmail,
  adminRole,
  onLogout,
  counts
}) => {
  const navItems: {
    id: AdminSectionId;
    label: string;
    icon: React.ReactNode;
    badge?: number;
    badgeTone?: 'amber' | 'red' | 'orange';
  }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={17} /> },
    { id: 'students', label: 'Students', icon: <GraduationCap size={17} /> },
    { id: 'landlords', label: 'Landlords', icon: <Users size={17} /> },
    {
      id: 'kyc_verification',
      label: 'Landlord KYC',
      icon: <ShieldCheck size={17} />,
      badge: counts.pendingKyc,
      badgeTone: 'orange'
    },
    { id: 'properties', label: 'Properties', icon: <Building2 size={17} /> },
    {
      id: 'property_verification',
      label: 'Property Verification',
      icon: <ClipboardCheck size={17} />,
      badge: counts.pendingPropertyVerification,
      badgeTone: 'amber'
    },
    {
      id: 'pending',
      label: 'Pending Approvals',
      icon: <ClipboardCheck size={17} />,
      badge: counts.pendingApprovals,
      badgeTone: 'amber'
    },
    {
      id: 'rejected',
      label: 'Rejected Submissions',
      icon: <XCircle size={17} />,
      badge: counts.rejectedSubmissions,
      badgeTone: 'red'
    },
    {
      id: 'reports',
      label: 'Reports',
      icon: <Flag size={17} />,
      badge: counts.openReports,
      badgeTone: 'red'
    },
    { id: 'blog', label: 'Blog & Articles', icon: <BookOpen size={17} /> },
    { id: 'logs', label: 'Activity Logs', icon: <History size={17} /> },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: <Bell size={17} />,
      badge: counts.unreadNotifications,
      badgeTone: 'orange'
    },
    { id: 'settings', label: 'Settings', icon: <Settings size={17} /> }
  ];

  const renderBadge = (count?: number, tone: 'amber' | 'red' | 'orange' = 'orange') => {
    if (!count || count <= 0) return null;
    const toneClass =
      tone === 'amber'
        ? 'bg-amber-500 text-brand-charcoal'
        : tone === 'red'
        ? 'bg-red-500 text-white'
        : 'bg-brand-orange text-white';
    return (
      <span className={`px-1.5 py-0.5 text-[10px] font-bold rounded-md leading-none ${toneClass}`}>
        {count > 99 ? '99+' : count}
      </span>
    );
  };

  const sidebarContent = (
    <div className="h-full flex flex-col bg-brand-charcoal text-white select-none">
      {/* Brand Header */}
      <div className="h-14 px-3.5 border-b border-white/10 flex items-center justify-between shrink-0">
        {!collapsed && (
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-brand-orange flex items-center justify-center shrink-0">
              <ShieldCheck size={18} className="text-white" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold tracking-tight truncate">LodgeHere</div>
              <div className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">
                {adminRole.replace('_', ' ')}
              </div>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="w-8 h-8 rounded-lg bg-brand-orange flex items-center justify-center mx-auto">
            <ShieldCheck size={18} className="text-white" />
          </div>
        )}
        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden lg:flex p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10"
          aria-label="Close navigation menu"
        >
          <X size={18} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-1" aria-label="Admin sections">
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                onCloseMobile();
              }}
              title={collapsed ? item.label : undefined}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-brand-orange text-white shadow-sm'
                  : 'text-gray-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="shrink-0">{item.icon}</span>
                {!collapsed && <span className="truncate">{item.label}</span>}
              </div>
              {!collapsed && renderBadge(item.badge, item.badgeTone)}
            </button>
          );
        })}
      </nav>

      {/* Footer / User */}
      <div className="p-3 border-t border-white/10 space-y-2 shrink-0">
        {!collapsed && (
          <div className="px-2 py-1.5 rounded-lg bg-white/5">
            <div className="text-[11px] font-semibold text-white truncate">{adminEmail}</div>
            <div className="text-[10px] text-emerald-400 font-medium">MFA Verified Session</div>
          </div>
        )}
        <button
          type="button"
          onClick={onLogout}
          title="Sign out"
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
        >
          <LogOut size={15} />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? 'w-[68px]' : 'w-60'
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={onCloseMobile} />
          <div className="relative w-64 max-w-[80vw] h-full z-10">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
