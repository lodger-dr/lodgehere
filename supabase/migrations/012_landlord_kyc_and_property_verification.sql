-- ============================================================================
-- LODGEHERE: 012_landlord_kyc_and_property_verification.sql
-- Two-stage verification system:
--   Stage 1: Landlord Identity Verification (KYC)
--   Stage 2: Independent Property Verification
-- Enforces backend RLS, anti-tamper triggers, banner dismissals, and admin RPCs.
-- ============================================================================

-- 1. EXTEND public.landlord_profiles WITH KYC FIELDS
ALTER TABLE public.landlord_profiles
  ADD COLUMN IF NOT EXISTS full_name TEXT,
  ADD COLUMN IF NOT EXISTS phone_number TEXT,
  ADD COLUMN IF NOT EXISTS account_type TEXT NOT NULL DEFAULT 'individual'
    CHECK (account_type IN ('individual', 'property_manager', 'agent')),
  ADD COLUMN IF NOT EXISTS kyc_status TEXT NOT NULL DEFAULT 'not_started'
    CHECK (kyc_status IN (
      'not_started',
      'pending_review',
      'approved',
      'rejected',
      'resubmission_required'
    )),
  ADD COLUMN IF NOT EXISTS kyc_submitted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS kyc_reviewed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS kyc_rejection_reason TEXT;

-- Sync existing profile names/phones & backfill already-verified landlords
UPDATE public.landlord_profiles
SET
  full_name = COALESCE(NULLIF(full_name, ''), display_name),
  phone_number = COALESCE(NULLIF(phone_number, ''), phone),
  account_type = CASE
    WHEN relationship_type = 'agent' THEN 'agent'
    ELSE 'individual'
  END,
  kyc_status = CASE
    WHEN verification_status = 'verified' AND kyc_status = 'not_started' THEN 'approved'
    ELSE kyc_status
  END,
  kyc_reviewed_at = CASE
    WHEN verification_status = 'verified' AND kyc_reviewed_at IS NULL THEN COALESCE(verified_at, now())
    ELSE kyc_reviewed_at
  END;

CREATE INDEX IF NOT EXISTS idx_landlord_profiles_kyc_status
  ON public.landlord_profiles(kyc_status);

-- 2. CREATE public.landlord_kyc_submissions
CREATE TABLE IF NOT EXISTS public.landlord_kyc_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  landlord_id UUID NOT NULL REFERENCES public.landlord_profiles(id) ON DELETE CASCADE,
  identity_document_type TEXT NOT NULL CHECK (
    identity_document_type IN ('nin', 'international_passport', 'drivers_licence', 'voters_card')
  ),
  identity_verification_reference TEXT NOT NULL,
  identity_document_path TEXT,
  business_auth_document_path TEXT,
  residential_address TEXT NOT NULL,
  state TEXT NOT NULL,
  lga TEXT NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'pending_review' CHECK (
    verification_status IN ('pending_review', 'approved', 'rejected', 'resubmission_required')
  ),
  reviewer_notes TEXT,
  reviewed_by UUID REFERENCES public.users(id),
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMPTZ,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_kyc_submissions_landlord
  ON public.landlord_kyc_submissions(landlord_id, submitted_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS idx_kyc_one_pending_per_landlord
  ON public.landlord_kyc_submissions(landlord_id)
  WHERE verification_status = 'pending_review';

ALTER TABLE public.landlord_kyc_submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Landlords can view own KYC submissions" ON public.landlord_kyc_submissions;
CREATE POLICY "Landlords can view own KYC submissions"
  ON public.landlord_kyc_submissions FOR SELECT
  USING (
    landlord_id IN (SELECT id FROM public.landlord_profiles WHERE user_id = auth.uid())
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "Landlords can submit own KYC when none pending" ON public.landlord_kyc_submissions;
CREATE POLICY "Landlords can submit own KYC when none pending"
  ON public.landlord_kyc_submissions FOR INSERT
  WITH CHECK (
    landlord_id IN (
      SELECT id FROM public.landlord_profiles
      WHERE user_id = auth.uid()
        AND kyc_status IN ('not_started', 'rejected', 'resubmission_required')
    )
    AND verification_status = 'pending_review'
    AND reviewed_by IS NULL
    AND reviewed_at IS NULL
  );

-- 3. CREATE public.landlord_banner_dismissals
CREATE TABLE IF NOT EXISTS public.landlord_banner_dismissals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  landlord_id UUID NOT NULL REFERENCES public.landlord_profiles(id) ON DELETE CASCADE,
  banner_type TEXT NOT NULL DEFAULT 'kyc_reminder',
  dismissed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  show_again_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '24 hours'),
  UNIQUE (landlord_id, banner_type)
);

