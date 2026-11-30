import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSchool } from '../../context/SchoolContext';
import { SchoolSelectorModal } from '../../components/student/SchoolSelectorModal';
import { Badge } from '../../components/common/Badge';
import { UserRole } from '../../types/models';
import { GraduationCap, Lock } from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, switchRole } = useAuth();
  const { selectedSchool } = useSchool();
  const [isSchoolModalOpen, setIsSchoolModalOpen] = useState(false);

  return (
    <div className="flex-1 max-w-xl mx-auto w-full p-4 pb-24 overflow-y-auto space-y-4">
      <header className="pt-2">
        <h1 className="text-xl font-bold text-brand-charcoal tracking-tight">Student Profile</h1>
        <p className="text-xs text-gray-500 mt-0.5">Manage your campus and account settings.</p>
      </header>

      {/* User Card */}
      <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-brand-charcoal text-white flex items-center justify-center font-bold text-base">
          {user?.full_name?.charAt(0) || 'U'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-sm text-brand-charcoal truncate">
              {user?.full_name || 'Student Guest'}
            </h3>
            <Badge variant="brand" size="sm">
              {user?.role?.toUpperCase()}
            </Badge>
          </div>
          <p className="text-xs text-gray-400 truncate mt-0.5">{user?.email}</p>
        </div>
      </div>

      {/* Campus Selector Card */}
      <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Active Campus
          </span>
          <button
            onClick={() => setIsSchoolModalOpen(true)}
            className="text-xs font-semibold text-brand-orange hover:underline"
          >
            Change
          </button>
        </div>
        <div className="flex items-center gap-3 pt-1">
          <div className="w-9 h-9 rounded-xl bg-brand-orange-light text-brand-orange flex items-center justify-center font-bold text-xs shrink-0">
            <GraduationCap size={18} />
          </div>
          <div>
            <div className="text-sm font-semibold text-brand-charcoal">
              {selectedSchool?.name} ({selectedSchool?.short_name})
            </div>
            <div className="text-xs text-gray-400">{selectedSchool?.city_state}</div>
          </div>
        </div>
      </div>

      {/* Developer / Inspection Role Switcher */}
      <div className="p-4 bg-gray-100 rounded-2xl border border-gray-200/80 space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-600">
          <Lock size={13} />
          <span>Role Simulator (Review & Test Mode)</span>
        </div>
        <p className="text-[11px] text-gray-500">
          Switch roles instantly to inspect Student, Landlord, and Administrator capabilities:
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

      {/* About LodgeHere */}
      <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm text-xs text-gray-500 space-y-2">
        <h4 className="font-semibold text-brand-charcoal">About LodgeHere MVP</h4>
        <p className="leading-relaxed">
          LodgeHere helps students find verified off-campus lodges around ABSU, UNN, and MOU.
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
    </div>
  );
};