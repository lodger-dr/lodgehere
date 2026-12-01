
export type UserRole = 'student' | 'lecturer' | 'landlord' | 'admin';
export type ListingStatus = 'draft' | 'pending_review' | 'published' | 'rejected' | 'paused' | 'archived';
export type AvailabilityStatus = 'available' | 'unavailable' | 'unknown';
export type PricePeriod = 'per_year' | 'per_semester' | 'per_month';
export type AccommodationType = 'single_room' | 'self_contain' | 'one_bedroom' | 'two_bedroom' | 'shared_apartment';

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
}

export interface ListingPhoto {
  id: string;
  listing_id: string;
  storage_path: string;
  sort_order: number;
  alt_text?: string | null;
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
  address: string;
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
  reviewed_by?: string | null;
  reviewed_at?: string | null;
  created_at: string;
  listing_title?: string;
}