ALTER TABLE public.landlord_banner_dismissals ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Landlords can manage own banner dismissals" ON public.landlord_banner_dismissals;
CREATE POLICY "Landlords can manage own banner dismissals"
  ON public.landlord_banner_dismissals FOR ALL
  USING (
    landlord_id IN (SELECT id FROM public.landlord_profiles WHERE user_id = auth.uid())
    OR public.is_admin()
  )
  WITH CHECK (
    landlord_id IN (SELECT id FROM public.landlord_profiles WHERE user_id = auth.uid())
  );

-- 4. EXTEND public.listings WITH INDEPENDENT PROPERTY VERIFICATION FIELDS
ALTER TABLE public.listings
  ADD COLUMN IF NOT EXISTS verification_status TEXT NOT NULL DEFAULT 'draft'
    CHECK (verification_status IN (
      'draft',
      'pending_verification',
      'under_review',
      'verified',
      'rejected',
      'resubmission_required'
    )),
  ADD COLUMN IF NOT EXISTS verification_submitted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS verification_reviewed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS verification_rejection_reason TEXT,
  ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ;

-- Backfill existing listings based on ownership_verification_status / status
UPDATE public.listings
SET
  verification_status = CASE
    WHEN ownership_verification_status = 'verified' THEN 'verified'
    WHEN ownership_verification_status = 'pending_verification' THEN 'pending_verification'
    WHEN ownership_verification_status = 'rejected' THEN 'rejected'
    WHEN ownership_verification_status = 'changes_requested' THEN 'resubmission_required'
    WHEN status = 'pending_review' THEN 'pending_verification'
    WHEN status = 'published' THEN 'verified'
    ELSE 'draft'
  END,
  verified_at = COALESCE(verified_at, ownership_verified_at);

CREATE INDEX IF NOT EXISTS idx_listings_verification_status
  ON public.listings(verification_status, status);

-- 5. ANTI-TAMPER TRIGGERS (PREVENT LANDLORD SELF-APPROVAL)
CREATE OR REPLACE FUNCTION public.prevent_landlord_kyc_tamper()
RETURNS TRIGGER AS $$
BEGIN
  IF current_setting('lodgehere.allow_kyc_update', true) = 'true' THEN
    RETURN NEW;
  END IF;

  IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
    IF NEW.kyc_status IS DISTINCT FROM OLD.kyc_status
       OR NEW.kyc_submitted_at IS DISTINCT FROM OLD.kyc_submitted_at
       OR NEW.kyc_reviewed_at IS DISTINCT FROM OLD.kyc_reviewed_at
       OR NEW.kyc_rejection_reason IS DISTINCT FROM OLD.kyc_rejection_reason
       OR NEW.verification_status IS DISTINCT FROM OLD.verification_status
       OR NEW.verified_by IS DISTINCT FROM OLD.verified_by
       OR NEW.verified_at IS DISTINCT FROM OLD.verified_at THEN
      RAISE EXCEPTION 'Only authorized administrators or KYC workflow may update verification status';
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_prevent_landlord_kyc_tamper ON public.landlord_profiles;
CREATE TRIGGER trg_prevent_landlord_kyc_tamper
  BEFORE UPDATE ON public.landlord_profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_landlord_kyc_tamper();

CREATE OR REPLACE FUNCTION public.prevent_listing_verification_tamper()
RETURNS TRIGGER AS $$
BEGIN
  IF current_setting('lodgehere.allow_verification_update', true) = 'true' THEN
    RETURN NEW;
  END IF;

  IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
    IF NEW.verification_status IS DISTINCT FROM OLD.verification_status THEN
      -- Landlords may only transition a property to draft or pending_verification
      IF NEW.verification_status NOT IN ('draft', 'pending_verification') THEN
        RAISE EXCEPTION 'Only authorized administrators may verify or reject properties';
      END IF;
    END IF;

    IF NEW.verified_at IS DISTINCT FROM OLD.verified_at
       OR NEW.verification_reviewed_at IS DISTINCT FROM OLD.verification_reviewed_at
       OR NEW.verification_rejection_reason IS DISTINCT FROM OLD.verification_rejection_reason THEN
      RAISE EXCEPTION 'Only authorized administrators may modify property review metadata';
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_prevent_listing_verification_tamper ON public.listings;
CREATE TRIGGER trg_prevent_listing_verification_tamper
  BEFORE UPDATE ON public.listings
  FOR EACH ROW EXECUTE FUNCTION public.prevent_listing_verification_tamper();

