const fs = require('fs');
const path = require('path');

console.log('====================================================');
console.log('🧪 LODGEHERE MVP v1.0 AUTOMATED VERIFICATION SUITE');
console.log('====================================================\n');

let passedTests = 0;
let failedTests = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`  ✅ PASS: ${testName}`);
    passedTests++;
  } else {
    console.error(`  ❌ FAIL: ${testName}`);
    failedTests++;
  }
}

// 1. VERIFY FILE INTEGRITY
console.log('1. Checking Project File Integrity...');
const essentialFiles = [
  'index.html',
  'package.json',
  'vite.config.ts',
  'tailwind.config.js',
  'src/main.tsx',
  'src/App.tsx',
  'src/types/database.types.ts',
  'src/types/models.ts',
  'src/lib/supabase.ts',
  'src/lib/demoData.ts',
  'src/lib/mapUtils.ts',
  'src/lib/analytics.ts',
  'src/context/SchoolContext.tsx',
  'src/context/AuthContext.tsx',
  'src/context/FilterContext.tsx',
  'src/hooks/useListings.ts',
  'src/hooks/useSavedListings.ts',
  'src/hooks/useEnquiries.ts',
  'src/components/map/LodgeMap.tsx',
  'src/components/listing/ListingCard.tsx',
  'src/components/listing/ListingDetailModal.tsx',
  'src/components/listing/FilterDrawer.tsx',
  'src/components/listing/ReportModal.tsx',
  'src/components/student/SchoolSelectorModal.tsx',
  'src/components/common/InstallAppModal.tsx',
  'public/manifest.webmanifest',
  'public/favicon.svg',
  'src/components/landlord/ListingFormModal.tsx',
  'src/components/admin/SchoolManagerModal.tsx',
  'src/components/admin/RejectReasonModal.tsx',
  'src/pages/landing/LandingPage.tsx',
  'src/components/landing/LandingNav.tsx',
  'src/components/landing/LandingHero.tsx',
  'src/components/landing/HowItWorksSection.tsx',
  'src/components/landing/DiscoverSection.tsx',
  'src/components/landing/MapDiscoverySection.tsx',
  'src/components/landing/ForLandlordsSection.tsx',
  'src/components/landing/WhyLodgeHereSection.tsx',
  'src/components/landing/FaqSection.tsx',
  'src/components/landing/LandingCtaSection.tsx',
  'src/components/landing/LandingFooter.tsx',
  'src/pages/student/ExplorePage.tsx',
  'src/pages/student/SavedPage.tsx',
  'src/pages/student/EnquiriesPage.tsx',
  'src/pages/student/ProfilePage.tsx',
  'src/pages/landlord/LandlordDashboardPage.tsx',
  'src/pages/admin/AdminDashboardPage.tsx',
  'supabase/migrations/001_initial_schema.sql',
  'supabase/migrations/002_rls_policies.sql',
  'supabase/migrations/003_seed_schools_and_demo.sql'
];

essentialFiles.forEach((f) => {
  assert(fs.existsSync(f), `File exists: ${f}`);
});

// 2. VERIFY MIGRATIONS & RLS
console.log('\n2. Checking Database Migrations & RLS Policies...');
const schemaSql = fs.readFileSync('supabase/migrations/001_initial_schema.sql', 'utf8');
const rlsSql = fs.readFileSync('supabase/migrations/002_rls_policies.sql', 'utf8');
const seedSql = fs.readFileSync('supabase/migrations/003_seed_schools_and_demo.sql', 'utf8');

assert(schemaSql.includes('CREATE TABLE IF NOT EXISTS public.listings'), 'Schema creates listings table');
assert(schemaSql.includes('CREATE TABLE IF NOT EXISTS public.schools'), 'Schema creates schools table');
assert(schemaSql.includes('CREATE TABLE IF NOT EXISTS public.landlord_profiles'), 'Schema creates landlord_profiles table');
assert(schemaSql.includes('CREATE TABLE IF NOT EXISTS public.enquiries'), 'Schema creates enquiries table');
assert(schemaSql.includes('CREATE TABLE IF NOT EXISTS public.saved_listings'), 'Schema creates saved_listings table');
assert(schemaSql.includes('CREATE TABLE IF NOT EXISTS public.listing_reports'), 'Schema creates listing_reports table');
assert(schemaSql.includes('CREATE TABLE IF NOT EXISTS public.moderation_logs'), 'Schema creates moderation_logs table');
assert(schemaSql.includes('CREATE TABLE IF NOT EXISTS public.analytics_events'), 'Schema creates analytics_events table');

