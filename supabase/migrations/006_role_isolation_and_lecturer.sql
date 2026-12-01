-- ============================================================================
-- LODGEHERE REVISION 1.1: 006_role_isolation_and_lecturer.sql
-- Add 'lecturer' role, prevent client-side role escalation / self-admin,
-- and enforce strict backend role isolation.
-- ============================================================================

-- 1. Expand public.users role CHECK constraint to include 'lecturer'
DO $$
DECLARE
  constraint_name TEXT;
BEGIN
  SELECT conname INTO constraint_name
  FROM pg_constraint
  WHERE conrelid = 'public.users'::regclass
    AND contype = 'c'
    AND pg_get_constraintdef(oid) LIKE '%role%';

  IF constraint_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.users DROP CONSTRAINT %I', constraint_name);
  END IF;
END $$;

ALTER TABLE public.users
  ADD CONSTRAINT users_role_check
  CHECK (role IN ('student', 'lecturer', 'landlord', 'admin'));

-- 2. Harden handle_new_user() trigger:
--    - Only allow public registration roles ('student', 'lecturer', 'landlord').
--    - Never allow 'admin' via user_metadata.
--    - Never overwrite an existing user's role on conflict.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
  assigned_role TEXT;
  display_name TEXT;
  avatar TEXT;
BEGIN
  assigned_role := COALESCE(new.raw_user_meta_data->>'role', 'student');
  IF assigned_role NOT IN ('student', 'lecturer', 'landlord') THEN
    assigned_role := 'student';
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

  INSERT INTO public.users (id, email, full_name, avatar_url, role)
  VALUES (
    new.id,
    new.email,
    display_name,
    avatar,
    assigned_role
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

-- 3. Prevent non-admin users from changing their own role via UPDATE
CREATE OR REPLACE FUNCTION public.prevent_role_self_escalation()
RETURNS trigger AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
      RAISE EXCEPTION 'Role changes are not permitted';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_prevent_role_self_escalation ON public.users;
CREATE TRIGGER trg_prevent_role_self_escalation
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.prevent_role_self_escalation();

-- 4. Prevent self-inserting as 'admin' via client INSERT policy
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.users;
CREATE POLICY "Users can insert their own profile"
  ON public.users FOR INSERT
  WITH CHECK (
    auth.uid() = id
    AND role IN ('student', 'lecturer', 'landlord')
  );

-- 5. Restrict landlord_profiles creation to actual landlord or admin accounts
DROP POLICY IF EXISTS "Landlords can insert their own profile" ON public.landlord_profiles;
CREATE POLICY "Landlords can insert their own profile"
  ON public.landlord_profiles FOR INSERT
  WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role IN ('landlord', 'admin')
    )
  );