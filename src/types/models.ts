export type UserRole = 'student' | 'landlord' | 'admin';
export type AccountStatus = 'active' | 'suspended';
export type AdminRole = 'super_admin' | 'admin' | 'moderator';
export type ListingStatus =
  | 'draft'
  | 'pending_review'
  | 'published'
  | 'rejected'
  | 'changes_requested'
  | 'paused'
  | 'suspended'
  | 'archived';
export type AvailabilityStatus = 'available' | 'unavailable' | 'unknown';
export type PricePeriod = 'per_year' | 'per_semester' | 'per_month';
export type AccommodationType = 'single_room' | 'self_contain' | 'one_bedroom' | 'two_bedroom' | 'shared_apartment';
export type LandlordRelationship = 'owner' | 'caretaker' | 'agent';
export type PhotoCategory = 'exterior' | 'room' | 'facilities' | 'other';
export type VerificationDocumentType = 'government_id' | 'ownership_proof' | 'management_authorisation' | 'property_evidence';
export type OwnershipVerificationStatus = 'not_submitted' | 'pending_verification' | 'verified' | 'rejected' | 'changes_requested';
export type LandlordOnboardingStep = 'profile' | 'property' | 'location' | 'details' | 'photos' | 'verification' | 'review' | 'notifications';
export type KycStatus = 'not_started' | 'pending_review' | 'approved' | 'rejected' | 'resubmission_required';
export type LandlordAccountType = 'individual' | 'property_manager' | 'agent';
export type IdentityDocumentType = 'nin' | 'international_passport' | 'drivers_licence' | 'voters_card';
export type PropertyVerificationStatus =
  | 'draft'
  | 'pending_verification'
  | 'under_review'
  | 'verified'
  | 'rejected'
  | 'resubmission_required';

