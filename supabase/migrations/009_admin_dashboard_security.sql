-- ============================================================================
-- LODGEHERE: 009_admin_dashboard_security.sql
-- Admin Dashboard schema extensions, RBAC, MFA-aware RPCs, Audit Logs,
-- Notifications, Property Reviews, and Storage Security
-- ============================================================================

-- 1. EXTEND public.users WITH ACCOUNT STATUS & SUSPENSION METADATA
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS account_status TEXT NOT NULL DEFAULT 'active'
    CHECK (account_status IN ('active', 'suspended')),
  ADD COLUMN IF NOT EXISTS suspended_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS suspended_reason TEXT,
  ADD COLUMN IF NOT EXISTS suspended_by UUID REFERENCES public.users(id);

CREATE INDEX IF NOT EXISTS idx_users_role_status ON public.users(role, account_status);

-- 2. ADMIN PERMISSIONS TABLE (RBAC: super_admin, admin, moderator)
CREATE TABLE IF NOT EXISTS public.admin_permissions (
  user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  admin_role TEXT NOT NULL DEFAULT 'admin' CHECK (admin_role IN ('super_admin', 'admin', 'moderator')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  granted_by UUID REFERENCES public.users(id),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_permissions ENABLE ROW LEVEL SECURITY;

INSERT INTO public.admin_permissions (user_id, admin_role, is_active)
SELECT id, 'super_admin', true
FROM public.users
WHERE role = 'admin'
ON CONFLICT (user_id) DO NOTHING;

-- 3. EXTEND public.landlord_profiles WITH VERIFICATION METADATA
ALTER TABLE public.landlord_profiles
  ADD COLUMN IF NOT EXISTS verification_notes TEXT,
  ADD COLUMN IF NOT EXISTS verification_doc_path TEXT,
  ADD COLUMN IF NOT EXISTS verified_by UUID REFERENCES public.users(id),
  ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ;

-- 4. EXTEND public.listings FOR FULL MODERATION WORKFLOW
DO $$
DECLARE
  c_name TEXT;
BEGIN
  SELECT conname INTO c_name
  FROM pg_constraint
  WHERE conrelid = 'public.listings'::regclass
    AND contype = 'c'
    AND pg_get_constraintdef(oid) LIKE '%pending_review%';
  IF c_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.listings DROP CONSTRAINT %I', c_name);
  END IF;
END $$;

ALTER TABLE public.listings
  ADD CONSTRAINT listings_status_check
  CHECK (status IN (
    'draft',
    'pending_review',
    'published',
    'rejected',
    'changes_requested',
    'paused',
    'suspended',
    'archived'
  ));

ALTER TABLE public.listings
  ADD COLUMN IF NOT EXISTS available_rooms INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS review_feedback TEXT,
  ADD COLUMN IF NOT EXISTS reviewed_by UUID REFERENCES public.users(id),
  ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS review_version INTEGER NOT NULL DEFAULT 1;

-- 5. PROPERTY REVIEWS TABLE (Immutable review decision history & version snapshot)
CREATE TABLE IF NOT EXISTS public.property_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  admin_id UUID NOT NULL REFERENCES public.users(id),
  decision TEXT NOT NULL CHECK (decision IN (
    'approved',
    'rejected',
    'changes_requested',
    'suspended',
    'republished'
  )),
  reason TEXT,
  feedback TEXT,
  reviewed_version INTEGER NOT NULL DEFAULT 1,
  snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_property_reviews_listing ON public.property_reviews(listing_id, created_at DESC);
ALTER TABLE public.property_reviews ENABLE ROW LEVEL SECURITY;

-- 6. EXTEND public.listing_reports
ALTER TABLE public.listing_reports
  ADD COLUMN IF NOT EXISTS resolution_notes TEXT,
  ADD COLUMN IF NOT EXISTS action_taken TEXT;

-- 7. NOTIFICATIONS TABLE (Admin & Landlord/Student notifications)
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  audience TEXT NOT NULL DEFAULT 'admin' CHECK (audience IN ('admin', 'landlord', 'student')),
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_audience_read ON public.notifications(audience, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON public.notifications(user_id, is_read, created_at DESC);
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- 8. EXTEND public.moderation_logs (Immutable Server-Side Activity Logs)
ALTER TABLE public.moderation_logs
  ADD COLUMN IF NOT EXISTS actor_role TEXT,
  ADD COLUMN IF NOT EXISTS previous_values JSONB,
  ADD COLUMN IF NOT EXISTS new_values JSONB,
  ADD COLUMN IF NOT EXISTS metadata JSONB NOT NULL DEFAULT '{}'::jsonb;

CREATE INDEX IF NOT EXISTS idx_moderation_logs_created ON public.moderation_logs(created_at DESC);

-- 9. ADMIN SECURITY EVENTS TABLE
CREATE TABLE IF NOT EXISTS public.admin_security_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'critical')),
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admin_security_events_created ON public.admin_security_events(created_at DESC);
ALTER TABLE public.admin_security_events ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- HELPER AUTHORIZATION FUNCTIONS
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM public.users u
    LEFT JOIN public.admin_permissions ap ON ap.user_id = u.id
    WHERE u.id = auth.uid()
      AND u.role = 'admin'
      AND u.account_status = 'active'
      AND (ap.user_id IS NULL OR ap.is_active = true)
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM public.users u
    JOIN public.admin_permissions ap ON ap.user_id = u.id
    WHERE u.id = auth.uid()
      AND u.role = 'admin'
      AND u.account_status = 'active'
      AND ap.is_active = true
      AND ap.admin_role = 'super_admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Verify admin + MFA assurance (aal2 required when verified MFA factor exists)
CREATE OR REPLACE FUNCTION public.require_admin_mfa()
RETURNS UUID AS $$
DECLARE
  v_uid UUID;
  v_has_mfa BOOLEAN;
  v_aal TEXT;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: Admin privileges required';
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM auth.mfa_factors
    WHERE user_id = v_uid AND status = 'verified'
  ) INTO v_has_mfa;

  v_aal := COALESCE(auth.jwt() ->> 'aal', 'aal1');
  IF v_has_mfa AND v_aal <> 'aal2' THEN
    RAISE EXCEPTION 'MFA verification (aal2) required for privileged admin operations';
  END IF;

  RETURN v_uid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- HARDENED RLS POLICIES
