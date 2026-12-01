import { isSupabaseConfigured, supabase } from './supabase';

export type AnalyticsEventType =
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
  const eventPayload = {
    event_name: eventName,
    actor_id: actorId || null,
    session_id: sessionId,
    properties: {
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
