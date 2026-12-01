-- ============================================================================
-- LODGEHERE: 011_listing_schools_rls_and_realtime.sql
-- Add SELECT/INSERT policies on listing_schools and enable Realtime on listings
-- ============================================================================

DROP POLICY IF EXISTS "Public can view listing_schools of visible listings" ON public.listing_schools;
CREATE POLICY "Public can view listing_schools of visible listings"
  ON public.listing_schools FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.listings
      WHERE id = listing_id
        AND (
          (status = 'published' AND availability = 'available')
          OR public.is_admin()
          OR landlord_id IN (SELECT id FROM public.landlord_profiles WHERE user_id = auth.uid())
        )
    )
  );

DROP POLICY IF EXISTS "Landlords can manage listing_schools for their listings" ON public.listing_schools;
CREATE POLICY "Landlords can manage listing_schools for their listings"
  ON public.listing_schools FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.listings
      WHERE id = listing_id
        AND (
          landlord_id IN (SELECT id FROM public.landlord_profiles WHERE user_id = auth.uid())
          OR public.is_admin()
        )
    )
  );

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'listings'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.listings;
  END IF;
END $$;