-- ============================================================================

DROP POLICY IF EXISTS "Admins can view admin permissions" ON public.admin_permissions;
CREATE POLICY "Admins can view admin permissions"
  ON public.admin_permissions FOR SELECT
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can view all property reviews" ON public.property_reviews;
CREATE POLICY "Admins can view all property reviews"
  ON public.property_reviews FOR SELECT
  USING (public.is_admin());

DROP POLICY IF EXISTS "Landlords can view reviews for own properties" ON public.property_reviews;
CREATE POLICY "Landlords can view reviews for own properties"
  ON public.property_reviews FOR SELECT
  USING (
    listing_id IN (
      SELECT l.id FROM public.listings l
      JOIN public.landlord_profiles lp ON lp.id = l.landlord_id
      WHERE lp.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Public can view published and available listings" ON public.listings;
CREATE POLICY "Public can view published and available listings"
  ON public.listings FOR SELECT
  USING (
    public.is_admin()
    OR (
      status = 'published'
      AND availability = 'available'
      AND EXISTS (
        SELECT 1 FROM public.landlord_profiles lp
        JOIN public.users u ON u.id = lp.user_id
        WHERE lp.id = listings.landlord_id
          AND lp.verification_status <> 'suspended'
          AND u.account_status = 'active'
      )
    )
  );

DROP POLICY IF EXISTS "Landlords can update their own listings" ON public.listings;
CREATE POLICY "Landlords can update their own listings"
  ON public.listings FOR UPDATE
  USING (
    landlord_id IN (SELECT id FROM public.landlord_profiles WHERE user_id = auth.uid())
  )
  WITH CHECK (
    landlord_id IN (SELECT id FROM public.landlord_profiles WHERE user_id = auth.uid())
    AND status IN ('draft', 'pending_review', 'paused', 'archived')
  );

DROP POLICY IF EXISTS "Users can view their own submitted reports" ON public.listing_reports;
CREATE POLICY "Users can view their own submitted reports"
  ON public.listing_reports FOR SELECT
  USING (reporter_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Users can view own notifications" ON public.notifications;
CREATE POLICY "Users can view own notifications"
  ON public.notifications FOR SELECT
  USING (
    user_id = auth.uid()
    OR (audience = 'admin' AND public.is_admin())
  );

DROP POLICY IF EXISTS "Users can mark own notifications read" ON public.notifications;
CREATE POLICY "Users can mark own notifications read"
  ON public.notifications FOR UPDATE
  USING (
    user_id = auth.uid()
    OR (audience = 'admin' AND public.is_admin())
  )
  WITH CHECK (
    user_id = auth.uid()
    OR (audience = 'admin' AND public.is_admin())
  );

DROP POLICY IF EXISTS "Admins can view moderation logs" ON public.moderation_logs;
CREATE POLICY "Admins can view moderation logs"
  ON public.moderation_logs FOR SELECT
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can create moderation logs" ON public.moderation_logs;

DROP POLICY IF EXISTS "Admins can view security events" ON public.admin_security_events;
CREATE POLICY "Admins can view security events"
  ON public.admin_security_events FOR SELECT
  USING (public.is_admin());

-- ============================================================================
-- PRIVILEGED ADMIN RPCs (Atomic, Validated, Audited)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.admin_review_listing(
  p_listing_id UUID,
  p_decision TEXT,
  p_reason TEXT DEFAULT NULL,
  p_feedback TEXT DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
  v_admin_id UUID;
  v_listing RECORD;
  v_landlord_user_id UUID;
  v_new_status TEXT;
  v_review_decision TEXT;
  v_notif_title TEXT;
  v_notif_msg TEXT;
BEGIN
  v_admin_id := public.require_admin_mfa();

  IF p_decision NOT IN ('approve', 'reject', 'request_changes', 'suspend', 'republish') THEN
    RAISE EXCEPTION 'Invalid review decision: %', p_decision;
  END IF;

  IF p_decision IN ('reject', 'request_changes', 'suspend') AND COALESCE(NULLIF(TRIM(p_reason), ''), NULLIF(TRIM(p_feedback), '')) IS NULL THEN
    RAISE EXCEPTION 'A clear reason or feedback is required for this decision';
  END IF;

  SELECT l.*, lp.user_id AS owner_user_id
  INTO v_listing
  FROM public.listings l
  JOIN public.landlord_profiles lp ON lp.id = l.landlord_id
  WHERE l.id = p_listing_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Listing not found';
  END IF;

  v_landlord_user_id := v_listing.owner_user_id;

  IF p_decision IN ('approve', 'republish') THEN
    v_new_status := 'published';
    v_review_decision := CASE WHEN p_decision = 'republish' THEN 'republished' ELSE 'approved' END;
    v_notif_title := 'Property Approved';
    v_notif_msg := format('Your property "%s" has been approved and is now live for students.', v_listing.title);
  ELSIF p_decision = 'reject' THEN
    v_new_status := 'rejected';
    v_review_decision := 'rejected';
    v_notif_title := 'Property Submission Rejected';
    v_notif_msg := format('Your property "%s" was rejected. Reason: %s', v_listing.title, COALESCE(p_reason, p_feedback));
  ELSIF p_decision = 'request_changes' THEN
    v_new_status := 'changes_requested';
    v_review_decision := 'changes_requested';
    v_notif_title := 'Changes Requested on Property';
    v_notif_msg := format('Please update "%s" and resubmit. Feedback: %s', v_listing.title, COALESCE(p_feedback, p_reason));
  ELSE
    v_new_status := 'suspended';
    v_review_decision := 'suspended';
    v_notif_title := 'Property Suspended';
    v_notif_msg := format('Your property "%s" has been suspended. Reason: %s', v_listing.title, COALESCE(p_reason, p_feedback));
  END IF;

  UPDATE public.listings
  SET
    status = v_new_status,
    rejection_reason = CASE WHEN v_new_status IN ('rejected', 'suspended') THEN COALESCE(p_reason, p_feedback) ELSE NULL END,
    review_feedback = CASE WHEN v_new_status = 'changes_requested' THEN COALESCE(p_feedback, p_reason) ELSE review_feedback END,
    reviewed_by = v_admin_id,
    reviewed_at = now(),
    updated_at = now()
  WHERE id = p_listing_id;

  INSERT INTO public.property_reviews (
    listing_id, admin_id, decision, reason, feedback, reviewed_version, snapshot
  ) VALUES (
    p_listing_id,
    v_admin_id,
    v_review_decision,
    p_reason,
    p_feedback,
    COALESCE(v_listing.review_version, 1),
    jsonb_build_object(
      'title', v_listing.title,
      'price_amount', v_listing.price_amount,
      'price_period', v_listing.price_period,
      'accommodation_type', v_listing.accommodation_type,
      'address', v_listing.address,
      'previous_status', v_listing.status
    )
  );

  INSERT INTO public.notifications (user_id, audience, type, title, message, entity_type, entity_id)
  VALUES (v_landlord_user_id, 'landlord', 'property_review', v_notif_title, v_notif_msg, 'listing', p_listing_id);

  INSERT INTO public.moderation_logs (
    admin_id, actor_role, entity_type, entity_id, action, reason, previous_values, new_values
  ) VALUES (
    v_admin_id,
    'admin',
    'listing',
    p_listing_id,
    'listing_' || v_review_decision,
    COALESCE(p_reason, p_feedback),
    jsonb_build_object('status', v_listing.status),
    jsonb_build_object('status', v_new_status, 'title', v_listing.title)
  );

  RETURN jsonb_build_object('ok', true, 'listing_id', p_listing_id, 'status', v_new_status);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.admin_update_listing_details(
  p_listing_id UUID,
  p_title TEXT,
  p_description TEXT,
  p_price_amount NUMERIC,
  p_price_period TEXT,
  p_address TEXT,
  p_available_rooms INTEGER DEFAULT 1,
  p_availability TEXT DEFAULT 'available'
)
RETURNS JSONB AS $$
DECLARE
  v_admin_id UUID;
  v_old RECORD;
BEGIN
  v_admin_id := public.require_admin_mfa();

  SELECT * INTO v_old FROM public.listings WHERE id = p_listing_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Listing not found';
  END IF;

  UPDATE public.listings
  SET
    title = COALESCE(NULLIF(TRIM(p_title), ''), title),
    description = COALESCE(NULLIF(TRIM(p_description), ''), description),
    price_amount = GREATEST(0, COALESCE(p_price_amount, price_amount)),
    price_period = COALESCE(p_price_period, price_period),
    address = COALESCE(NULLIF(TRIM(p_address), ''), address),
    available_rooms = GREATEST(0, COALESCE(p_available_rooms, available_rooms)),
    availability = COALESCE(p_availability, availability),
    updated_at = now()
  WHERE id = p_listing_id;

  INSERT INTO public.moderation_logs (
    admin_id, actor_role, entity_type, entity_id, action, reason, previous_values, new_values
  ) VALUES (
    v_admin_id,
    'admin',
    'listing',
    p_listing_id,
    'listing_edited',
    'Admin edited listing details',
    jsonb_build_object('title', v_old.title, 'price_amount', v_old.price_amount, 'address', v_old.address, 'available_rooms', v_old.available_rooms),
    jsonb_build_object('title', p_title, 'price_amount', p_price_amount, 'address', p_address, 'available_rooms', p_available_rooms)
  );

  RETURN jsonb_build_object('ok', true, 'listing_id', p_listing_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.admin_set_user_status(
  p_target_user_id UUID,
  p_status TEXT,
  p_reason TEXT DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
  v_admin_id UUID;
  v_target RECORD;
BEGIN
  v_admin_id := public.require_admin_mfa();

  IF p_status NOT IN ('active', 'suspended') THEN
    RAISE EXCEPTION 'Invalid account status: %', p_status;
  END IF;

  IF p_target_user_id = v_admin_id THEN
    RAISE EXCEPTION 'Administrators cannot suspend their own account';
  END IF;

  SELECT * INTO v_target FROM public.users WHERE id = p_target_user_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found';
  END IF;

  IF v_target.role = 'admin' AND NOT public.is_super_admin() THEN
    RAISE EXCEPTION 'Only Super Admins can suspend or reactivate admin accounts';
  END IF;

  UPDATE public.users
  SET
    account_status = p_status,
    suspended_at = CASE WHEN p_status = 'suspended' THEN now() ELSE NULL END,
    suspended_reason = CASE WHEN p_status = 'suspended' THEN p_reason ELSE NULL END,
    suspended_by = CASE WHEN p_status = 'suspended' THEN v_admin_id ELSE NULL END,
    updated_at = now()
  WHERE id = p_target_user_id;

  IF v_target.role = 'landlord' THEN
    UPDATE public.landlord_profiles
    SET
      verification_status = CASE WHEN p_status = 'suspended' THEN 'suspended' ELSE 'unverified' END,
      updated_at = now()
    WHERE user_id = p_target_user_id;

    IF p_status = 'suspended' THEN
      UPDATE public.listings
      SET status = 'suspended', rejection_reason = COALESCE(p_reason, 'Landlord account suspended'), updated_at = now()
      WHERE landlord_id IN (SELECT id FROM public.landlord_profiles WHERE user_id = p_target_user_id)
        AND status = 'published';
    END IF;

    INSERT INTO public.notifications (user_id, audience, type, title, message, entity_type, entity_id)
    VALUES (
      p_target_user_id,
      'landlord',
      'account_status',
      CASE WHEN p_status = 'suspended' THEN 'Account Suspended' ELSE 'Account Reactivated' END,
      CASE WHEN p_status = 'suspended'
        THEN format('Your landlord account has been suspended. Reason: %s', COALESCE(p_reason, 'Policy violation'))
        ELSE 'Your landlord account has been reactivated.'
      END,
      'user',
      p_target_user_id
    );
  END IF;

  INSERT INTO public.moderation_logs (
    admin_id, actor_role, entity_type, entity_id, action, reason, previous_values, new_values
  ) VALUES (
    v_admin_id,
    'admin',
    'user',
    p_target_user_id,
    CASE WHEN p_status = 'suspended' THEN 'account_suspended' ELSE 'account_reactivated' END,
    p_reason,
    jsonb_build_object('account_status', v_target.account_status, 'role', v_target.role),
    jsonb_build_object('account_status', p_status, 'email', v_target.email)
  );

  RETURN jsonb_build_object('ok', true, 'user_id', p_target_user_id, 'account_status', p_status);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.admin_verify_landlord(
  p_landlord_profile_id UUID,
  p_status TEXT,
  p_notes TEXT DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
  v_admin_id UUID;
  v_lp RECORD;
BEGIN
  v_admin_id := public.require_admin_mfa();

  IF p_status NOT IN ('verified', 'unverified', 'suspended') THEN
    RAISE EXCEPTION 'Invalid verification status';
  END IF;

  SELECT * INTO v_lp FROM public.landlord_profiles WHERE id = p_landlord_profile_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Landlord profile not found';
  END IF;

  UPDATE public.landlord_profiles
  SET
    verification_status = p_status,
    verification_notes = COALESCE(p_notes, verification_notes),
    verified_by = CASE WHEN p_status = 'verified' THEN v_admin_id ELSE verified_by END,
    verified_at = CASE WHEN p_status = 'verified' THEN now() ELSE verified_at END,
    updated_at = now()
  WHERE id = p_landlord_profile_id;

  INSERT INTO public.moderation_logs (
    admin_id, actor_role, entity_type, entity_id, action, reason, previous_values, new_values
  ) VALUES (
    v_admin_id,
    'admin',
    'landlord_profile',
    p_landlord_profile_id,
    'landlord_verification_' || p_status,
    p_notes,
    jsonb_build_object('verification_status', v_lp.verification_status),
    jsonb_build_object('verification_status', p_status)
  );

  RETURN jsonb_build_object('ok', true, 'landlord_profile_id', p_landlord_profile_id, 'verification_status', p_status);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.admin_resolve_report(
  p_report_id UUID,
  p_status TEXT,
  p_resolution_notes TEXT DEFAULT NULL,
  p_action_taken TEXT DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
  v_admin_id UUID;
  v_report RECORD;
BEGIN
  v_admin_id := public.require_admin_mfa();

  IF p_status NOT IN ('investigating', 'resolved', 'dismissed') THEN
    RAISE EXCEPTION 'Invalid report status: %', p_status;
  END IF;

  SELECT * INTO v_report FROM public.listing_reports WHERE id = p_report_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Report not found';
  END IF;

  UPDATE public.listing_reports
  SET
    status = p_status,
    resolution_notes = COALESCE(p_resolution_notes, resolution_notes),
    action_taken = COALESCE(p_action_taken, action_taken),
    reviewed_by = v_admin_id,
    reviewed_at = now()
  WHERE id = p_report_id;

  INSERT INTO public.moderation_logs (
    admin_id, actor_role, entity_type, entity_id, action, reason, previous_values, new_values
  ) VALUES (
    v_admin_id,
    'admin',
    'report',
    p_report_id,
    'report_' || p_status,
    p_resolution_notes,
    jsonb_build_object('status', v_report.status),
    jsonb_build_object('status', p_status, 'action_taken', p_action_taken)
  );

  RETURN jsonb_build_object('ok', true, 'report_id', p_report_id, 'status', p_status);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.admin_manage_role(
  p_target_email TEXT,
  p_admin_role TEXT,
  p_is_active BOOLEAN DEFAULT true
)
RETURNS JSONB AS $$
DECLARE
  v_admin_id UUID;
  v_target RECORD;
BEGIN
  v_admin_id := public.require_admin_mfa();

  IF NOT public.is_super_admin() THEN
    RAISE EXCEPTION 'Only Super Admins can manage administrative roles';
  END IF;

  IF p_admin_role NOT IN ('super_admin', 'admin', 'moderator') THEN
    RAISE EXCEPTION 'Invalid admin role: %', p_admin_role;
  END IF;

  SELECT * INTO v_target FROM public.users WHERE LOWER(email) = LOWER(TRIM(p_target_email)) FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'No user account found with email %', p_target_email;
  END IF;

  IF v_target.id = v_admin_id AND NOT p_is_active THEN
    RAISE EXCEPTION 'Super Admin cannot deactivate their own permissions';
  END IF;

  UPDATE public.users
  SET role = CASE WHEN p_is_active THEN 'admin' ELSE 'student' END,
      updated_at = now()
  WHERE id = v_target.id;

  INSERT INTO public.admin_permissions (user_id, admin_role, is_active, granted_by, updated_at)
  VALUES (v_target.id, p_admin_role, p_is_active, v_admin_id, now())
  ON CONFLICT (user_id) DO UPDATE
  SET admin_role = EXCLUDED.admin_role,
      is_active = EXCLUDED.is_active,
      granted_by = EXCLUDED.granted_by,
      updated_at = now();

  INSERT INTO public.moderation_logs (
    admin_id, actor_role, entity_type, entity_id, action, reason, previous_values, new_values
  ) VALUES (
    v_admin_id,
    'super_admin',
    'admin_permissions',
    v_target.id,
    CASE WHEN p_is_active THEN 'admin_role_granted' ELSE 'admin_role_revoked' END,
    format('Role %s for %s', p_admin_role, v_target.email),
    jsonb_build_object('role', v_target.role),
    jsonb_build_object('admin_role', p_admin_role, 'is_active', p_is_active)
  );

  INSERT INTO public.admin_security_events (actor_id, event_type, severity, details)
  VALUES (
    v_admin_id,
    'admin_role_changed',
    'warning',
    jsonb_build_object('target_user_id', v_target.id, 'target_email', v_target.email, 'admin_role', p_admin_role, 'is_active', p_is_active)
  );

  RETURN jsonb_build_object('ok', true, 'user_id', v_target.id, 'admin_role', p_admin_role, 'is_active', p_is_active);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.admin_log_security_event(
  p_event_type TEXT,
  p_severity TEXT DEFAULT 'info',
  p_details JSONB DEFAULT '{}'::jsonb
)
RETURNS VOID AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN;
  END IF;
  INSERT INTO public.admin_security_events (actor_id, event_type, severity, details)
  VALUES (auth.uid(), p_event_type, CASE WHEN p_severity IN ('info', 'warning', 'critical') THEN p_severity ELSE 'info' END, COALESCE(p_details, '{}'::jsonb));
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- AUTOMATIC TRIGGERS FOR ADMIN NOTIFICATIONS
-- ============================================================================

CREATE OR REPLACE FUNCTION public.trg_notify_admin_new_listing()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'pending_review' AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'pending_review') THEN
    INSERT INTO public.notifications (audience, type, title, message, entity_type, entity_id)
    VALUES (
      'admin',
      'new_submission',
      'New Property Pending Review',
      format('Property "%s" was submitted for approval.', NEW.title),
      'listing',
      NEW.id
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_listing_pending_notify_admin ON public.listings;
CREATE TRIGGER on_listing_pending_notify_admin
  AFTER INSERT OR UPDATE OF status ON public.listings
  FOR EACH ROW EXECUTE FUNCTION public.trg_notify_admin_new_listing();

CREATE OR REPLACE FUNCTION public.trg_notify_admin_new_report()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.notifications (audience, type, title, message, entity_type, entity_id)
  VALUES (
    'admin',
    'new_report',
    'New User Report Submitted',
    format('A new report (%s) requires investigation.', NEW.reason),
    'report',
    NEW.id
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_report_notify_admin ON public.listing_reports;
CREATE TRIGGER on_report_notify_admin
  AFTER INSERT ON public.listing_reports
  FOR EACH ROW EXECUTE FUNCTION public.trg_notify_admin_new_report();

CREATE OR REPLACE FUNCTION public.trg_notify_admin_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.notifications (audience, type, title, message, entity_type, entity_id)
  VALUES (
    'admin',
    'new_registration',
    format('New %s Registered', INITCAP(NEW.role)),
    format('%s (%s) joined LodgeHere.', COALESCE(NEW.full_name, 'User'), COALESCE(NEW.email, 'no-email')),
    'user',
    NEW.id
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_user_created_notify_admin ON public.users;
CREATE TRIGGER on_user_created_notify_admin
  AFTER INSERT ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.trg_notify_admin_new_user();

-- ============================================================================
-- PRIVATE STORAGE BUCKETS (Pending Property Images & Landlord Verification Docs)
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('pending-property-images', 'pending-property-images', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('landlord-verification-docs', 'landlord-verification-docs', false, 10485760, ARRAY['image/jpeg', 'image/png', 'application/pdf'])
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Owner and admin can read private pending images" ON storage.objects;
CREATE POLICY "Owner and admin can read private pending images"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'pending-property-images'
    AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_admin())
  );

DROP POLICY IF EXISTS "Landlords can upload private pending images" ON storage.objects;
CREATE POLICY "Landlords can upload private pending images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'pending-property-images'
    AND auth.uid() IS NOT NULL
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Owner and admin can read verification docs" ON storage.objects;
CREATE POLICY "Owner and admin can read verification docs"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'landlord-verification-docs'
    AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_admin())
  );

DROP POLICY IF EXISTS "Landlords can upload verification docs" ON storage.objects;
CREATE POLICY "Landlords can upload verification docs"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'landlord-verification-docs'
    AND auth.uid() IS NOT NULL
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
