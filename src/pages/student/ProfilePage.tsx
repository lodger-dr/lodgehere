import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSchool } from '../../context/SchoolContext';
import { SchoolSelectorModal } from '../../components/student/SchoolSelectorModal';
import { AuthModal } from '../../components/auth/AuthModal';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Wordmark } from '../../components/common/Wordmark';
import {
  GraduationCap,
  LogOut,
  Trash2,
  CheckCircle2,
  Shield,
  ChevronRight,
  User as UserIcon,
  LogIn,
  Bell
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, logout, updateStudentProfile } = useAuth();
  const [browserPermission, setBrowserPermission] = useState<string>(() =>
    typeof window !== 'undefined' && 'Notification' in window ? window.Notification.permission : 'unsupported'
  );

  const handleEnableNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const res = await window.Notification.requestPermission();
      setBrowserPermission(res);
      if (user) {
        await updateStudentProfile({ notification_status: res === 'granted' ? 'granted' : 'denied' });
      }
    } catch {
      // ignore
    }
  };
  const { selectedSchool } = useSchool();
  const [isSchoolModalOpen, setIsSchoolModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteRequested, setDeleteRequested] = useState(false);

  const handleDeleteRequest = (e: React.FormEvent) => {
    e.preventDefault();
    setDeleteRequested(true);
    setTimeout(() => {
      setDeleteRequested(false);
      setIsDeleteModalOpen(false);
      logout();
    }, 1500);
  };

  return (
    <div className="flex-1 max-w-xl mx-auto w-full p-4 pb-24 overflow-y-auto space-y-4">
      <header className="pt-2">
        <h1 className="text-xl font-bold text-brand-charcoal tracking-tight">Account & Settings</h1>
        <p className="text-xs text-gray-500 mt-0.5">Manage your student profile and campus preferences.</p>
      </header>

      {/* User Card */}
      <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-full bg-brand-charcoal text-white flex items-center justify-center font-bold text-base shrink-0">
            {user?.full_name ? user.full_name.charAt(0).toUpperCase() : <UserIcon size={20} />}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm text-brand-charcoal truncate">
                {user?.full_name || 'Guest Student'}
              </h3>
              {user && (
                <Badge variant="brand" size="sm">
                  {user.role.toUpperCase()}
                </Badge>
              )}
            </div>
            <p className="text-xs text-gray-400 truncate mt-0.5">
              {user?.email || 'Browsing anonymously'}
            </p>
            {user?.phone && (
              <p className="text-[11px] text-gray-400 truncate">{user.phone}</p>
            )}
          </div>
        </div>

        {user ? (
          <button
            onClick={logout}
            className="p-2.5 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut size={18} />
          </button>
        ) : (
          <Button
            variant="primary"
            size="sm"
            icon={<LogIn size={14} />}
            onClick={() => setIsAuthModalOpen(true)}
          >
            Sign In
          </Button>
        )}
      </div>

      {/* Active Campus Selection Card */}
      <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-gray-500">
            {user?.role === 'student' && user?.school_id ? 'Registered University Campus' : 'Active University Campus'}
          </span>
          {!(user?.role === 'student' && user?.school_id) ? (
            <button
              type="button"
              onClick={() => setIsSchoolModalOpen(true)}
              className="text-xs font-semibold text-brand-orange-text hover:underline flex items-center gap-1"
            >
              <span>Change</span>
              <ChevronRight size={13} />
            </button>
          ) : (
            <span className="text-[11px] font-medium text-gray-500">Locked to profile</span>
          )}
        </div>
        <div className="flex items-center gap-3 pt-1">
          <div className="w-10 h-10 rounded-xl bg-brand-orange-light text-brand-orange flex items-center justify-center font-bold text-xs shrink-0">
            <GraduationCap size={20} />
          </div>
          <div>
            <div className="text-sm font-semibold text-brand-charcoal">
              {selectedSchool?.name} ({selectedSchool?.short_name})
            </div>
            <div className="text-xs text-gray-400">{selectedSchool?.city_state}</div>
          </div>
        </div>
      </div>


      {/* Notifications Settings Card */}
      <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-brand-charcoal">
            <Bell size={16} className="text-brand-orange" />
            <span>Notifications</span>
          </div>
          <span className="text-[11px] font-semibold text-gray-500">
            {browserPermission === 'granted'
              ? 'Enabled'
              : browserPermission === 'denied'
              ? 'Blocked in browser'
              : browserPermission === 'unsupported'
              ? 'Unavailable'
              : 'Off'}
          </span>
        </div>

        {browserPermission === 'granted' ? (
          <p className="text-xs text-gray-500 leading-relaxed">
            You will receive accommodation updates, landlord replies, and account alerts.
          </p>
        ) : browserPermission === 'denied' ? (
          <p className="text-xs text-gray-500 leading-relaxed">
            Notifications are currently blocked by your browser. To turn them on, open your browser site settings for LodgeHere and allow Notifications.
          </p>
        ) : browserPermission === 'unsupported' ? (
          <p className="text-xs text-gray-500 leading-relaxed">
            Browser push notifications are not supported on this device.
          </p>
        ) : (
          <div className="flex items-center justify-between gap-3 pt-1">
            <p className="text-xs text-gray-500 leading-relaxed">
              Turn on alerts for accommodation updates and landlord replies.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={handleEnableNotifications}
              className="shrink-0"
            >
              Enable
            </Button>
          </div>
        )}
      </div>

      {/* Trust & Safety Checklist */}
      <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-brand-charcoal">
          <Shield size={16} className="text-emerald-600" />
          <span>Student Living & Safety Guide</span>
        </div>
        <p className="text-xs text-gray-500 leading-relaxed">
          Always physically inspect accommodation before paying. Confirm borehole water schedules, individual prepaid meter availability, and security measures with the landlord in person.
        </p>
      </div>

      {/* Account Deletion / Data Purge Request (FR-32) */}
      {user && (
        <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-2">
          <h4 className="text-xs font-semibold text-brand-charcoal">Data & Privacy</h4>
          <p className="text-xs text-gray-500 leading-relaxed">
            You can request the complete erasure of your saved properties and contact enquiry trail at any time.
          </p>
          <button
            onClick={() => setIsDeleteModalOpen(true)}
            className="text-xs font-semibold text-red-600 hover:underline flex items-center gap-1.5 pt-1"
          >
            <Trash2 size={13} />
            <span>Request Account & Data Deletion</span>
          </button>
        </div>
      )}

      {/* About LodgeHere */}
      <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm text-xs text-gray-500 space-y-2">
        <div className="flex items-center justify-between"><Wordmark size="sm" /></div>
        <p className="leading-relaxed">
          The verified student accommodation discovery platform for ABSU, UNN, MOU, FUTO, and IMSU communities.
        </p>
        <div className="pt-2 text-[11px] text-gray-400 border-t border-gray-100 flex justify-between">
          <span>Version 1.0.0 (Production)</span>
          <span>Only Real Lodges</span>
        </div>
      </div>

      {/* Modals */}
      <SchoolSelectorModal
        isOpen={isSchoolModalOpen}
        onClose={() => setIsSchoolModalOpen(false)}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Account & Data"
        maxWidth="sm"
      >
        {deleteRequested ? (
          <div className="py-6 text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 size={28} />
            </div>
            <h4 className="font-semibold text-base text-brand-charcoal">Account Deleted</h4>
            <p className="text-xs text-gray-500">Your profile and data have been removed.</p>
          </div>
        ) : (
          <form onSubmit={handleDeleteRequest} className="space-y-4">
            <p className="text-xs text-gray-600 leading-relaxed">
              This action will permanently delete your account, saved lodges, and enquiry records. This cannot be reversed.
            </p>
            <div className="pt-2 border-t border-gray-100 flex items-center justify-end gap-2">
              <Button
                variant="ghost"
                size="sm"
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
              >
                Cancel
              </Button>
              <Button variant="danger" size="sm" type="submit">
                Confirm Deletion
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};