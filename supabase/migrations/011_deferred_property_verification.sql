-- ============================================================================
-- LODGEHERE: 011_deferred_property_verification.sql
-- Deferred property-specific ownership/authority verification, separate approval
-- states, dual-approval publication RLS, signed-URL private docs, and audit RPCs.
-- ============================================================================

-- 1. Add per-property ownership/authority verification fields to public.listings
ALTER TABLE public.listings
  ADD COLUMN IF NOT EXISTS ownership_verification_status TEXT NOT NULL DEFAULT 'not_submitted'
    CHECK (ownership_verification_status IN (
      'not_submitted',
      'pending_verification',
      'verified',
      'rejected',
      'changes_requested'
    )),
  ADD COLUMN IF NOT EXISTS ownership_verification_feedback TEXT,
  ADD COLUMN IF NOT EXISTS ownership_verified_by UUID REFERENCES public.users(id),
  ADD COLUMN IF NOT EXISTS ownership_verified_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_listings_ownership_verification
  ON public.listings(ownership_verification_status, status);

-- 2. Extend property_verification_documents for replacement history & reviewer metadata
ALTER TABLE public.property_verification_documents
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS replaced_by UUID REFERENCES public.property_verification_documents(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS reviewed_by UUID REFERENCES public.users(id),
  ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ;

-- 3. Enforce Dual-Approval Publication Rule in RLS:
--    A property is publicly visible to students ONLY when BOTH:
--    - status = 'published' (content approved) AND availability = 'available'
--    - ownership_verification_status = 'verified' (ownership/authority verified)
DROP POLICY IF EXISTS "Public can view published and available listings" ON public.listings;
CREATE POLICY "Public can view published and available listings"
  ON public.listings FOR SELECT
  USING (
    (
      status = 'published'
      AND availability = 'available'
      AND ownership_verification_status = 'verified'
    )
    OR public.is_admin()
  );

-- 4. Prevent non-admin users from self-verifying ownership_verification_status directly
CREATE OR REPLACE FUNCTION public.prevent_self_verification()
RETURNS trigger AS $$
BEGIN
  IF NEW.ownership_verification_status IS DISTINCT FROM OLD.ownership_verification_status THEN
    IF current_setting('lodgehere.allow_verification_update', true) = 'true' THEN
      RETURN NEW;
    END IF;
    IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
      RAISE EXCEPTION 'Only authorized administrators or verification submission RPC may change verification status';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_prevent_self_verification ON public.listings;
CREATE TRIGGER trg_prevent_self_verification
  BEFORE UPDATE ON public.listings
  FOR EACH ROW EXECUTE FUNCTION public.prevent_self_verification();

-- 5. Landlord RPC: Submit uploaded verification documents for a specific property
CREATE OR REPLACE FUNCTION public.submit_property_verification_docs(p_listing_id UUID)
RETURNS TEXT AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_listing RECORD;
  v_has_id BOOLEAN;
  v_has_authority BOOLEAN;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT l.id, l.title, l.landlord_id, lp.user_id
  INTO v_listing
  FROM public.listings l
  JOIN public.landlord_profiles lp ON lp.id = l.landlord_id
  WHERE l.id = p_listing_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Property not found';
  END IF;

  IF v_listing.user_id <> v_uid AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM public.property_verification_documents
    WHERE listing_id = p_listing_id AND is_active = true AND document_type = 'government_id'
  ) INTO v_has_id;

  SELECT EXISTS (
    SELECT 1 FROM public.property_verification_documents
    WHERE listing_id = p_listing_id AND is_active = true
      AND document_type IN ('ownership_proof', 'management_authorisation')
  ) INTO v_has_authority;

  IF NOT v_has_id OR NOT v_has_authority THEN
    RAISE EXCEPTION 'Both valid identification and proof of ownership or management authorisation are required';
  END IF;

  PERFORM set_config('lodgehere.allow_verification_update', 'true', true);

  UPDATE public.listings
  SET
    ownership_verification_status = 'pending_verification',
    ownership_verification_feedback = NULL,
    updated_at = now()
  WHERE id = p_listing_id;

  -- Notify landlord that documents were received
  INSERT INTO public.notifications (user_id, audience, type, title, message, entity_type, entity_id)
  VALUES (
    v_listing.user_id,
    'landlord',
    'verification_received',
    'Verification documents received',
    format('Your verification documents for "%s" have been received and are awaiting review.', v_listing.title),
    'listing',
    p_listing_id
  );

  -- Notify admins
  INSERT INTO public.notifications (audience, type, title, message, entity_type, entity_id)
  VALUES (
    'admin',
    'verification_submitted',
    'New property verification submitted',
    format('Verification documents were submitted for "%s".', v_listing.title),
    'listing',
    p_listing_id
  );

  RETURN 'pending_verification';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. Admin RPC: Review property ownership/authority verification
