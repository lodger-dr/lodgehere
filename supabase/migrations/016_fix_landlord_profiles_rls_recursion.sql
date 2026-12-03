-- ============================================================================
-- LODGEHERE: 016_fix_landlord_profiles_rls_recursion.sql
-- Fix infinite recursion between public.landlord_profiles and public.listings
-- RLS SELECT policies by moving the listings/users check into a SECURITY DEFINER
-- helper function.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_public_verified_landlord(
  p_landlord_id UUID,
  p_user_id UUID
)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM public.listings l
    JOIN public.users u ON u.id = p_user_id
    WHERE l.landlord_id = p_landlord_id
      AND l.status = 'published'
      AND l.availability = 'available'
      AND l.verification_status = 'verified'
      AND u.account_status = 'active'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE SET search_path = public;

DROP POLICY IF EXISTS "Public can view landlord info for published verified listings" ON public.landlord_profiles;

CREATE POLICY "Public can view landlord info for published verified listings"
  ON public.landlord_profiles FOR SELECT
  USING (
    kyc_status = 'approved'
    AND verification_status <> 'suspended'
    AND public.is_public_verified_landlord(id, user_id)
  );
