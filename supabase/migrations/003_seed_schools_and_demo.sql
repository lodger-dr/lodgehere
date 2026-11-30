-- ============================================================================
-- LODGEHERE MVP: 003_seed_schools_and_demo.sql
-- Seed data for launch campuses: ABSU, UNN, MOU with verified coordinates
-- ============================================================================

-- 1. Insert Launch Schools
INSERT INTO public.schools (id, name, short_name, slug, campus_latitude, campus_longitude, city_state, is_active)
VALUES 
  ('c1a1a1a1-0001-4000-8000-000000000001', 'Abia State University', 'ABSU', 'absu', 5.8344, 7.5992, 'Uturu, Abia State', true),
  ('c1a1a1a1-0002-4000-8000-000000000002', 'University of Nigeria, Nsukka', 'UNN', 'unn', 6.8670, 7.4116, 'Nsukka, Enugu State', true),
  ('c1a1a1a1-0003-4000-8000-000000000003', 'Michael Okpara University of Agriculture', 'MOU', 'mou', 5.4772, 7.5458, 'Umudike, Abia State', true)
ON CONFLICT (slug) DO UPDATE 
SET 
  name = EXCLUDED.name,
  campus_latitude = EXCLUDED.campus_latitude,
  campus_longitude = EXCLUDED.campus_longitude,
  city_state = EXCLUDED.city_state;
