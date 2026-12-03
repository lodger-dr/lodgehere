-- ============================================================================
-- LODGEHERE: 012_landlord_profile_role_rls.sql
-- Enforce role-based RLS on landlord_profiles so students cannot create
-- landlord profiles or bypass role isolation at the database level.
-- ============================================================================

DROP POLICY IF EXISTS "Landlords can view and manage their profile" ON public.landlord_profiles;

CREATE POLICY "Landlords can view their own profile"
  ON public.landlord_profiles FOR SELECT
  USING (
    user_id = auth.uid()
    OR public.is_admin()
  );

CREATE POLICY "Landlords can insert their own profile"
  ON public.landlord_profiles FOR INSERT
  WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role IN ('landlord', 'admin')
    )
  );

CREATE POLICY "Landlords can update their own profile"
  ON public.landlord_profiles FOR UPDATE
  USING (
    (
      user_id = auth.uid()
      AND EXISTS (
        SELECT 1 FROM public.users
        WHERE id = auth.uid() AND role IN ('landlord', 'admin')
      )
    )
    OR public.is_admin()
  )
  WITH CHECK (
    (
      user_id = auth.uid()
      AND EXISTS (
        SELECT 1 FROM public.users
        WHERE id = auth.uid() AND role IN ('landlord', 'admin')
      )
    )
    OR public.is_admin()
  );

CREATE POLICY "Admins can delete landlord profiles"
  ON public.landlord_profiles FOR DELETE
  USING (public.is_admin());
