# Hyperframes Composition Brief: LodgeHere

## Objective
Create a 35–45 second (target ~40s), engagement-focused 9:16 vertical promotional video (1080×1920) for LodgeHere tailored to Nigerian university students on TikTok, Instagram Reels, and WhatsApp Status.

## Output
- Composition directory: `brag-output/composition/`
- Rendered video: `brag-output/brag.mp4`
- Format: vertical — 1080x1920
- Duration: 40 seconds (within 35–45s user requirement)

## Source Material
- Project root: `c:\Users\Daniel\Downloads\lodgehere`
- Primary files read: `index.html`, `src/index.css`, `tailwind.config.js`, `DESIGN.md`, `README.md`, `src/components/common/Wordmark.tsx`, `src/components/landing/LandingHero.tsx`, `src/components/landing/HowItWorksSection.tsx`, `src/pages/student/ExplorePage.tsx`, `src/lib/demoData.ts`
- Product name: LodgeHere
- Tagline / strongest claim: "Stop paying agents to walk you down the same street." / "₦0 Broker Fee"
- Key UI or visual moment to recreate:
  - Actual captured mobile screenshots of LodgeHere (`assets/screenshots/landing-mobile.png` and `assets/screenshots/explore-mobile.png`)
  - Existing two-tone `LodgeHere` wordmark (`Lodge` in `#24272B` or `#FFFFFF` + `Here` in `#F45B2A`, `Plus Jakarta Sans` extrabold, no new logo symbol)
- Copy that must appear verbatim:
  - "LodgeHere"
  - "ABSU · UNN · MOUAU · FUTO · IMSU"
  - "₦0 Broker Fee"
  - "What's the hardest part of finding a student lodge?"

## Creative Direction
- Tone preset: `default`
- Creative direction: Relatable Nigerian university student social-media storytelling with light humour, natural Nigerian English voiceover, cinematic pacing, and bold mobile-safe captions.
- Interpretation: Conversational, warm, and authentic to Nigerian campus life—never corporate. High readability inside 9:16 mobile-safe zones (top ≥ 140px, bottom ≥ 280px, sides ≥ 72px) with subtitles and dynamic, non-excessive transitions.
- Angle: Lean into the shared student frustration of paying agents to walk under hot sun just to see the same hostel twice, pause on the reflective question, then reveal LodgeHere with real platform screenshots and end with an engaging comment/share question.
- Hook (first 2–3 seconds): "Paying an agent ₦5k just to walk you down the same street?" with a crossed-out inspection fee ticket.
- Outro / punchline: "What's the hardest part of finding a student lodge?" + "Comment below · Share with friends · Follow LodgeHere" + LodgeHere wordmark.
- Avoid:
  - Generic SaaS language
  - Invented product features, buttons, property listings, or interfaces
  - Invented logo symbols
  - Text outside mobile-safe areas

## Visual Identity
- Background: `#FFFFFF` / `#F8F9FA` (soft off-white) and `#24272B` (charcoal)
- Text: `#24272B` (charcoal on light) and `#FFFFFF` (white on dark)
- Accent: `#F45B2A` (LodgeHere orange)
- Display font: `Plus Jakarta Sans`
- Body font: `DM Sans`
- Visual references from the project: `LodgeHere` wordmark (`Wordmark.tsx`), Landing Hero search dock (`LandingHero.tsx`), Explore MapLibre campus-gate discovery (`ExplorePage.tsx`).

## Storyboard
Use the storyboard in `brag-output/brag-plan.md` as the creative contract.

Scene summary (target ~40s, flexed to exact Kokoro voiceover duration):
1. Hook: The Agent Walk — 4.5s — "Paying an agent ₦5k just to walk you down the same street?" + crossed-out inspection fee.
2. Relatable Campus Struggles — 7.5s — 3 sequential cards: "Trekking 40 mins from school gate", "'24/7 light' = pure vibes", "Same lodge, 3 different agents".
3. Reflective Question — 5.0s — "Why is finding a student lodge still this stressful?"
4. Meet LodgeHere — 5.0s — Existing `LodgeHere` wordmark + `ABSU · UNN · MOUAU · FUTO · IMSU` + "Direct from campus gate to landlord."
5. Real Platform Demo — 11.5s — Actual LodgeHere mobile screenshots (`landing-mobile.png` → simulated tap → `explore-mobile.png` + `₦0 Broker Fee` / direct WhatsApp & phone contact).
6. Final Engagement CTA — 6.5s — "What's the hardest part of finding a student lodge?" + "Comment below · Share with friends · Follow LodgeHere" + `LodgeHere` wordmark.

## Audio
- Audio role: Warm upbeat bed with voiceover ducking + subtle motion-matched SFX
- Audio arc: Energetic hook → rhythmic struggle cards → brief reflective pause → bright LodgeHere reveal → crisp UI demo → warm engaging question outro with clean fade.
- Music: `happy-beats-business-moves-vol-1-by-ende-dot-app.mp3`
- Music treatment: Volume `0.34`, ducked to `0.13` during voiceover, fading out cleanly at end.
- Music cue guidance: `C:\Users\Daniel\.gemini\config\skills\brag\assets\music\cues\happy-beats-business-moves-vol-1-by-ende-dot-app.music-cues.json` (120.19 BPM). Strong cues near `17.02s`, `20.02s`, `23.02s`.
- Audio-reactive treatment: Subtle; use music RMS/bass to modulate warm background glow and mobile phone frame shadow presence. No waveform bars or visualizer graphics.
- SFX selection guidance: Low/medium HF risk from `sfx-analysis.md` (`impact/impactSoft_medium_001.ogg`, `interface/drop_001.ogg`, `interface/bong_001.ogg`, `impact/impactBell_heavy_000.ogg`, `interface/click_003.ogg`).
- Audio files: Copy music and selected SFX into `brag-output/composition/assets/`.