export interface School {
  id: string;
  name: string;
  short_name: string;
  slug: string;
  campus_latitude: number;
  campus_longitude: number;
  city_state: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface LandlordProfile {
  id: string;
  user_id: string;
  display_name: string;
  phone: string;
  whatsapp_number: string | null;
  declaration_agreed: boolean;
  verification_status: 'unverified' | 'verified' | 'suspended';
  verification_notes?: string | null;
  verification_doc_path?: string | null;
  verified_at?: string | null;
  relationship_type?: LandlordRelationship;
  business_name?: string | null;
  owner_name?: string | null;
  authorisation_confirmed?: boolean;
  profile_completed?: boolean;
  full_name?: string | null;
  phone_number?: string | null;
  account_type?: LandlordAccountType;
  kyc_status?: KycStatus;
  kyc_submitted_at?: string | null;
  kyc_reviewed_at?: string | null;
  kyc_rejection_reason?: string | null;
}

export interface ListingPhoto {
  id: string;
  listing_id: string;
  storage_path: string;
  sort_order: number;
  alt_text?: string | null;
  category?: string | null;
  is_cover?: boolean;
}

export interface ListingFeature {
  id: string;
  listing_id: string;
  feature_key: string;
  feature_label: string;
}

export interface Listing {
  id: string;
  landlord_id: string;
  title: string;
  description: string;
  price_amount: number;
  price_period: PricePeriod;
  accommodation_type: AccommodationType;
  availability: AvailabilityStatus;
  status: ListingStatus;
  rejection_reason?: string | null;
  review_feedback?: string | null;
  reviewed_by?: string | null;
  reviewed_at?: string | null;
  review_version?: number;
  available_rooms?: number;
  address: string;
  city?: string | null;
  neighbourhood?: string | null;
  rules?: string | null;
  onboarding_step?: string | null;
  ownership_verification_status?: OwnershipVerificationStatus;
  ownership_verification_feedback?: string | null;
  ownership_verified_by?: string | null;
  ownership_verified_at?: string | null;
  verification_status?: PropertyVerificationStatus;
  verification_submitted_at?: string | null;
  verification_reviewed_at?: string | null;
  verification_rejection_reason?: string | null;
  verified_at?: string | null;
  verification_documents?: PropertyVerificationDocument[];
  latitude: number;
  longitude: number;
  views_count: number;
  contact_clicks_count: number;
  created_at: string;
  updated_at: string;
  // Extended relationships
  photos: ListingPhoto[];
  features: ListingFeature[];
  landlord?: LandlordProfile;
  school_ids?: string[];
  distance_miles?: number;
}

export interface FilterState {
  searchQuery: string;
  radiusMiles: 5 | 10;
  minPrice?: number;
  maxPrice?: number;
  accommodationType?: AccommodationType | 'all';
  selectedFeatures: string[];
  sortBy: 'relevance' | 'distance' | 'price_low' | 'price_high';
}

export interface SavedListing {
  id: string;
  student_id: string;
  listing_id: string;
  created_at: string;
  listing?: Listing;
}

export interface Enquiry {
  id: string;
  student_id: string;
  listing_id: string;
  channel: 'phone' | 'whatsapp';
  created_at: string;
  listing?: Listing;
}

export interface ListingReport {
  id: string;
  listing_id: string;
  reporter_id?: string | null;
  reason: 'inaccurate_pricing' | 'already_taken' | 'fake_photos' | 'unresponsive_landlord' | 'scam_suspicion' | 'other';
  details?: string | null;
  status: 'pending' | 'investigating' | 'resolved' | 'dismissed';
  resolution_notes?: string | null;
  action_taken?: string | null;
  reviewed_by?: string | null;
  reviewed_at?: string | null;
  created_at: string;
  listing_title?: string;
}

export interface AdminUserRecord {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  role: UserRole;
  account_status: AccountStatus;
  school_id?: string | null;
  avatar_url?: string | null;
  suspended_at?: string | null;
  suspended_reason?: string | null;
  created_at: string;
  updated_at: string;
  saved_count?: number;
  enquiries_count?: number;
}

export interface AdminLandlordRecord {
  id: string;
  user_id: string;
  display_name: string;
  phone: string;
  whatsapp_number: string | null;
  verification_status: 'unverified' | 'verified' | 'suspended';
  verification_notes?: string | null;
  verification_doc_path?: string | null;
  verified_at?: string | null;
  created_at: string;
  full_name?: string | null;
  account_type?: LandlordAccountType;
  business_name?: string | null;
  kyc_status?: KycStatus;
  kyc_submitted_at?: string | null;
  kyc_reviewed_at?: string | null;
  kyc_rejection_reason?: string | null;
  user?: AdminUserRecord;
}

export interface PropertyReviewRecord {
  id: string;
  listing_id: string;
  admin_id: string;
  decision: 'approved' | 'rejected' | 'changes_requested' | 'suspended' | 'republished';
  reason?: string | null;
  feedback?: string | null;
  reviewed_version: number;
  snapshot?: Record<string, unknown>;
  created_at: string;
  admin_name?: string;
}

export interface AdminNotificationRecord {
  id: string;
  user_id?: string | null;
  audience: 'admin' | 'landlord' | 'student';
  type: string;
  title: string;
  message: string;
  entity_type?: string | null;
  entity_id?: string | null;
  is_read: boolean;
  created_at: string;
}

export interface AdminActivityLogRecord {
  id: string;
  admin_id: string;
  actor_role?: string | null;
  entity_type: string;
  entity_id: string;
  action: string;
  reason?: string | null;
  previous_values?: Record<string, unknown> | null;
  new_values?: Record<string, unknown> | null;
  created_at: string;
  admin_email?: string;
  admin_name?: string;
}

export interface AdminSecurityEventRecord {
  id: string;
  actor_id?: string | null;
  event_type: string;
  severity: 'info' | 'warning' | 'critical';
  details: Record<string, unknown>;
  created_at: string;
}

export interface AdminPermissionRecord {
  user_id: string;
  admin_role: AdminRole;
  is_active: boolean;
  granted_by?: string | null;
  created_at: string;
  user?: {
    email: string;
    full_name: string | null;
    account_status: AccountStatus;
  };
}


export interface PropertyVerificationDocument {
  id: string;
  listing_id: string;
  landlord_id?: string;
  document_type: VerificationDocumentType;
  doc_type?: string;
  storage_path: string;
  file_name?: string;
  mime_type?: string;
  status?: 'pending' | 'approved' | 'rejected' | 'correction_requested';
  reviewer_note?: string | null;
  is_active?: boolean;
  replaced_by?: string | null;
  reviewed_by?: string | null;
  reviewed_at?: string | null;
  created_at?: string;
}

export interface LandlordKycSubmission {
  id: string;
  landlord_id: string;
  identity_document_type: IdentityDocumentType;
  identity_verification_reference: string;
  identity_document_path?: string | null;
  business_auth_document_path?: string | null;
  residential_address: string;
  state: string;
  lga: string;
  verification_status: Exclude<KycStatus, 'not_started'>;
  reviewer_notes?: string | null;
  reviewed_by?: string | null;
  submitted_at: string;
  reviewed_at?: string | null;
  rejection_reason?: string | null;
  created_at?: string;
  updated_at?: string;
  landlord?: AdminLandlordRecord;
}

export interface LandlordBannerDismissal {
  id: string;
  landlord_id: string;
  banner_type: string;
  dismissed_at: string;
  show_again_at: string;
}
