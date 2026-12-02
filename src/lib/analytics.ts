import { isSupabaseConfigured, supabase } from './supabase';

export type AnalyticsEventType =
  | 'landing_viewed'
  | 'cta_clicked'
  | 'faq_expanded'
  | 'school_selected'
  | 'explore_opened'
  | 'search_submitted'
  | 'filter_applied'
  | 'radius_changed'
  | 'listing_opened'
  | 'listing_saved'
  | 'listing_unsaved'
  | 'contact_phone_clicked'
  | 'contact_whatsapp_clicked'
  | 'listing_reported'
  | 'listing_submitted'
  | 'listing_approved'
  | 'listing_rejected'
  | 'data_deletion_requested';

const ATTRIBUTION_KEY = 'lh_session_attribution';

export interface SessionAttribution {
  referrer: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_term: string | null;
  utm_content: string | null;
  landing_path: string;
}

export function recordSessionAttribution(): SessionAttribution | null {
  if (typeof window === 'undefined') return null;
  try {
    const existing = sessionStorage.getItem(ATTRIBUTION_KEY);
    if (existing) {
      return JSON.parse(existing) as SessionAttribution;
    }

    const params = new URLSearchParams(window.location.search);
    const attribution: SessionAttribution = {
      referrer: document.referrer || null,
      utm_source: params.get('utm_source'),
      utm_medium: params.get('utm_medium'),
      utm_campaign: params.get('utm_campaign'),
      utm_term: params.get('utm_term'),
      utm_content: params.get('utm_content'),
      landing_path: window.location.pathname || '/'
    };
    sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(attribution));
    return attribution;
  } catch {
    return null;
  }
}

const getSessionId = (): string => {
  let sessionId = sessionStorage.getItem('lh_session_id');
  if (!sessionId) {
    sessionId = 'sess_' + Math.random().toString(36).substring(2, 12);
    sessionStorage.setItem('lh_session_id', sessionId);
  }
  return sessionId;
};

export async function trackEvent(
  eventName: AnalyticsEventType,
  properties: Record<string, unknown> = {},
  actorId?: string | null
): Promise<void> {
  const sessionId = getSessionId();
  const attribution = recordSessionAttribution();
  const eventPayload = {
    event_name: eventName,
    actor_id: actorId || null,
    session_id: sessionId,
    properties: {
      ...(attribution ? { attribution } : {}),
      ...properties,
      timestamp: new Date().toISOString(),
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown'
    }
  };

  if (isSupabaseConfigured()) {
    try {
      const client = supabase as any;
      await client.from('analytics_events').insert([eventPayload]);
    } catch {
      // Analytics must never throw or disrupt the user experience
    }
  }

  try {
    const existingEventsJson = localStorage.getItem('lh_local_analytics') || '[]';
    const existingEvents = JSON.parse(existingEventsJson);
    existingEvents.unshift(eventPayload);
    if (existingEvents.length > 50) existingEvents.length = 50;
    localStorage.setItem('lh_local_analytics', JSON.stringify(existingEvents));
  } catch {
    // Silent catch
  }
}
