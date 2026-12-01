import React, { useState } from 'react';
import {
  AdminActivityLogRecord,
  AdminNotificationRecord,
  AdminPermissionRecord,
  AdminRole,
  AdminSecurityEventRecord,
  School
} from '../../types/models';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { EmptyState } from '../common/EmptyState';
import {
  History,
  Bell,
  ShieldCheck,
  GraduationCap,
  Plus,
  Download,
  Search,
  CheckCheck,
  UserPlus
} from 'lucide-react';

export const AdminActivityLogsSection: React.FC<{ logs: AdminActivityLogRecord[] }> = ({ logs }) => {
  const [search, setSearch] = useState('');

  const filtered = logs.filter((l) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      l.action.toLowerCase().includes(q) ||
      l.entity_type.toLowerCase().includes(q) ||
      (l.admin_name || '').toLowerCase().includes(q) ||
      (l.reason || '').toLowerCase().includes(q)
    );
  });

  const exportCsv = () => {
    const header = ['Timestamp (UTC)', 'Actor', 'Action', 'Entity Type', 'Entity ID', 'Reason'];
    const rows = filtered.map((l) => [
      new Date(l.created_at).toISOString(),
      l.admin_name || l.admin_id,
      l.action,
      l.entity_type,
      l.entity_id,
      (l.reason || '').replace(/"/g, '""')
    ]);
    const csv = [header, ...rows].map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lodgehere-activity-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white p-3.5 rounded-xl border border-gray-200 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter logs by action, entity, actor, or reason..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-lg"
          />
        </div>
        <Button variant="outline" size="sm" onClick={exportCsv} leftIcon={<Download size={14} />}>
          Export CSV
        </Button>
      </div>

      <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl text-[11px] text-gray-600">
        Activity logs are generated server-side and are immutable. They cannot be edited or deleted from the admin interface.
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<History size={26} />}
          title="No activity logs"
          description="Server-generated audit records will appear here as administrative actions occur."
        />
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-4 py-3 font-semibold">UTC Timestamp</th>
                  <th className="px-4 py-3 font-semibold">Actor</th>
                  <th className="px-4 py-3 font-semibold">Action</th>
                  <th className="px-4 py-3 font-semibold">Target</th>
                  <th className="px-4 py-3 font-semibold">Details / Diff</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50/70 align-top">
                    <td className="px-4 py-3 font-mono text-[11px] text-gray-500 whitespace-nowrap">
                      {new Date(log.created_at).toISOString().replace('T', ' ').slice(0, 19)}Z
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-brand-charcoal">{log.admin_name || 'Admin'}</div>
                      <div className="text-[10px] text-gray-400">{log.actor_role || 'admin'}</div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="charcoal" size="sm">{log.action}</Badge>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      <div className="font-medium">{log.entity_type}</div>
                      <div className="text-[10px] font-mono text-gray-400">{log.entity_id.slice(0, 8)}...</div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 max-w-xs">
                      {log.reason && <div className="text-brand-charcoal">{log.reason}</div>}
                      {log.new_values && (
                        <div className="text-[10px] font-mono text-gray-500 mt-0.5 truncate">
                          {JSON.stringify(log.new_values)}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

interface NotificationsSectionProps {
  notifications: AdminNotificationRecord[];
  onMarkRead: (id?: string, markAll?: boolean) => Promise<void>;
}

export const AdminNotificationsSection: React.FC<NotificationsSectionProps> = ({
  notifications,
  onMarkRead
}) => {
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between bg-white p-3.5 rounded-xl border border-gray-200">
        <span className="text-xs font-semibold text-brand-charcoal">
          {unreadCount} unread administrative alert{unreadCount === 1 ? '' : 's'}
        </span>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={() => onMarkRead(undefined, true)} leftIcon={<CheckCheck size={14} />}>
            Mark all as read
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={<Bell size={26} />}
          title="No notifications"
          description="New property submissions, registrations, reports, and security alerts will appear here."
        />
      ) : (
        <div className="space-y-2.5">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-xl border flex items-start justify-between gap-3 ${
                n.is_read ? 'bg-white border-gray-200' : 'bg-brand-orange-light/50 border-brand-orange/30'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-brand-charcoal">{n.title}</span>
                  {!n.is_read && <Badge variant="brand" size="sm">New</Badge>}
                </div>
                <p className="text-xs text-gray-600">{n.message}</p>
                <div className="text-[10px] text-gray-400">
                  {new Date(n.created_at).toLocaleString()}
                </div>
              </div>
              {!n.is_read && (
                <Button variant="ghost" size="sm" onClick={() => onMarkRead(n.id, false)}>
                  Mark read
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

interface SettingsSectionProps {
  currentUserEmail: string;
  currentAdminRole: AdminRole;
  adminPermissions: AdminPermissionRecord[];
  securityEvents: AdminSecurityEventRecord[];
  schools: School[];
  onManageAdminRole: (email: string, role: AdminRole, isActive: boolean) => Promise<void>;
  onOpenAddSchool: () => void;
  onOpenEditSchool: (school: School) => void;
}

export const AdminSettingsSection: React.FC<SettingsSectionProps> = ({
  currentUserEmail,
  currentAdminRole,
  adminPermissions,
  securityEvents,
  schools,
  onManageAdminRole,
  onOpenAddSchool,
  onOpenEditSchool
}) => {
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<AdminRole>('admin');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const handleGrantRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    setBusy(true);
    try {
      await onManageAdminRole(inviteEmail.trim(), inviteRole, true);
      setMsg(`Granted ${inviteRole} access to ${inviteEmail.trim()}.`);
      setInviteEmail('');
    } catch (error: any) {
      setErr(error?.message || 'Failed to update admin role.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Admin Account & MFA Status */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck size={17} className="text-brand-orange" />
            <h2 className="text-sm font-bold text-brand-charcoal">Administrator Session & MFA</h2>
          </div>
          <Badge variant="available" size="sm">TOTP MFA Active</Badge>
        </div>
        <p className="text-xs text-gray-600">
          Signed in as <strong>{currentUserEmail}</strong> · Permission Tier:{' '}
          <strong className="uppercase">{currentAdminRole.replace('_', ' ')}</strong>
        </p>
      </div>

      {/* Super Admin RBAC Team Management */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-4">
        <div>
          <h2 className="text-sm font-bold text-brand-charcoal">Administrative Team & RBAC</h2>
          <p className="text-xs text-gray-500">
            Only Super Admins may provision or revoke administrative permissions.
          </p>
        </div>

        {currentAdminRole === 'super_admin' && (
          <form onSubmit={handleGrantRole} className="flex flex-wrap items-center gap-2.5 p-3 bg-gray-50 rounded-xl border border-gray-200">
            <input
              type="email"
              required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="Existing user email to promote..."
              className="flex-1 min-w-[200px] px-3 py-2 text-xs bg-white border border-gray-200 rounded-lg"
            />
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as AdminRole)}
              className="px-3 py-2 text-xs bg-white border border-gray-200 rounded-lg"
              aria-label="Select admin role"
            >
              <option value="moderator">Moderator</option>
              <option value="admin">Admin</option>
              <option value="super_admin">Super Admin</option>
            </select>
            <Button type="submit" variant="primary" size="sm" disabled={busy} leftIcon={<UserPlus size={14} />}>
              {busy ? 'Saving...' : 'Grant Access'}
            </Button>
          </form>
        )}

        {msg && <p className="text-xs text-emerald-700 font-medium">{msg}</p>}
        {err && <p className="text-xs text-red-600 font-medium">{err}</p>}

        <div className="divide-y divide-gray-100">
          {adminPermissions.map((ap) => (
            <div key={ap.user_id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
              <div>
                <div className="font-semibold text-brand-charcoal">
                  {ap.user?.full_name || ap.user?.email || ap.user_id}
                </div>
                <div className="text-[11px] text-gray-500">{ap.user?.email}</div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={ap.is_active ? 'brand' : 'unavailable'} size="sm">
                  {ap.admin_role} {ap.is_active ? '' : '(Revoked)'}
                </Badge>
                {currentAdminRole === 'super_admin' && ap.user?.email && ap.user.email !== currentUserEmail && ap.is_active && (
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => onManageAdminRole(ap.user!.email, ap.admin_role, false)}
                  >
                    Revoke
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* University Campuses Management */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap size={17} className="text-brand-orange" />
            <h2 className="text-sm font-bold text-brand-charcoal">University Campuses ({schools.length})</h2>
          </div>
          <Button variant="primary" size="sm" onClick={onOpenAddSchool} leftIcon={<Plus size={14} />}>
            Add Campus
          </Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {schools.map((s) => (
            <div key={s.id} className="p-3 bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-bold text-brand-charcoal truncate">{s.short_name} · {s.name}</div>
                <div className="text-[11px] text-gray-500">{s.city_state}</div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => onOpenEditSchool(s)}>
                Edit
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Security Events */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
        <h2 className="text-sm font-bold text-brand-charcoal">Recent Security Events</h2>
        {securityEvents.length === 0 ? (
          <p className="text-xs text-gray-500">No security events recorded yet.</p>
        ) : (
          <div className="divide-y divide-gray-100 max-h-64 overflow-y-auto">
            {securityEvents.slice(0, 20).map((ev) => (
              <div key={ev.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-semibold text-brand-charcoal">{ev.event_type}</span>
                  <span className="text-[11px] text-gray-500 ml-2 font-mono">
                    {JSON.stringify(ev.details)}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant={ev.severity === 'critical' ? 'pending' : 'neutral'} size="sm">
                    {ev.severity}
                  </Badge>
                  <span className="text-[10px] text-gray-400">
                    {new Date(ev.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
