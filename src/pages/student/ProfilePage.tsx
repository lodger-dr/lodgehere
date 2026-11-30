import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSchool } from '../../context/SchoolContext';
import { SchoolSelectorModal } from '../../components/student/SchoolSelectorModal';
import { AuthModal } from '../../components/auth/AuthModal';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { UserRole } from '../../types/models';
import {
  GraduationCap,
  Lock,
  LogOut,
  Trash2,
  CheckCircle2,
  Shield,
  ChevronRight
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, switchRole, logout } = useAuth();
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
    }, 2000);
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
          {user?.avatar_url ? (
            <img
              src={user.avatar_url}
              alt={user.full_name}
              className="w-12 h-12 rounded-full object-cover border border-gray-200 shrink-0 shadow-sm"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-brand-charcoal text-white flex items-center justify-center font-bold text-base shrink-0">
              {user?.full_name?.charAt(0) || 'S'}
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm text-brand-charcoal truncate">
                {user?.full_name || 'Student Account'}
              </h3>
              <Badge variant="brand" size="sm">
                {user?.role?.toUpperCase()}
              </Badge>
            </div>
            <p className="text-xs text-gray-400 truncate mt-0.5">{user?.email}</p>
            {user?.phone && (
              <p className="text-[11px] text-gray-400 truncate">{user.phone}</p>
            )}
          </div>
        </div>

        {user ? (
          <button
            onClick={logout}
            className="p-2 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut size={18} />
          </button>
        ) : (
          <Button variant="primary" size="sm" onClick={() => setIsAuthModalOpen(true)}>
            Sign In
          </Button>
        )}
      </div>

      {/* Active Campus Selection Card */}
      <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Active University Campus
          </span>
          <button
            onClick={() => setIsSchoolModalOpen(true)}
            className="text-xs font-semibold text-brand-orange hover:underline flex items-center gap-1"
          >
            <span>Change</span>
            <ChevronRight size={13} />
          </button>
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

      {/* Trust & Safety Checklist */}
      <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-brand-charcoal">
          <Shield size={16} className="text-emerald-600" />
          <span>Student Living & Safety Guide</span>
        </div>
        <p className="text-xs text-gray-500 leading-relaxed">
          Before committing to any lodge, always verify borehole water schedule, power/prepaid meter status, security gate access, and room keys with the landlord in person.
        </p>
      </div>

      {/* Developer / Inspection Role Switcher */}
      <div className="p-4 bg-gray-100 rounded-2xl border border-gray-200/80 space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-600">
          <Lock size={13} />
          <span>Role Simulator (Review & Test Mode)</span>
        </div>
        <p className="text-[11px] text-gray-500">
          Switch roles instantly to inspect Student, Landlord, and Administrator journeys:
        </p>
        <div className="grid grid-cols-3 gap-2">
          {(['student', 'landlord', 'admin'] as UserRole[]).map((r) => (
            <button
              key={r}
              onClick={() => switchRole(r)}
              className={`py-2 px-2 text-xs font-semibold rounded-xl border transition-all capitalize ${
                user?.role === r
                  ? 'border-brand-charcoal bg-brand-charcoal text-white shadow-sm'
                  : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Account Deletion / Data Purge Request (FR-32) */}
      <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-2">
        <h4 className="text-xs font-semibold text-brand-charcoal">Data & Privacy</h4>
        <p className="text-xs text-gray-500 leading-relaxed">
          You can request the complete purge of your saved properties and contact enquiry trail at any time.
        </p>
        <button
          onClick={() => setIsDeleteModalOpen(true)}
          className="text-xs font-semibold text-red-600 hover:underline flex items-center gap-1.5 pt-1"
        >
          <Trash2 size={13} />
          <span>Request Account & Data Deletion</span>
        </button>
      </div>

      {/* About LodgeHere */}
      <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm text-xs text-gray-500 space-y-2">
        <h4 className="font-semibold text-brand-charcoal">About LodgeHere MVP</h4>
        <p className="leading-relaxed">
          The digital home for student living around ABSU, UNN, and MOU.
        </p>
        <div className="pt-2 text-[11px] text-gray-400 border-t border-gray-100 flex justify-between">
          <span>Version 1.0.0 (MVP)</span>
          <span>Built for Nigerian Students</span>
        </div>
      </div>

      {/* School Selector Modal */}
      <SchoolSelectorModal
        isOpen={isSchoolModalOpen}
        onClose={() => setIsSchoolModalOpen(false)}
      />

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      {/* Account Deletion Modal */}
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
            <h4 className="font-semibold text-base text-brand-charcoal">Deletion Request Processed</h4>
            <p className="text-xs text-gray-500">Your profile and data have been cleared from this device.</p>
          </div>
        ) : (
          <form onSubmit={handleDeleteRequest} className="space-y-4">
            <p className="text-xs text-gray-600 leading-relaxed">
              This action will permanently erase your profile, saved lodges, and enquiry history from LodgeHere. This cannot be undone.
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