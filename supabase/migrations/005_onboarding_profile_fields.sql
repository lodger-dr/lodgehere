-- ============================================================================
-- LODGEHERE MVP: 005_onboarding_profile_fields.sql
-- Add student onboarding completion, canonical school_id, and notification status
-- ============================================================================

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS school_id UUID REFERENCES public.schools(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS notification_status TEXT NOT NULL DEFAULT 'default'
    CHECK (notification_status IN ('default', 'granted', 'denied', 'dismissed'));

CREATE INDEX IF NOT EXISTS idx_users_school_id ON public.users(school_id);
