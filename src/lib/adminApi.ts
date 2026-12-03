import { supabase, isSupabaseConfigured } from './supabase';
import {
  AdminActivityLogRecord,
  AdminLandlordRecord,
  AdminNotificationRecord,
  AdminPermissionRecord,
  AdminRole,
  AdminSecurityEventRecord,
  AdminUserRecord,
  Listing,
  ListingReport,
  PropertyReviewRecord,
  LandlordKycSubmission
} from '../types/models';

export interface AdminDashboardSnapshot {
  users: AdminUserRecord[];
  landlords: AdminLandlordRecord[];
  listings: Listing[];
  reports: ListingReport[];
  notifications: AdminNotificationRecord[];
  activityLogs: AdminActivityLogRecord[];
  securityEvents: AdminSecurityEventRecord[];
  adminPermissions: AdminPermissionRecord[];
  propertyReviews: PropertyReviewRecord[];
  kycSubmissions: LandlordKycSubmission[];
  currentAdminRole: AdminRole;
}

const sb = supabase as any;

export async function fetchAdminDashboardData(currentUserId: string): Promise<AdminDashboardSnapshot> {
  if (!isSupabaseConfigured()) {
    return {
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
    };
  }

  const [
    usersRes,
    landlordsRes,
    listingsRes,
    reportsRes,
    notificationsRes,
    logsRes,
    securityRes,
    permsRes,
    reviewsRes,
    savedRes,
    enquiriesRes,
    kycRes
  ] = await Promise.all([
    sb.from('users').select('*').order('created_at', { ascending: false }),
    sb.from('landlord_profiles').select('*').order('created_at', { ascending: false }),
    sb
      .from('listings')
      .select(`
        id, title, description, accommodation_type, price_amount, price_period,
        address, latitude, longitude, status, availability, available_rooms,
        views_count, contact_clicks_count, rejection_reason, review_feedback,
        reviewed_by, reviewed_at, review_version, ownership_verification_status,
        ownership_verification_feedback, ownership_verified_by, ownership_verified_at,
        verification_status, verification_submitted_at, verification_reviewed_at, verification_rejection_reason, verified_at,
        landlord_id, created_at, updated_at,
        listing_photos ( id, storage_path, sort_order, alt_text ),
        listing_features ( id, feature_key, feature_label ),
        listing_schools ( school_id ),
        property_verification_documents ( * ),
        landlord_profiles:landlord_id ( id, user_id, display_name, phone, whatsapp_number, declaration_agreed, verification_status, verification_notes, verification_doc_path, verified_at )
      `)
      .order('created_at', { ascending: false }),
    sb.from('listing_reports').select('*').order('created_at', { ascending: false }),
    sb.from('notifications').select('*').eq('audience', 'admin').order('created_at', { ascending: false }).limit(100),
    sb.from('moderation_logs').select('*').order('created_at', { ascending: false }).limit(200),
    sb.from('admin_security_events').select('*').order('created_at', { ascending: false }).limit(100),
    sb.from('admin_permissions').select('*').order('created_at', { ascending: false }),
    sb.from('property_reviews').select('*').order('created_at', { ascending: false }).limit(200),
    sb.from('saved_listings').select('student_id'),
    sb.from('enquiries').select('student_id'),
    sb.from('landlord_kyc_submissions').select('*').order('submitted_at', { ascending: false })
  ]);

  const rawUsers: any[] = usersRes.data || [];
  const userMap = new Map<string, any>(rawUsers.map((u) => [u.id, u]));

  const savedCounts = new Map<string, number>();
  for (const row of savedRes.data || []) {
    savedCounts.set(row.student_id, (savedCounts.get(row.student_id) || 0) + 1);
  }
  const enquiryCounts = new Map<string, number>();
  for (const row of enquiriesRes.data || []) {
    enquiryCounts.set(row.student_id, (enquiryCounts.get(row.student_id) || 0) + 1);
  }

  const users: AdminUserRecord[] = rawUsers.map((u) => ({
    id: u.id,
    email: u.email || '',
    full_name: u.full_name || null,
    phone: u.phone || null,
    role: u.role,
    account_status: u.account_status || 'active',
    school_id: u.school_id || null,
    avatar_url: u.avatar_url || null,
    suspended_at: u.suspended_at || null,
    suspended_reason: u.suspended_reason || null,
    created_at: u.created_at,
    updated_at: u.updated_at,
    saved_count: savedCounts.get(u.id) || 0,
    enquiries_count: enquiryCounts.get(u.id) || 0
  }));

  const landlords: AdminLandlordRecord[] = (landlordsRes.data || []).map((lp: any) => {
    const owner = userMap.get(lp.user_id);
    return {
      id: lp.id,
      user_id: lp.user_id,
      display_name: lp.display_name,
      phone: lp.phone,
      whatsapp_number: lp.whatsapp_number || null,
      verification_status: lp.verification_status || 'unverified',
      verification_notes: lp.verification_notes || null,
      verification_doc_path: lp.verification_doc_path || null,
      verified_at: lp.verified_at || null,
      full_name: lp.full_name || lp.display_name || null,
      account_type: lp.account_type || 'individual',
      business_name: lp.business_name || null,
      kyc_status: lp.kyc_status || 'not_started',
      kyc_submitted_at: lp.kyc_submitted_at || null,
      kyc_reviewed_at: lp.kyc_reviewed_at || null,
      kyc_rejection_reason: lp.kyc_rejection_reason || null,
      created_at: lp.created_at,
      user: owner ? users.find((u) => u.id === owner.id) : undefined
    };
  });

  const listings: Listing[] = (listingsRes.data || []).map((item: any) => ({
    id: item.id,
    landlord_id: item.landlord_id,
    title: item.title,
    description: item.description,
    price_amount: Number(item.price_amount),
    price_period: item.price_period,
    accommodation_type: item.accommodation_type,
    availability: item.availability,
    status: item.status,
    rejection_reason: item.rejection_reason || null,
    review_feedback: item.review_feedback || null,
    reviewed_by: item.reviewed_by || null,
    reviewed_at: item.reviewed_at || null,
    review_version: item.review_version || 1,
    ownership_verification_status: item.ownership_verification_status || 'not_submitted',
    ownership_verification_feedback: item.ownership_verification_feedback || null,
    ownership_verified_by: item.ownership_verified_by || null,
    ownership_verified_at: item.ownership_verified_at || null,
    verification_status: item.verification_status || 'draft',
    verification_submitted_at: item.verification_submitted_at || null,
    verification_reviewed_at: item.verification_reviewed_at || null,
    verification_rejection_reason: item.verification_rejection_reason || null,
    verified_at: item.verified_at || null,
    verification_documents: item.property_verification_documents || [],
    available_rooms: item.available_rooms ?? 1,
    address: item.address,
    latitude: Number(item.latitude),
    longitude: Number(item.longitude),
    views_count: item.views_count || 0,
    contact_clicks_count: item.contact_clicks_count || 0,
    created_at: item.created_at,
    updated_at: item.updated_at,
    photos: (item.listing_photos || []).sort((a: any, b: any) => (a.sort_order || 0) - (b.sort_order || 0)),
    features: item.listing_features || [],
    school_ids: (item.listing_schools || []).map((s: any) => s.school_id),
    landlord: item.landlord_profiles || undefined
  }));

  const listingMap = new Map<string, Listing>(listings.map((l) => [l.id, l]));

  const reports: ListingReport[] = (reportsRes.data || []).map((r: any) => ({
    ...r,
    listing_title: listingMap.get(r.listing_id)?.title || 'Unknown Property'
  }));

  const activityLogs: AdminActivityLogRecord[] = (logsRes.data || []).map((log: any) => {
    const actor = userMap.get(log.admin_id);
    return {
      ...log,
      admin_email: actor?.email || undefined,
      admin_name: actor?.full_name || actor?.email || 'System Admin'
    };
  });

  const adminPermissions: AdminPermissionRecord[] = (permsRes.data || []).map((p: any) => {
    const u = userMap.get(p.user_id);
    return {
      ...p,
      user: u
        ? {
            email: u.email || '',
            full_name: u.full_name || null,
            account_status: u.account_status || 'active'
          }
        : undefined
    };
  });

  const propertyReviews: PropertyReviewRecord[] = (reviewsRes.data || []).map((pr: any) => {
    const actor = userMap.get(pr.admin_id);
    return {
      ...pr,
      admin_name: actor?.full_name || actor?.email || 'Admin'
    };
  });

  const myPerm = adminPermissions.find((p) => p.user_id === currentUserId && p.is_active);
  const currentAdminRole: AdminRole = myPerm?.admin_role || 'super_admin';

  const landlordMap = new Map<string, AdminLandlordRecord>(landlords.map((l) => [l.id, l]));
  const kycSubmissions: LandlordKycSubmission[] = (kycRes.data || []).map((k: any) => ({
    ...k,
    landlord: landlordMap.get(k.landlord_id)
  }));

  return {
    users,
    landlords,
    listings,
    reports,
    notifications: notificationsRes.data || [],
    activityLogs,
    securityEvents: securityRes.data || [],
    adminPermissions,
    propertyReviews,
    kycSubmissions,
    currentAdminRole
  };
}

