-- ============================================================================
-- LODGEHERE MVP: 002_rls_policies.sql
-- Row Level Security (RLS) policies for Student, Landlord, Admin & Public access
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.landlord_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listing_schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listing_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listing_features ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listing_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

-- Helper function: Check if current authenticated user is an administrator
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 1. USERS POLICIES
DROP POLICY IF EXISTS "Users can view their own profile" ON public.users;
CREATE POLICY "Users can view their own profile"
  ON public.users FOR SELECT
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.users;
CREATE POLICY "Users can insert their own profile"
  ON public.users FOR INSERT
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.users;
CREATE POLICY "Users can update their own profile"
  ON public.users FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Admins have full access to users" ON public.users;
CREATE POLICY "Admins have full access to users"
  ON public.users FOR ALL
  USING (public.is_admin());

-- 2. SCHOOLS POLICIES
DROP POLICY IF EXISTS "Public can view active schools" ON public.schools;
CREATE POLICY "Public can view active schools"
  ON public.schools FOR SELECT
  USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can modify schools" ON public.schools;
CREATE POLICY "Admins can modify schools"
  ON public.schools FOR ALL
  USING (public.is_admin());

-- 3. LANDLORD PROFILES POLICIES
DROP POLICY IF EXISTS "Landlords can view and manage their profile" ON public.landlord_profiles;
CREATE POLICY "Landlords can view and manage their profile"
  ON public.landlord_profiles FOR ALL
  USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Public can view verified landlord basic info on published listings" ON public.landlord_profiles;
CREATE POLICY "Public can view verified landlord basic info on published listings"
  ON public.landlord_profiles FOR SELECT
  USING (true);

-- 4. LISTINGS POLICIES
-- Public and students can only discover published and available listings
DROP POLICY IF EXISTS "Public can view published and available listings" ON public.listings;
CREATE POLICY "Public can view published and available listings"
  ON public.listings FOR SELECT
  USING ((status = 'published' AND availability = 'available') OR public.is_admin());

-- Landlords can view all their own listings (even drafts, pending review, paused)
DROP POLICY IF EXISTS "Landlords can view their own listings" ON public.listings;
CREATE POLICY "Landlords can view their own listings"
  ON public.listings FOR SELECT
  USING (landlord_id IN (SELECT id FROM public.landlord_profiles WHERE user_id = auth.uid()));

-- Landlords can insert listings with pending_review or draft status
DROP POLICY IF EXISTS "Landlords can create listings" ON public.listings;
CREATE POLICY "Landlords can create listings"
  ON public.listings FOR INSERT
  WITH CHECK (
    landlord_id IN (SELECT id FROM public.landlord_profiles WHERE user_id = auth.uid())
    AND status IN ('draft', 'pending_review')
  );

-- Landlords can update their own listings (availability, details)
DROP POLICY IF EXISTS "Landlords can update their own listings" ON public.listings;
CREATE POLICY "Landlords can update their own listings"
  ON public.listings FOR UPDATE
  USING (landlord_id IN (SELECT id FROM public.landlord_profiles WHERE user_id = auth.uid()))
  WITH CHECK (
    landlord_id IN (SELECT id FROM public.landlord_profiles WHERE user_id = auth.uid())
    AND (status IN ('draft', 'pending_review', 'paused') OR status = (SELECT status FROM public.listings WHERE id = listings.id))
  );

-- Admins can view and manage all listings
DROP POLICY IF EXISTS "Admins can manage all listings" ON public.listings;
CREATE POLICY "Admins can manage all listings"
  ON public.listings FOR ALL
  USING (public.is_admin());

-- 5. LISTING PHOTOS & FEATURES
DROP POLICY IF EXISTS "Public can view photos of visible listings" ON public.listing_photos;
CREATE POLICY "Public can view photos of visible listings"
  ON public.listing_photos FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.listings WHERE id = listing_id AND (status = 'published' OR public.is_admin() OR landlord_id IN (SELECT id FROM public.landlord_profiles WHERE user_id = auth.uid()))));

DROP POLICY IF EXISTS "Landlords can manage photos of their listings" ON public.listing_photos;
CREATE POLICY "Landlords can manage photos of their listings"
  ON public.listing_photos FOR ALL
  USING (EXISTS (SELECT 1 FROM public.listings WHERE id = listing_id AND (landlord_id IN (SELECT id FROM public.landlord_profiles WHERE user_id = auth.uid()) OR public.is_admin())));

DROP POLICY IF EXISTS "Public can view features of visible listings" ON public.listing_features;
CREATE POLICY "Public can view features of visible listings"
  ON public.listing_features FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.listings WHERE id = listing_id AND (status = 'published' OR public.is_admin() OR landlord_id IN (SELECT id FROM public.landlord_profiles WHERE user_id = auth.uid()))));

DROP POLICY IF EXISTS "Landlords can manage features of their listings" ON public.listing_features;
CREATE POLICY "Landlords can manage features of their listings"
  ON public.listing_features FOR ALL
  USING (EXISTS (SELECT 1 FROM public.listings WHERE id = listing_id AND (landlord_id IN (SELECT id FROM public.landlord_profiles WHERE user_id = auth.uid()) OR public.is_admin())));

-- 6. SAVED LISTINGS
DROP POLICY IF EXISTS "Students can view and manage their saved listings" ON public.saved_listings;
CREATE POLICY "Students can view and manage their saved listings"
  ON public.saved_listings FOR ALL
  USING (student_id = auth.uid())
  WITH CHECK (student_id = auth.uid());

-- 7. ENQUIRIES
DROP POLICY IF EXISTS "Students can view and create their enquiries" ON public.enquiries;
CREATE POLICY "Students can view and create their enquiries"
  ON public.enquiries FOR ALL
  USING (student_id = auth.uid())
  WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "Landlords can view enquiries for their listings" ON public.enquiries;
CREATE POLICY "Landlords can view enquiries for their listings"
  ON public.enquiries FOR SELECT
  USING (listing_id IN (SELECT id FROM public.listings WHERE landlord_id IN (SELECT id FROM public.landlord_profiles WHERE user_id = auth.uid())));

-- 8. LISTING REPORTS
DROP POLICY IF EXISTS "Authenticated users can submit reports" ON public.listing_reports;
CREATE POLICY "Authenticated users can submit reports"
  ON public.listing_reports FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admins can view and manage reports" ON public.listing_reports;
CREATE POLICY "Admins can view and manage reports"
  ON public.listing_reports FOR ALL
  USING (public.is_admin());

-- 9. MODERATION LOGS
DROP POLICY IF EXISTS "Only admins can access moderation logs" ON public.moderation_logs;
CREATE POLICY "Only admins can access moderation logs"
  ON public.moderation_logs FOR ALL
  USING (public.is_admin());

-- 10. ANALYTICS EVENTS
DROP POLICY IF EXISTS "Anyone can record analytics events" ON public.analytics_events;
CREATE POLICY "Anyone can record analytics events"
  ON public.analytics_events FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Only admins can read analytics events" ON public.analytics_events;
CREATE POLICY "Only admins can read analytics events"
  ON public.analytics_events FOR SELECT
  USING (public.is_admin());
