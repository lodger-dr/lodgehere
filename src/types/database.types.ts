export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string | null
          phone: string | null
          full_name: string | null
          role: 'student' | 'lecturer' | 'landlord' | 'admin'
          avatar_url: string | null
          school_id: string | null
          onboarding_completed: boolean
          notification_status: 'default' | 'granted' | 'denied' | 'dismissed'
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email?: string | null
          phone?: string | null
          full_name?: string | null
          role?: 'student' | 'lecturer' | 'landlord' | 'admin'
          avatar_url?: string | null
          school_id?: string | null
          onboarding_completed?: boolean
          notification_status?: 'default' | 'granted' | 'denied' | 'dismissed'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string | null
          phone?: string | null
          full_name?: string | null
          role?: 'student' | 'lecturer' | 'landlord' | 'admin'
          avatar_url?: string | null
          school_id?: string | null
          onboarding_completed?: boolean
          notification_status?: 'default' | 'granted' | 'denied' | 'dismissed'
          created_at?: string
          updated_at?: string
        }
      }
      schools: {
        Row: {
          id: string
          name: string
          short_name: string
          slug: string
          campus_latitude: number
          campus_longitude: number
          city_state: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          short_name: string
          slug: string
          campus_latitude: number
          campus_longitude: number
          city_state: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          short_name?: string
          slug?: string
          campus_latitude?: number
          campus_longitude?: number
          city_state?: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      landlord_profiles: {
        Row: {
          id: string
          user_id: string
          display_name: string
          phone: string
          whatsapp_number: string | null
          declaration_agreed: boolean
          verification_status: 'unverified' | 'verified' | 'suspended'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          display_name: string
          phone: string
          whatsapp_number?: string | null
          declaration_agreed?: boolean
          verification_status?: 'unverified' | 'verified' | 'suspended'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          display_name?: string
          phone?: string
          whatsapp_number?: string | null
          declaration_agreed?: boolean
          verification_status?: 'unverified' | 'verified' | 'suspended'
          created_at?: string
          updated_at?: string
        }
      }
      listings: {
        Row: {
          id: string
          landlord_id: string
          title: string
          description: string
          price_amount: number
          price_period: 'per_year' | 'per_semester' | 'per_month'
          accommodation_type: 'single_room' | 'self_contain' | 'one_bedroom' | 'two_bedroom' | 'shared_apartment'
          availability: 'available' | 'unavailable' | 'unknown'
          status: 'draft' | 'pending_review' | 'published' | 'rejected' | 'paused' | 'archived'
          rejection_reason: string | null
          address: string
          latitude: number
          longitude: number
          views_count: number
          contact_clicks_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          landlord_id: string
          title: string
          description: string
          price_amount: number
          price_period: 'per_year' | 'per_semester' | 'per_month'
          accommodation_type: 'single_room' | 'self_contain' | 'one_bedroom' | 'two_bedroom' | 'shared_apartment'
          availability?: 'available' | 'unavailable' | 'unknown'
          status?: 'draft' | 'pending_review' | 'published' | 'rejected' | 'paused' | 'archived'
          rejection_reason?: string | null
          address: string
          latitude: number
          longitude: number
          views_count?: number
          contact_clicks_count?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          landlord_id?: string
          title?: string
          description?: string
          price_amount?: number
          price_period?: 'per_year' | 'per_semester' | 'per_month'
          accommodation_type?: 'single_room' | 'self_contain' | 'one_bedroom' | 'two_bedroom' | 'shared_apartment'
          availability?: 'available' | 'unavailable' | 'unknown'
          status?: 'draft' | 'pending_review' | 'published' | 'rejected' | 'paused' | 'archived'
          rejection_reason?: string | null
          address?: string
          latitude?: number
          longitude?: number
          views_count?: number
          contact_clicks_count?: number
          created_at?: string
          updated_at?: string
        }
      }
      listing_photos: {
        Row: {
          id: string
          listing_id: string
          storage_path: string
          sort_order: number
          alt_text: string | null
          created_at: string
        }
        Insert: {
          id?: string
          listing_id: string
          storage_path: string
          sort_order?: number
          alt_text?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          listing_id?: string
          storage_path?: string
          sort_order?: number
          alt_text?: string | null
          created_at?: string
        }
      }
      listing_features: {
        Row: {
          id: string
          listing_id: string
          feature_key: string
          feature_label: string
          created_at: string
        }
        Insert: {
          id?: string
          listing_id: string
          feature_key: string
          feature_label: string
          created_at?: string
        }
        Update: {
          id?: string
          listing_id?: string
          feature_key?: string
          feature_label?: string
          created_at?: string
        }
      }
      saved_listings: {
        Row: {
          id: string
          student_id: string
          listing_id: string
          created_at: string
        }
        Insert: {
          id?: string
          student_id: string
          listing_id: string
          created_at?: string
        }
        Update: {
          id?: string
          student_id?: string
          listing_id?: string
          created_at?: string
        }
      }
      enquiries: {
        Row: {
          id: string
          student_id: string
          listing_id: string
          channel: 'phone' | 'whatsapp'
          created_at: string
        }
        Insert: {
          id?: string
          student_id: string
          listing_id: string
          channel: 'phone' | 'whatsapp'
          created_at?: string
        }
        Update: {
          id?: string
          student_id?: string
          listing_id?: string
          channel?: 'phone' | 'whatsapp'
          created_at?: string
        }
      }
      listing_reports: {
        Row: {
          id: string
          listing_id: string
          reporter_id: string | null
          reason: 'inaccurate_pricing' | 'already_taken' | 'fake_photos' | 'unresponsive_landlord' | 'scam_suspicion' | 'other'
          details: string | null
          status: 'pending' | 'investigating' | 'resolved' | 'dismissed'
          reviewed_by: string | null
          reviewed_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          listing_id: string
          reporter_id?: string | null
          reason: 'inaccurate_pricing' | 'already_taken' | 'fake_photos' | 'unresponsive_landlord' | 'scam_suspicion' | 'other'
          details?: string | null
          status?: 'pending' | 'investigating' | 'resolved' | 'dismissed'
          reviewed_by?: string | null
          reviewed_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          listing_id?: string
          reporter_id?: string | null
          reason?: 'inaccurate_pricing' | 'already_taken' | 'fake_photos' | 'unresponsive_landlord' | 'scam_suspicion' | 'other'
          details?: string | null
          status?: 'pending' | 'investigating' | 'resolved' | 'dismissed'
          reviewed_by?: string | null
          reviewed_at?: string | null
          created_at?: string
        }
      }
      analytics_events: {
        Row: {
          id: string
          actor_id: string | null
          session_id: string | null
          event_name: string
          properties: Json
          created_at: string
        }
        Insert: {
          id?: string
          actor_id?: string | null
          session_id?: string | null
          event_name: string
          properties?: Json
          created_at?: string
        }
        Update: {
          id?: string
          actor_id?: string | null
          session_id?: string | null
          event_name?: string
          properties?: Json
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
