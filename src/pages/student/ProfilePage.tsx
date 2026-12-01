import React, { useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSchool } from '../../context/SchoolContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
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
  ChevronDown,
  User as UserIcon,
  LogIn,
  Bell,
  Pencil,
  Camera,
  Loader2,
  AlertCircle
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, logout, updateStudentProfile } = useAuth();
  const { selectedSchool } = useSchool();

  const [browserPermission, setBrowserPermission] = useState<string>(() =>
    typeof window !== 'undefined' && 'Notification' in window ? window.Notification.permission : 'unsupported'
  );

  // Edit profile state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState(user?.full_name || '');
  const [editAvatarUrl, setEditAvatarUrl] = useState(user?.avatar_url || '');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  // Dropdown & modals state
  const [safetyGuideOpen, setSafetyGuideOpen] = useState(false);
  const [isSchoolModalOpen, setIsSchoolModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteRequested, setDeleteRequested] = useState(false);

  const isNotificationsOn =
    browserPermission === 'granted' && user?.notification_status !== 'dismissed';

  const handleToggleNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;

    if (isNotificationsOn) {
      if (user) {
        await updateStudentProfile({ notification_status: 'dismissed' });
      }
      return;
    }

    try {
      const res = await window.Notification.requestPermission();
      setBrowserPermission(res);
      if (user) {
        await updateStudentProfile({
          notification_status: res === 'granted' ? 'granted' : 'denied'
        });
      }
    } catch {
      // ignore
    }
  };

  const handleOpenEditProfile = () => {
    setEditName(user?.full_name || '');
    setEditAvatarUrl(user?.avatar_url || '');
    setProfileError('');
    setProfileSaved(false);
    setIsEditingProfile((prev) => !prev);
  };

  const handleAvatarUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    setProfileError('');

    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setProfileError('Please choose a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setProfileError('Profile picture must be 2 MB or smaller.');
      return;
    }
    if (!isSupabaseConfigured() || !user?.id) {
      setProfileError('Profile picture upload requires an active session.');
      return;
    }

    setUploadingAvatar(true);
    try {
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const filePath = `${user.id}/avatar-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { contentType: file.type, upsert: true });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(filePath);
      if (urlData?.publicUrl) {
        setEditAvatarUrl(urlData.publicUrl);
      }
    } catch (err: any) {
      setProfileError(err?.message || 'Unable to upload profile picture.');
    } finally {
      setUploadingAvatar(false);
      if (avatarInputRef.current) avatarInputRef.current.value = '';
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = editName.trim();
    if (cleanName.length < 2) {
      setProfileError('Name must be at least 2 characters.');
      return;
    }
    setProfileError('');
    setSavingProfile(true);
    try {
      await updateStudentProfile({
        full_name: cleanName,
        ...(editAvatarUrl ? { avatar_url: editAvatarUrl } : {})
      });
      setProfileSaved(true);
      setTimeout(() => {
        setIsEditingProfile(false);
        setProfileSaved(false);
      }, 600);
    } catch (err: any) {
      setProfileError(err?.message || 'Unable to save profile changes.');
    } finally {
      setSavingProfile(false);
    }
  };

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
        <p className="text-xs text-gray-500 mt-0.5">Manage your profile, campus, and preferences.</p>
      </header>

      {/* 1. User Profile Card + Inline Edit Section */}
      <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-full bg-brand-charcoal text-white flex items-center justify-center font-bold text-base shrink-0 overflow-hidden border border-gray-200">
              {user?.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={user.full_name || 'User profile picture'}
                  className="w-full h-full object-cover"
                />
              ) : user?.full_name ? (
                user.full_name.charAt(0).toUpperCase()
              ) : (
                <UserIcon size={20} />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-semibold text-sm text-brand-charcoal truncate">
                  {user?.full_name || 'Guest Student'}
                </h2>
                {user && (
                  <Badge variant="brand" size="sm">
                    {user.role.toUpperCase()}
                  </Badge>
                )}
              </div>
              <p className="text-xs text-gray-500 truncate mt-0.5">
                {user?.email || 'Sign in to explore lodges and make enquiries'}
              </p>
            </div>
          </div>

          {user ? (
            <button
              type="button"
              onClick={handleOpenEditProfile}
              className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-brand-charcoal bg-gray-100 hover:bg-gray-200 transition-colors flex items-center gap-1 shrink-0"
              aria-expanded={isEditingProfile}
            >
              <Pencil size={13} />
              <span>{isEditingProfile ? 'Close' : 'Edit'}</span>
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

        {/* Profile Edit Form */}
        {user && isEditingProfile && (
          <form onSubmit={handleSaveProfile} className="pt-3 border-t border-gray-100 space-y-3">
            <h3 className="text-xs font-bold text-brand-charcoal">Edit Profile</h3>

            {profileError && (
              <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
                <AlertCircle size={14} className="shrink-0 mt-0.5" />
                <span>{profileError}</span>
              </div>
            )}

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gray-100 border border-gray-200 overflow-hidden flex items-center justify-center shrink-0">
                {editAvatarUrl ? (
                  <img
                    src={editAvatarUrl}
                    alt="Profile picture preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <UserIcon size={18} className="text-gray-400" />
                )}
              </div>

              <input
                ref={avatarInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => handleAvatarUpload(e.target.files)}
                className="hidden"
                id="profile-avatar-upload"
              />
              <label
                htmlFor="profile-avatar-upload"
                className="px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 text-xs font-semibold text-brand-charcoal cursor-pointer inline-flex items-center gap-1.5 transition-colors"
              >
                {uploadingAvatar ? (
                  <>
                    <Loader2 size={14} className="animate-spin text-brand-orange" />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <Camera size={14} className="text-brand-orange" />
                    <span>Upload Profile Picture</span>
                  </>
                )}
              </label>
            </div>

            <div>
              <label htmlFor="profile-edit-name" className="block text-xs font-semibold text-brand-charcoal mb-1">
                Full Name
              </label>
              <input
                id="profile-edit-name"
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full px-3 py-2 text-xs sm:text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/40"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsEditingProfile(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={savingProfile || uploadingAvatar}
              >
                {profileSaved ? 'Saved' : savingProfile ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        )}
      </div>

      {/* 2. University Campus Card */}
      <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-gray-500">
            University Campus
          </span>
          {!(user?.role === 'student' && user?.school_id) && (
            <button
              type="button"
              onClick={() => setIsSchoolModalOpen(true)}
              className="text-xs font-semibold text-brand-orange-text hover:underline flex items-center gap-1"
            >
              <span>Change</span>
              <ChevronRight size={13} />
            </button>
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
            <div className="text-xs text-gray-500">{selectedSchool?.city_state}</div>
          </div>
        </div>
      </div>

      {/* 3. Notifications Card with Toggle Button */}
      <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-brand-charcoal">
            <Bell size={16} className="text-brand-orange" />
            <span>Notifications</span>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={isNotificationsOn}
            aria-label="Toggle notifications"
            disabled={browserPermission === 'unsupported'}
            onClick={handleToggleNotifications}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-150 focus:outline-none disabled:opacity-50 ${
              isNotificationsOn ? 'bg-brand-orange' : 'bg-gray-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-150 ${
                isNotificationsOn ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <p className="text-xs text-gray-500 leading-relaxed">
          {browserPermission === 'denied'
            ? 'Notifications are blocked in your browser settings. Allow notifications for LodgeHere in your browser to receive alerts.'
            : browserPermission === 'unsupported'
            ? 'Browser push notifications are not supported on this device.'
            : isNotificationsOn
            ? 'Enabled for accommodation updates, landlord replies, and account alerts.'
            : 'Turn on to receive accommodation updates and landlord replies.'}
        </p>
      </div>

      {/* 4. Student Living & Safety Guide (Collapsible Dropdown) */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <button
          type="button"
          aria-expanded={safetyGuideOpen}
          onClick={() => setSafetyGuideOpen((prev) => !prev)}
          className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-brand-charcoal">
            <Shield size={16} className="text-emerald-600" />
            <span>Student Living & Safety Guide</span>
          </div>
          <ChevronDown
            size={16}
            className={`text-gray-500 transition-transform duration-150 ${
              safetyGuideOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {safetyGuideOpen && (
          <div className="px-4 pb-4 pt-1 border-t border-gray-100 space-y-2.5 text-xs text-gray-600 leading-relaxed">
            <div>
              <h3 className="font-bold text-brand-charcoal">1. Inspect in person</h3>
              <p>Always visit the lodge and inspect the room physically before making any payment.</p>
            </div>
            <div>
              <h3 className="font-bold text-brand-charcoal">2. Verify utilities</h3>
              <p>Confirm borehole water schedules, prepaid meter availability, and waste disposal rules with the landlord.</p>
            </div>
            <div>
              <h3 className="font-bold text-brand-charcoal">3. Confirm tenancy terms</h3>
              <p>Request a written receipt and clear tenancy agreement directly from the property owner.</p>
            </div>
          </div>
        )}
      </div>

      {/* 5. Data & Privacy (Button) */}
      {user && (
        <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-3">
          <div>
            <h3 className="text-xs font-semibold text-brand-charcoal">Data & Privacy</h3>
            <p className="text-xs text-gray-500 leading-relaxed mt-1">
              Request permanent erasure of your account, saved properties, and enquiry history.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsDeleteModalOpen(true)}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <Trash2 size={14} />
            <span>Request Account & Data Deletion</span>
          </button>
        </div>
      )}

      {/* Sign Out Button */}
      {user && (
        <button
          type="button"
          onClick={logout}
          className="w-full p-4 bg-white hover:bg-red-50/60 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-center gap-2 text-xs font-bold text-red-600 transition-colors"
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      )}

      {/* 6. About LodgeHere */}
      <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm text-xs text-gray-500 space-y-2">
        <Wordmark size="sm" />
        <p className="leading-relaxed">
          Student accommodation discovery for ABSU, UNN, MOU, FUTO, and IMSU communities.
        </p>
      </div>

      {/* 7. Version centered at bottom */}
      <div className="pt-2 pb-2 text-center text-xs font-medium text-gray-400">
        Version 1.0.0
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