CREATE OR REPLACE FUNCTION public.admin_review_property_verification(
  p_listing_id UUID,
  p_decision TEXT,
  p_feedback TEXT DEFAULT NULL
)
RETURNS TEXT AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_listing RECORD;
  v_doc_status TEXT;
  v_notif_type TEXT;
  v_notif_title TEXT;
  v_notif_msg TEXT;
BEGIN
  IF v_uid IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'Administrator privileges required';
  END IF;

  IF p_decision NOT IN ('verified', 'rejected', 'changes_requested') THEN
    RAISE EXCEPTION 'Invalid verification decision: %', p_decision;
  END IF;

  IF p_decision IN ('rejected', 'changes_requested') AND COALESCE(trim(p_feedback), '') = '' THEN
    RAISE EXCEPTION 'Feedback or reason is required when rejecting or requesting changes';
  END IF;

  SELECT l.id, l.title, lp.user_id
  INTO v_listing
  FROM public.listings l
  JOIN public.landlord_profiles lp ON lp.id = l.landlord_id
  WHERE l.id = p_listing_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Property not found';
  END IF;

  PERFORM set_config('lodgehere.allow_verification_update', 'true', true);

  UPDATE public.listings
  SET
    ownership_verification_status = p_decision,
    ownership_verification_feedback = NULLIF(trim(COALESCE(p_feedback, '')), ''),
    ownership_verified_by = v_uid,
    ownership_verified_at = now(),
    updated_at = now()
  WHERE id = p_listing_id;

  v_doc_status := CASE p_decision
    WHEN 'verified' THEN 'approved'
    WHEN 'rejected' THEN 'rejected'
    ELSE 'correction_requested'
  END;

  UPDATE public.property_verification_documents
  SET
    status = v_doc_status,
    reviewer_note = NULLIF(trim(COALESCE(p_feedback, '')), ''),
    reviewed_by = v_uid,
    reviewed_at = now(),
    updated_at = now()
  WHERE listing_id = p_listing_id AND is_active = true;

  -- Audit log
  INSERT INTO public.moderation_logs (admin_id, entity_type, entity_id, action, reason)
  VALUES (
    v_uid,
    'listing_verification',
    p_listing_id,
    p_decision,
    NULLIF(trim(COALESCE(p_feedback, '')), '')
  );

  -- Landlord notification identifying the specific property
  IF p_decision = 'verified' THEN
    v_notif_type := 'verification_approved';
    v_notif_title := 'Property ownership verified';
    v_notif_msg := format('Verification for "%s" has been approved.', v_listing.title);
  ELSIF p_decision = 'rejected' THEN
    v_notif_type := 'verification_rejected';
    v_notif_title := 'Property verification rejected';
    v_notif_msg := format('Verification for "%s" was rejected: %s', v_listing.title, trim(p_feedback));
  ELSE
    v_notif_type := 'verification_changes_requested';
    v_notif_title := 'Additional verification documents requested';
    v_notif_msg := format('More or clearer verification documents are needed for "%s": %s', v_listing.title, trim(p_feedback));
  END IF;

  INSERT INTO public.notifications (user_id, audience, type, title, message, entity_type, entity_id)
  VALUES (
    v_listing.user_id,
    'landlord',
    v_notif_type,
    v_notif_title,
    v_notif_msg,
    'listing',
    p_listing_id
  );

  RETURN p_decision;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 7. Allow landlords to read their own notifications
DROP POLICY IF EXISTS "Users can view their own notifications" ON public.notifications;
CREATE POLICY "Users can view their own notifications"
  ON public.notifications FOR SELECT
  USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Users can mark their own notifications read" ON public.notifications;
CREATE POLICY "Users can mark their own notifications read"
  ON public.notifications FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