export async function reviewListingRpc(
  listingId: string,
  decision: 'approve' | 'reject' | 'request_changes' | 'suspend' | 'republish',
  reason?: string,
  feedback?: string
) {
  const { data, error } = await sb.rpc('admin_review_listing', {
    p_listing_id: listingId,
    p_decision: decision,
    p_reason: reason || null,
    p_feedback: feedback || null
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function updateListingDetailsRpc(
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
) {
  const { data, error } = await sb.rpc('admin_update_listing_details', {
    p_listing_id: listingId,
    p_title: payload.title,
    p_description: payload.description,
    p_price_amount: payload.price_amount,
    p_price_period: payload.price_period,
    p_address: payload.address,
    p_available_rooms: payload.available_rooms,
    p_availability: payload.availability
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function setUserAccountStatusRpc(
  targetUserId: string,
  status: 'active' | 'suspended',
  reason?: string
) {
  const { data, error } = await sb.rpc('admin_set_user_status', {
    p_target_user_id: targetUserId,
    p_status: status,
    p_reason: reason || null
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function verifyLandlordRpc(
  landlordProfileId: string,
  status: 'verified' | 'unverified' | 'suspended',
  notes?: string
) {
  const { data, error } = await sb.rpc('admin_verify_landlord', {
    p_landlord_profile_id: landlordProfileId,
    p_status: status,
    p_notes: notes || null
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function resolveReportRpc(
  reportId: string,
  status: 'investigating' | 'resolved' | 'dismissed',
  resolutionNotes?: string,
  actionTaken?: string
) {
  const { data, error } = await sb.rpc('admin_resolve_report', {
    p_report_id: reportId,
    p_status: status,
    p_resolution_notes: resolutionNotes || null,
    p_action_taken: actionTaken || null
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function manageAdminRoleRpc(
  targetEmail: string,
  adminRole: AdminRole,
  isActive: boolean
) {
  const { data, error } = await sb.rpc('admin_manage_role', {
    p_target_email: targetEmail,
    p_admin_role: adminRole,
    p_is_active: isActive
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function logAdminSecurityEvent(
  eventType: string,
  severity: 'info' | 'warning' | 'critical' = 'info',
  details: Record<string, unknown> = {}
) {
  if (!isSupabaseConfigured()) return;
  await sb.rpc('admin_log_security_event', {
    p_event_type: eventType,
    p_severity: severity,
    p_details: details
  });
}

export async function markAdminNotificationRead(notificationId?: string, markAll = false) {
  if (!isSupabaseConfigured()) return;
  if (markAll) {
    await sb.from('notifications').update({ is_read: true }).eq('audience', 'admin').eq('is_read', false);
  } else if (notificationId) {
    await sb.from('notifications').update({ is_read: true }).eq('id', notificationId);
  }
}

export async function getSignedPrivateFileUrl(bucket: string, path: string): Promise<string | null> {
  if (!isSupabaseConfigured() || !path) return null;
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, 300);
  if (error) return null;
  return data?.signedUrl || null;
}

export async function reviewPropertyVerificationRpc(
  listingId: string,
  decision: 'verified' | 'rejected' | 'changes_requested',
  feedback?: string
) {
  const { data, error } = await sb.rpc('admin_review_property_verification', {
    p_listing_id: listingId,
    p_decision: decision,
    p_feedback: feedback || null
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function getLandlordKycDocSignedUrl(storagePath: string): Promise<string | null> {
  if (!isSupabaseConfigured() || !storagePath) return null;
  const { data, error } = await supabase.storage
    .from('landlord-verification-docs')
    .createSignedUrl(storagePath, 300);
  if (error) {
    console.warn('Failed to create KYC doc signed URL:', error.message);
    return null;
  }
  return data?.signedUrl || null;
}

export async function reviewLandlordKycRpc(
  submissionId: string,
  decision: 'approved' | 'rejected' | 'resubmission_required',
  rejectionReason?: string,
  notes?: string
) {
  const { data, error } = await sb.rpc('admin_review_landlord_kyc', {
    p_submission_id: submissionId,
    p_decision: decision,
    p_rejection_reason: rejectionReason || null,
    p_notes: notes || null
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function reviewPropertyStatusRpc(
  listingId: string,
  decision: 'under_review' | 'verified' | 'rejected' | 'resubmission_required',
  reason?: string
) {
  const { data, error } = await sb.rpc('admin_review_property_status', {
    p_listing_id: listingId,
    p_decision: decision,
    p_reason: reason || null
  });
  if (error) throw new Error(error.message);
  return data;
}
