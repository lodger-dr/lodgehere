-- ============================================================================
-- LODGEHERE: 015_security_hardening.sql
-- 1. Prevent non-admin users from tampering with account_status, suspension
--    metadata, role_confirmed, or reverting onboarding_completed on public.users.
-- 2. Replace overly permissive SELECT policy (USING (true)) on
--    public.landlord_profiles with a scoped policy for live verified listings.
-- ============================================================================

-- 1. Harden public.users BEFORE UPDATE trigger
CREATE OR REPLACE FUNCTION public.prevent_role_self_escalation()
RETURNS trigger AS $$
DECLARE
  v_allow_initial_role BOOLEAN := current_setting('lodgehere.allow_initial_role_confirm', true) = 'true';
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
    -- Guard role changes (only allowed via confirm_initial_account_role() on unconfirmed users)
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      IF v_allow_initial_role
         AND OLD.role_confirmed = false
         AND OLD.onboarding_completed = false
         AND NEW.role_confirmed = true
         AND NEW.role IN ('student', 'landlord') THEN
        -- Permitted initial role confirmation
        NULL;
      ELSE
        RAISE EXCEPTION 'Role changes are not permitted';
      END IF;
    END IF;

    -- Guard role_confirmed changes outside confirm_initial_account_role()
    IF NEW.role_confirmed IS DISTINCT FROM OLD.role_confirmed THEN
      IF NOT (
        v_allow_initial_role
        AND OLD.role_confirmed = false
        AND OLD.onboarding_completed = false
        AND NEW.role_confirmed = true
      ) THEN
        RAISE EXCEPTION 'Role confirmation status cannot be modified directly';
      END IF;
    END IF;

    -- Guard account suspension fields (prevents self-reactivation after admin suspension)
    IF NEW.account_status IS DISTINCT FROM OLD.account_status
       OR NEW.suspended_at IS DISTINCT FROM OLD.suspended_at
       OR NEW.suspended_reason IS DISTINCT FROM OLD.suspended_reason
       OR NEW.suspended_by IS DISTINCT FROM OLD.suspended_by THEN
      RAISE EXCEPTION 'Only administrators may modify account suspension status';
    END IF;

    -- Prevent reverting onboarding_completed from true back to false
    IF OLD.onboarding_completed = true AND NEW.onboarding_completed IS DISTINCT FROM true THEN
      RAISE EXCEPTION 'Onboarding completion status cannot be reverted';
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_prevent_role_self_escalation ON public.users;
CREATE TRIGGER trg_prevent_role_self_escalation
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.prevent_role_self_escalation();

-- 2. Tighten public.landlord_profiles SELECT policy
--    Drop the legacy USING (true) policy that exposed all landlord PII/KYC metadata.
DROP POLICY IF EXISTS "Public can view verified landlord basic info on published listings" ON public.landlord_profiles;

--    Use a SECURITY DEFINER helper so checking public.listings does not trigger
--    RLS recursion back into public.landlord_profiles.
CREATE OR REPLACE FUNCTION public.is_public_verified_landlord(
  p_landlord_id UUID,
  p_user_id UUID
)
RETURNS BOOLEAN AS $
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
$ LANGUAGE plpgsql SECURITY DEFINER STABLE SET search_path = public;

DROP POLICY IF EXISTS "Public can view landlord info for published verified listings" ON public.landlord_profiles;

--    Allow public/student read access ONLY for active, KYC-approved landlords
--    who have at least one published, available, verified listing.
CREATE POLICY "Public can view landlord info for published verified listings"
  ON public.landlord_profiles FOR SELECT
  USING (
    kyc_status = 'approved'
    AND verification_status <> 'suspended'
    AND public.is_public_verified_landlord(id, user_id)
  );