-- Trigger: Sync landlord_profiles.kyc_status when a KYC submission is inserted
CREATE OR REPLACE FUNCTION public.trg_on_kyc_submission_created()
RETURNS TRIGGER AS $$
DECLARE
  v_user_id UUID;
  v_full_name TEXT;
BEGIN
  PERFORM set_config('lodgehere.allow_kyc_update', 'true', true);

  UPDATE public.landlord_profiles
  SET
    kyc_status = 'pending_review',
    kyc_submitted_at = NEW.submitted_at,
    kyc_rejection_reason = NULL,
    updated_at = now()
  WHERE id = NEW.landlord_id
  RETURNING user_id, COALESCE(full_name, display_name) INTO v_user_id, v_full_name;

  INSERT INTO public.notifications (audience, type, title, message, entity_type, entity_id)
  VALUES (
    'admin',
    'kyc_submitted',
    'New Landlord KYC Submission',
    format('%s submitted identity verification for review.', COALESCE(v_full_name, 'A landlord')),
    'kyc_submission',
    NEW.id
  );

  INSERT INTO public.notifications (user_id, audience, type, title, message, entity_type, entity_id)
  VALUES (
    v_user_id,
    'landlord',
    'kyc_submitted',
    'Verification Submitted',
    'Your identity verification has been submitted and is currently under review.',
    'kyc_submission',
    NEW.id
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_kyc_submission_created ON public.landlord_kyc_submissions;
CREATE TRIGGER on_kyc_submission_created
  AFTER INSERT ON public.landlord_kyc_submissions
  FOR EACH ROW EXECUTE FUNCTION public.trg_on_kyc_submission_created();

-- 6. ENFORCE KYC APPROVAL BEFORE PROPERTY LISTING INSERT (SERVER-SIDE RLS)
DROP POLICY IF EXISTS "Landlords can create listings" ON public.listings;
CREATE POLICY "Landlords can create listings"
  ON public.listings FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.landlord_profiles lp
      WHERE lp.id = listings.landlord_id
        AND lp.user_id = auth.uid()
        AND lp.kyc_status = 'approved'
    )
    AND status IN ('draft', 'pending_review')
    AND verification_status IN ('draft', 'pending_verification')
  );

-- Enforce verified property status for public student discovery
DROP POLICY IF EXISTS "Public can view published and available listings" ON public.listings;
CREATE POLICY "Public can view published and available listings"
  ON public.listings FOR SELECT
  USING (
    public.is_admin()
    OR (
      status = 'published'
      AND availability = 'available'
      AND verification_status = 'verified'
      AND EXISTS (
        SELECT 1 FROM public.landlord_profiles lp
        JOIN public.users u ON u.id = lp.user_id
        WHERE lp.id = listings.landlord_id
          AND lp.kyc_status = 'approved'
          AND lp.verification_status <> 'suspended'
          AND u.account_status = 'active'
      )
    )
  );

-- 7. PRIVATE STORAGE POLICIES FOR landlord-verification-docs
DROP POLICY IF EXISTS "Landlords and admins can view landlord KYC docs" ON storage.objects;
CREATE POLICY "Landlords and admins can view landlord KYC docs"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'landlord-verification-docs'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_admin()
    )
  );

DROP POLICY IF EXISTS "Landlords can upload own KYC docs" ON storage.objects;
CREATE POLICY "Landlords can upload own KYC docs"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'landlord-verification-docs'
    AND auth.uid() IS NOT NULL
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role IN ('landlord', 'admin')
    )
  );

DROP POLICY IF EXISTS "Landlords and admins can delete own KYC docs" ON storage.objects;
CREATE POLICY "Landlords and admins can delete own KYC docs"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'landlord-verification-docs'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_admin()
    )
  );

