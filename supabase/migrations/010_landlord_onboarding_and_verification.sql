-- ============================================================================
-- LODGEHERE: 009_landlord_onboarding_and_verification.sql
-- Landlord progressive onboarding, multi-property fields, private verification docs,
-- and secure initial role confirmation RPC.
-- ============================================================================

-- 1. Track explicit account-type confirmation on public.users
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS role_confirmed BOOLEAN NOT NULL DEFAULT true;

-- 2. Extend public.landlord_profiles for owner/agent relationship & profile progress
ALTER TABLE public.landlord_profiles
  ADD COLUMN IF NOT EXISTS relationship_type TEXT NOT NULL DEFAULT 'owner'
    CHECK (relationship_type IN ('owner', 'agent')),
  ADD COLUMN IF NOT EXISTS business_name TEXT,
  ADD COLUMN IF NOT EXISTS owner_name TEXT,
  ADD COLUMN IF NOT EXISTS authorisation_confirmed BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS profile_completed BOOLEAN NOT NULL DEFAULT false;

-- 3. Extend public.listings for structured location, rooms, rules & onboarding progress
ALTER TABLE public.listings
  ADD COLUMN IF NOT EXISTS city TEXT,
  ADD COLUMN IF NOT EXISTS neighbourhood TEXT,
  ADD COLUMN IF NOT EXISTS available_rooms INTEGER
    CHECK (available_rooms IS NULL OR available_rooms >= 0),
  ADD COLUMN IF NOT EXISTS rules TEXT,
  ADD COLUMN IF NOT EXISTS onboarding_step TEXT DEFAULT 'done';

-- 4. Extend public.listing_photos for photo categories & cover selection
ALTER TABLE public.listing_photos
  ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'other'
    CHECK (category IN ('exterior', 'room', 'facilities', 'other')),
  ADD COLUMN IF NOT EXISTS is_cover BOOLEAN NOT NULL DEFAULT false;

-- 5. Private property_verification_documents table
CREATE TABLE IF NOT EXISTS public.property_verification_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  landlord_id UUID NOT NULL REFERENCES public.landlord_profiles(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (
    document_type IN ('government_id', 'ownership_proof', 'management_authorisation', 'property_evidence')
  ),
  storage_path TEXT NOT NULL,
  file_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'approved', 'rejected', 'correction_requested')
  ),
  reviewer_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pvd_listing_id ON public.property_verification_documents(listing_id);
CREATE INDEX IF NOT EXISTS idx_pvd_landlord_id ON public.property_verification_documents(landlord_id);

ALTER TABLE public.property_verification_documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Landlords can view their own verification docs" ON public.property_verification_documents;
CREATE POLICY "Landlords can view their own verification docs"
  ON public.property_verification_documents FOR SELECT
  USING (
    landlord_id IN (SELECT id FROM public.landlord_profiles WHERE user_id = auth.uid())
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "Landlords can upload their own verification docs" ON public.property_verification_documents;
CREATE POLICY "Landlords can upload their own verification docs"
  ON public.property_verification_documents FOR INSERT
  WITH CHECK (
    landlord_id IN (SELECT id FROM public.landlord_profiles WHERE user_id = auth.uid())
    AND listing_id IN (
      SELECT id FROM public.listings
      WHERE landlord_id IN (SELECT id FROM public.landlord_profiles WHERE user_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Landlords can delete their own pending verification docs" ON public.property_verification_documents;
CREATE POLICY "Landlords can delete their own pending verification docs"
  ON public.property_verification_documents FOR DELETE
  USING (
    (
      landlord_id IN (SELECT id FROM public.landlord_profiles WHERE user_id = auth.uid())
      AND status IN ('pending', 'rejected', 'correction_requested')
    )
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "Admins can manage all verification docs" ON public.property_verification_documents;
CREATE POLICY "Admins can manage all verification docs"
  ON public.property_verification_documents FOR ALL
  USING (public.is_admin());

-- 6. Private Storage Bucket for Verification Documents (never public)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'verification-docs',
  'verification-docs',
  false,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE
SET
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

DROP POLICY IF EXISTS "Landlords and admins can view private verification docs" ON storage.objects;
CREATE POLICY "Landlords and admins can view private verification docs"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'verification-docs'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_admin()
    )
  );

DROP POLICY IF EXISTS "Landlords can upload private verification docs" ON storage.objects;
CREATE POLICY "Landlords can upload private verification docs"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'verification-docs'
    AND auth.uid() IS NOT NULL
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role IN ('landlord', 'admin')
    )
  );

DROP POLICY IF EXISTS "Landlords and admins can delete private verification docs" ON storage.objects;
CREATE POLICY "Landlords and admins can delete private verification docs"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'verification-docs'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_admin()
    )
  );

