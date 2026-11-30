-- ============================================================================
-- LODGEHERE MVP: 004_auth_triggers.sql
-- Synchronize auth.users with public.users and landlord profiles on Google / OAuth
-- ============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
  assigned_role TEXT;
  display_name TEXT;
  avatar TEXT;
BEGIN
  -- Determine role from metadata or default to student
  assigned_role := COALESCE(new.raw_user_meta_data->>'role', 'student');
  IF assigned_role NOT IN ('student', 'landlord', 'admin') THEN
    assigned_role := 'student';
  END IF;

  -- Determine display name
  display_name := COALESCE(
    NULLIF(new.raw_user_meta_data->>'full_name', ''),
    NULLIF(new.raw_user_meta_data->>'name', ''),
    NULLIF(split_part(new.email, '@', 1), ''),
    'User'
  );

  -- Determine avatar URL
  avatar := COALESCE(
    NULLIF(new.raw_user_meta_data->>'avatar_url', ''),
    NULLIF(new.raw_user_meta_data->>'picture', '')
  );

  -- Insert or update in public.users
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

  -- If landlord, ensure a landlord profile exists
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

-- Trigger on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT OR UPDATE ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Ensure users can insert/update their own profile
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.users;
CREATE POLICY "Users can insert their own profile"
  ON public.users FOR INSERT
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Landlords can insert their own profile" ON public.landlord_profiles;
CREATE POLICY "Landlords can insert their own profile"
  ON public.landlord_profiles FOR INSERT
  WITH CHECK (user_id = auth.uid());