-- 8. ADMIN MFA-GUARDED RPCs FOR KYC AND PROPERTY VERIFICATION
CREATE OR REPLACE FUNCTION public.admin_review_landlord_kyc(
  p_submission_id UUID,
  p_decision TEXT,
  p_rejection_reason TEXT DEFAULT NULL,
  p_notes TEXT DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
  v_admin_id UUID;
  v_sub RECORD;
  v_lp RECORD;
  v_notif_title TEXT;
  v_notif_msg TEXT;
BEGIN
  v_admin_id := public.require_admin_mfa();

  IF p_decision NOT IN ('approved', 'rejected', 'resubmission_required') THEN
    RAISE EXCEPTION 'Invalid KYC decision: %', p_decision;
  END IF;

  IF p_decision IN ('rejected', 'resubmission_required')
     AND COALESCE(trim(p_rejection_reason), '') = '' THEN
    RAISE EXCEPTION 'A rejection or resubmission reason is required';
  END IF;

  SELECT * INTO v_sub
  FROM public.landlord_kyc_submissions
  WHERE id = p_submission_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'KYC submission not found';
  END IF;

  SELECT * INTO v_lp
  FROM public.landlord_profiles
  WHERE id = v_sub.landlord_id
  FOR UPDATE;

  PERFORM set_config('lodgehere.allow_kyc_update', 'true', true);

  UPDATE public.landlord_kyc_submissions
  SET
    verification_status = p_decision,
    rejection_reason = CASE WHEN p_decision = 'approved' THEN NULL ELSE trim(p_rejection_reason) END,
    reviewer_notes = NULLIF(trim(COALESCE(p_notes, '')), ''),
    reviewed_by = v_admin_id,
    reviewed_at = now(),
    updated_at = now()
  WHERE id = p_submission_id;

  UPDATE public.landlord_profiles
  SET
    kyc_status = p_decision,
    kyc_reviewed_at = now(),
    kyc_rejection_reason = CASE WHEN p_decision = 'approved' THEN NULL ELSE trim(p_rejection_reason) END,
    verification_status = CASE WHEN p_decision = 'approved' THEN 'verified' ELSE 'unverified' END,
    verification_notes = COALESCE(NULLIF(trim(COALESCE(p_notes, '')), ''), verification_notes),
    verified_by = CASE WHEN p_decision = 'approved' THEN v_admin_id ELSE verified_by END,
    verified_at = CASE WHEN p_decision = 'approved' THEN now() ELSE verified_at END,
    updated_at = now()
  WHERE id = v_sub.landlord_id;

  IF p_decision = 'approved' THEN
    v_notif_title := 'Your account is verified!';
    v_notif_msg := 'Your identity verification was approved. You can now list properties on LodgeHere.';
  ELSIF p_decision = 'rejected' THEN
    v_notif_title := 'Your verification could not be approved.';
    v_notif_msg := format('Reason: %s. Please review and resubmit your verification details.', trim(p_rejection_reason));
  ELSE
    v_notif_title := 'Verification resubmission required';
    v_notif_msg := format('Please update and resubmit your KYC details: %s', trim(p_rejection_reason));
  END IF;

  INSERT INTO public.notifications (user_id, audience, type, title, message, entity_type, entity_id)
  VALUES (
    v_lp.user_id,
    'landlord',
    'kyc_' || p_decision,
    v_notif_title,
    v_notif_msg,
    'kyc_submission',
    p_submission_id
  );

  INSERT INTO public.moderation_logs (
    admin_id, actor_role, entity_type, entity_id, action, reason, previous_values, new_values
  ) VALUES (
    v_admin_id,
    'admin',
    'landlord_kyc',
    p_submission_id,
    'kyc_' || p_decision,
    COALESCE(NULLIF(trim(p_rejection_reason), ''), NULLIF(trim(p_notes), '')),
    jsonb_build_object('kyc_status', v_lp.kyc_status),
    jsonb_build_object('kyc_status', p_decision, 'landlord_id', v_sub.landlord_id)
  );

  RETURN jsonb_build_object(
    'ok', true,
    'submission_id', p_submission_id,
    'landlord_id', v_sub.landlord_id,
    'kyc_status', p_decision
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.admin_review_property_status(
  p_listing_id UUID,
  p_decision TEXT,
  p_reason TEXT DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
  v_admin_id UUID;
  v_listing RECORD;
  v_ownership_status TEXT;
  v_listing_status TEXT;
  v_notif_title TEXT;
  v_notif_msg TEXT;
BEGIN
  v_admin_id := public.require_admin_mfa();

  IF p_decision NOT IN ('under_review', 'verified', 'rejected', 'resubmission_required') THEN
    RAISE EXCEPTION 'Invalid property verification decision: %', p_decision;
  END IF;

  IF p_decision IN ('rejected', 'resubmission_required') AND COALESCE(trim(p_reason), '') = '' THEN
    RAISE EXCEPTION 'A reason or correction note is required';
  END IF;

  SELECT l.*, lp.user_id AS owner_user_id
  INTO v_listing
  FROM public.listings l
  JOIN public.landlord_profiles lp ON lp.id = l.landlord_id
  WHERE l.id = p_listing_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Property not found';
  END IF;

  v_ownership_status := CASE p_decision
    WHEN 'verified' THEN 'verified'
    WHEN 'rejected' THEN 'rejected'
    WHEN 'resubmission_required' THEN 'changes_requested'
    ELSE 'pending_verification'
  END;

  v_listing_status := CASE p_decision
    WHEN 'verified' THEN 'published'
    WHEN 'rejected' THEN 'rejected'
    WHEN 'resubmission_required' THEN 'changes_requested'
    ELSE v_listing.status
  END;

  PERFORM set_config('lodgehere.allow_verification_update', 'true', true);

  UPDATE public.listings
  SET
    verification_status = p_decision,
    verification_reviewed_at = now(),
    verification_rejection_reason = CASE
      WHEN p_decision IN ('rejected', 'resubmission_required') THEN trim(p_reason)
      ELSE NULL
    END,
    verified_at = CASE WHEN p_decision = 'verified' THEN now() ELSE verified_at END,
    ownership_verification_status = v_ownership_status,
    ownership_verification_feedback = NULLIF(trim(COALESCE(p_reason, '')), ''),
    ownership_verified_by = v_admin_id,
    ownership_verified_at = CASE WHEN p_decision = 'verified' THEN now() ELSE ownership_verified_at END,
    status = v_listing_status,
    rejection_reason = CASE WHEN p_decision = 'rejected' THEN trim(p_reason) ELSE rejection_reason END,
    review_feedback = CASE WHEN p_decision = 'resubmission_required' THEN trim(p_reason) ELSE review_feedback END,
    reviewed_by = v_admin_id,
    reviewed_at = now(),
    updated_at = now()
  WHERE id = p_listing_id;

  IF p_decision = 'verified' THEN
    v_notif_title := 'Property Verified';
    v_notif_msg := format('Your property "%s" has been verified and is eligible for students.', v_listing.title);
  ELSIF p_decision = 'rejected' THEN
    v_notif_title := 'Property Verification Rejected';
    v_notif_msg := format('Your property "%s" was rejected: %s', v_listing.title, trim(p_reason));
  ELSIF p_decision = 'resubmission_required' THEN
    v_notif_title := 'Property Corrections Requested';
    v_notif_msg := format('Please update "%s" and resubmit: %s', v_listing.title, trim(p_reason));
  ELSE
    v_notif_title := 'Property Under Review';
    v_notif_msg := format('Your property "%s" is now under review by LodgeHere.', v_listing.title);
  END IF;

  INSERT INTO public.notifications (user_id, audience, type, title, message, entity_type, entity_id)
  VALUES (
    v_listing.owner_user_id,
    'landlord',
    'property_verification_' || p_decision,
    v_notif_title,
    v_notif_msg,
    'listing',
    p_listing_id
  );

  INSERT INTO public.moderation_logs (
    admin_id, actor_role, entity_type, entity_id, action, reason, previous_values, new_values
  ) VALUES (
    v_admin_id,
    'admin',
    'listing_verification',
    p_listing_id,
    'property_verification_' || p_decision,
    NULLIF(trim(COALESCE(p_reason, '')), ''),
    jsonb_build_object('verification_status', v_listing.verification_status, 'status', v_listing.status),
    jsonb_build_object('verification_status', p_decision, 'status', v_listing_status)
  );

  RETURN jsonb_build_object('ok', true, 'listing_id', p_listing_id, 'verification_status', p_decision);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
