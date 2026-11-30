# LodgeHere | Mobile-First Student Accommodation Discovery

> **The digital starting point for student living.** Find, compare, and connect with verified lodge landlords around campus with zero friction.

---

## 1. Product Overview

**LodgeHere** is an accommodation discovery platform specifically designed for Nigerian university communities. Version 1.0 (MVP) focuses on solving accommodation discovery around the initial launch campuses:
- **ABSU** – Abia State University, Uturu
- **UNN** – University of Nigeria, Nsukka
- **MOU** – Michael Okpara University of Agriculture, Umudike
- **FUTO** – Federal University of Technology, Owerri
- **IMSU** – Imo State University, Owerri

### Core Value Proposition
- **School-First, GPS-Optional:** Students select their university campus; the map centers on the campus coordinates without forcing GPS permission.
- **Map-Dominant Exploration:** Interactive MapLibre GL map canvas featuring OpenFreeMap Liberty vector tiles, custom price pill markers, and a 5-mile (default) / 10-mile (wide) discovery radius circle.
- **Adaptive Two-Snap Results Sheet:** Peek mode (floating preview card at the bottom of the map) and expanded mode (full scrollable grid of cards).
- **Direct Landlord Contact (Intent-Based):** One-tap Phone call and WhatsApp links with pre-filled enquiry text. LodgeHere tracks contact intent without falsely pretending to confirm a booking or collect rent.
- **Student Trust & Safety:** In-app safety notice reminding students to inspect properties in person before paying rent, plus a comprehensive reporting system for suspicious listings.
- **Role Isolation:** Granular interfaces for Students, Landlords (listing management, photo uploads, availability controls), and Administrators (moderation queue, approvals/rejections, campus management, audit logs).

---

## 2. Technology Stack

- **Frontend Framework:** React 18 with TypeScript
- **Build Tooling:** Vite 6 with PostCSS & Tailwind CSS
- **Icons:** Lucide Icons
- **Interactive Maps:** MapLibre GL with OpenFreeMap Liberty vector tiles (crisp, modern, high-contrast, free of API key rate limits)
- **Backend & Database:** Supabase (PostgreSQL with Row Level Security, Auth, Storage)
- **Data Layer:** Hybrid local-store fallback for offline/development testing + direct Supabase client integration

---

## 3. Brand Identity & Visual Design

- **Primary Orange:** `#F45B2A` (Action buttons, active tabs, selected map pins, highlights)
- **Charcoal:** `#24272B` (Headings, primary pill navigation, campus anchor markers)
- **Background:** `#F8F9FA` (Soft off-white canvas preventing mobile OLED screen glare)
- **Geometry:** `rounded-2xl` cards, pill-shaped tags, and smooth two-snap bottom sheet transitions.

---

## 4. Launch Campuses & Coordinates

| Campus | Short Name | Latitude | Longitude | Location |
|--------|------------|----------|-----------|----------|
| **Abia State University** | ABSU | `5.8344` | `7.5992` | Uturu, Abia State |
| **University of Nigeria, Nsukka** | UNN | `6.8670` | `7.4116` | Nsukka, Enugu State |
| **Michael Okpara University of Agriculture** | MOU | `5.4772` | `7.5458` | Umudike, Abia State |
| **Federal University of Technology, Owerri** | FUTO | `5.3856` | `6.9928` | Owerri, Imo State |
| **Imo State University** | IMSU | `5.5053` | `7.0447` | Owerri, Imo State |

*New campuses can be added dynamically by administrators via the Admin Console without redeploying code.*

---

## 5. Getting Started Locally

### Prerequisites
- Node.js `v18.0.0` or higher
- npm `v9.0.0` or higher

### Installation
```bash
# Clone or open the repository
cd lodgehere

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
```

### Run Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser (or scan the local network IP on your mobile device).

### Production Build & Preview
```bash
npm run build
npm run preview
```

### Run MVP Automated Test Suite
```bash
node scripts/verify-mvp.cjs
```

---

## 6. Database Migrations (Supabase)

All SQL migrations are organized in `supabase/migrations/`:

1. `001_initial_schema.sql`: Creates 12 relational PostgreSQL tables (`users`, `schools`, `landlord_profiles`, `listings`, `listing_schools`, `listing_photos`, `listing_features`, `saved_listings`, `enquiries`, `listing_reports`, `moderation_logs`, `analytics_events`), foreign keys, and indexes.
2. `002_rls_policies.sql`: Enables and enforces Row Level Security policies across Student, Landlord, Admin, and Public tiers.
3. `003_seed_schools_and_demo.sql`: Seeds verified campus anchors for ABSU, UNN, MOU, FUTO, and IMSU.

### To Apply Migrations to Supabase:
- **Option A (Supabase Dashboard):** Open your project's **SQL Editor**, paste the contents of `001_initial_schema.sql`, `002_rls_policies.sql`, and `003_seed_schools_and_demo.sql`, and click **Run**.
- **Option B (Supabase CLI):**
  ```bash
  supabase db push
  ```

---

## 7. Deployment Guide

### Deploying Frontend to Vercel
1. Push your repository to GitHub or GitLab.
2. Import the project into [Vercel](https://vercel.com).
3. Framework Preset: **Vite**.
4. Configure Environment Variables in Vercel:
   - `VITE_SUPABASE_URL` = Your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` = Your Supabase anonymous key
   - VITE_MAP_STYLE_URL = https://tiles.openfreemap.org/styles/liberty
5. Click **Deploy**.

---

## 8. Role Simulation & Review Mode

To make auditing effortless during testing and stakeholder reviews, the **Profile** tab includes a **Role Simulator**:
- **Student View:** Browse lodges on the map, apply budget & amenity filters, bookmark listings, click Phone/WhatsApp contact actions, view enquiry history.
- **Landlord Portal:** Inspect portfolio statistics, submit a new lodge with live preview, toggle room availability (`Available` vs `Unavailable`), pause/resume discovery.
- **Admin Console:** Moderation queue, approve/reject listings with structured reasons, add new university campuses, investigate student trust & safety reports, and review audit logs.

---

## 9. License

Proprietary product engineering work for **LodgeHere**. Built with precision for Nigerian students.