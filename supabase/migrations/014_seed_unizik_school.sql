-- ============================================================================
-- LODGEHERE: 014_seed_unizik_school.sql
-- Add Nnamdi Azikiwe University (UNIZIK) as an active launch campus
-- ============================================================================

INSERT INTO public.schools (id, name, short_name, slug, campus_latitude, campus_longitude, city_state, is_active)
VALUES (
  'c1a1a1a1-0006-4000-8000-000000000006',
  'Nnamdi Azikiwe University',
  'UNIZIK',
  'unizik',
  6.2459,
  7.1199,
  'Awka, Anambra State',
  true
)
ON CONFLICT (slug) DO UPDATE
SET
  name = EXCLUDED.name,
  short_name = EXCLUDED.short_name,
  campus_latitude = EXCLUDED.campus_latitude,
  campus_longitude = EXCLUDED.campus_longitude,
  city_state = EXCLUDED.city_state,
  is_active = true;