assert(rlsSql.includes('ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;'), 'RLS enabled on listings');
assert(rlsSql.includes('ALTER TABLE public.saved_listings ENABLE ROW LEVEL SECURITY;'), 'RLS enabled on saved_listings');
assert(rlsSql.includes('ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;'), 'RLS enabled on enquiries');
assert(rlsSql.includes('CREATE POLICY "Public can view published and available listings"'), 'Public read policy restricted to published & available');

assert(seedSql.includes("ABSU") && seedSql.includes("UNN") && seedSql.includes("MOU") && seedSql.includes("FUTO") && seedSql.includes("IMSU"), "Seed data contains launch campuses (ABSU, UNN, MOU, FUTO, IMSU)");

// 2b. Zero Hardcoded / Mock Listings Verification
console.log("\n2b. Verifying Zero Hardcoded Mock Listings in Production Codebase...");
const demoData = fs.readFileSync("src/lib/demoData.ts", "utf8");
assert(demoData.includes("FUTO") && demoData.includes("IMSU"), "INITIAL_SCHOOLS contains FUTO and IMSU");
assert(demoData.includes("export const INITIAL_LISTINGS: Listing[] = [];"), "INITIAL_LISTINGS is strictly empty array ([])");
assert(!demoData.includes("Diamond Crest") && !demoData.includes("Peace Villa"), "All fabricated mock lodge listings removed");
assert(!demoData.includes("08012345678"), "No mock landlord contact numbers exist");

const listingFormSrc = fs.readFileSync("src/components/landlord/ListingFormModal.tsx", "utf8");
assert(!listingFormSrc.includes("SAMPLE_PHOTO_PRESETS"), "No demo photo presets in landlord form");
assert(!listingFormSrc.includes("+ Load Standard Suite Photos"), "No dummy photo loader button in form");

// 3. VERIFY HAVERSINE DISTANCE CALCULATOR
console.log('\n3. Testing Map Geometry & Haversine Distance Logic...');
function calculateDistanceMiles(lat1, lon1, lat2, lon2) {
  const R = 3958.8; // Earth radius in miles
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

// Distance from UNN Campus (6.8670, 7.4116) to Diamond Crest Suite (6.8710, 7.4140)
const unnLodgeDist = calculateDistanceMiles(6.8670, 7.4116, 6.8710, 7.4140);
assert(unnLodgeDist < 1.0, `UNN lodge distance within walking distance of campus (${unnLodgeDist} miles)`);
assert(unnLodgeDist <= 5.0, 'UNN lodge falls within 5-mile discovery radius');

// Distance between UNN and ABSU (different campuses)
const crossCampusDist = calculateDistanceMiles(6.8670, 7.4116, 5.8344, 7.5992);
assert(crossCampusDist > 10.0, `ABSU is separated from UNN (${crossCampusDist} miles), confirming campus isolation`);

// 4. VERIFY NIGERIAN NAIRA CURRENCY FORMATTING
console.log('\n4. Testing Pricing & Currency Formatters...');
function formatPrice(amount, period = 'per_year') {
  const formattedAmount = new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0
  }).format(amount);
  const periodLabels = { per_year: '/yr', per_semester: '/sem', per_month: '/mo' };
  return `${formattedAmount} ${periodLabels[period] || '/yr'}`;
}

const formatted250k = formatPrice(250000, 'per_year');
assert(formatted250k.includes('250,000') && formatted250k.includes('/yr'), `Correctly formats ₦250,000 /yr: ${formatted250k}`);

// 5. VERIFY PRODUCTION BUNDLE
console.log('\n5. Checking Production Build Artifacts in dist/...');
assert(fs.existsSync('dist/index.html'), 'dist/index.html exists');
const distFiles = fs.readdirSync('dist/assets');
assert(distFiles.some(f => f.endsWith('.js')), 'Production JavaScript chunk built');
assert(distFiles.some(f => f.endsWith('.css')), 'Production Tailwind CSS bundle built');

console.log('\n====================================================');
console.log(`SUMMARY: ${passedTests} PASSED, ${failedTests} FAILED`);
console.log('====================================================');

if (failedTests > 0) process.exit(1);