-- 7. Update handle_new_user() to track role_confirmed when role is not explicitly chosen
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
  raw_role TEXT;
  assigned_role TEXT;
  is_role_confirmed BOOLEAN;
  display_name TEXT;
  avatar TEXT;
BEGIN
  raw_role := new.raw_user_meta_data->>'role';
  IF raw_role IN ('student', 'landlord') THEN
    assigned_role := raw_role;
    is_role_confirmed := true;
  ELSE
    assigned_role := 'student';
    is_role_confirmed := false;
  END IF;

  display_name := COALESCE(
    NULLIF(new.raw_user_meta_data->>'full_name', ''),
    NULLIF(new.raw_user_meta_data->>'name', ''),
    NULLIF(split_part(new.email, '@', 1), ''),
    'User'
  );

  avatar := COALESCE(
    NULLIF(new.raw_user_meta_data->>'avatar_url', ''),
    NULLIF(new.raw_user_meta_data->>'picture', '')
  );

  INSERT INTO public.users (id, email, full_name, avatar_url, role, role_confirmed)
  VALUES (
    new.id,
    new.email,
    display_name,
    avatar,
    assigned_role,
    is_role_confirmed
  )
  ON CONFLICT (id) DO UPDATE
  SET
    email = EXCLUDED.email,
    full_name = COALESCE(NULLIF(EXCLUDED.full_name, ''), public.users.full_name),
    avatar_url = COALESCE(NULLIF(EXCLUDED.avatar_url, ''), public.users.avatar_url),
    updated_at = now();

  IF assigned_role = 'landlord' THEN
    INSERT INTO public.landlord_profiles (user_id, display_name, phone)
    VALUES (
      new.id,
      display_name,
      COALESCE(NULLIF(new.raw_user_meta_data->>'phone', ''), '')
    )
    ON CONFLICT (user_id) DO NOTHING;
  END IF;

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 8. Secure RPC for initial account-type selection (Screen 3)
-- Only permits setting 'student' or 'landlord' when role_confirmed = false and onboarding_completed = false.
-- Never permits 'admin', and never permits switching roles after confirmation.
CREATE OR REPLACE FUNCTION public.confirm_initial_account_role(selected_role TEXT)
RETURNS TEXT AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_confirmed BOOLEAN;
  v_onboarded BOOLEAN;
  v_current_role TEXT;
  v_full_name TEXT;
  v_phone TEXT;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF selected_role NOT IN ('student', 'landlord') THEN
    RAISE EXCEPTION 'Invalid account role';
  END IF;

  SELECT role, role_confirmed, onboarding_completed, full_name, phone
  INTO v_current_role, v_confirmed, v_onboarded, v_full_name, v_phone
  FROM public.users
  WHERE id = v_uid;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'User profile not found';
  END IF;

  IF v_current_role = 'admin' THEN
    RAISE EXCEPTION 'Cannot change administrator role';
  END IF;

  IF v_confirmed OR v_onboarded THEN
    IF v_current_role <> selected_role THEN
      RAISE EXCEPTION 'Account role is already confirmed as %', v_current_role;
    END IF;
    RETURN v_current_role;
  END IF;

  PERFORM set_config('lodgehere.allow_initial_role_confirm', 'true', true);

  UPDATE public.users
  SET
    role = selected_role,
    role_confirmed = true,
    updated_at = now()
  WHERE id = v_uid;

  IF selected_role = 'landlord' THEN
    INSERT INTO public.landlord_profiles (user_id, display_name, phone)
    VALUES (v_uid, COALESCE(NULLIF(v_full_name, ''), 'Landlord'), COALESCE(v_phone, ''))
    ON CONFLICT (user_id) DO NOTHING;
  END IF;

  RETURN selected_role;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 9. Allow initial role confirmation ONLY via confirm_initial_account_role()
CREATE OR REPLACE FUNCTION public.prevent_role_self_escalation()
RETURNS trigger AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF current_setting('lodgehere.allow_initial_role_confirm', true) = 'true'
       AND OLD.role_confirmed = false
       AND OLD.onboarding_completed = false
       AND NEW.role_confirmed = true
       AND NEW.role IN ('student', 'landlord') THEN
      RETURN NEW;
    END IF;

    IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
      RAISE EXCEPTION 'Role changes are not permitted';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
