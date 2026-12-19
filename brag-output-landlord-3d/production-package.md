# LodgeHere 3D Animated Landlord Acquisition Commercial — Production & Prompt Package

**Target Platform:** LodgeHere (`https://lodgehere.com.ng`)  
**Target Audience:** Nigerian landlords and property owners with vacant student accommodation near university campuses (e.g., ABSU, UNN, MOUAU, FUTO, IMSU)  
**Format:** `9:16` Vertical (`1080 × 1920`), `30 FPS`, `~35 seconds`  
**Visual Direction:** Feature-film stylized 3D animation (matching the sculpted facial planes, expressive eyes, subsurface skin shading, and warm rim lighting of the supplied reference image and character sheets).

---

## 1. Character & Brand Reference Assets

| Asset | File Path | Usage |
|---|---|---|
| **Character A: The Landlord** | `brag-output-landlord-3d/characters/landlord-concept.jpg` | Image-to-video / character-consistency reference across Scenes 1, 3, 4, 5 |
| **Character B: The Student** | `brag-output-landlord-3d/characters/student-concept.jpg` | Image-to-video / character-consistency reference across Scenes 2, 4 |
| **LodgeHere UI Screenshots** | `brag-output/composition/assets/screenshots/landing-mobile.png`, `explore-mobile.png` | Genuine platform screens for the 3D smartphone reveal in Scenes 3 & 4 |
| **Music & SFX Library** | `brag-output/composition/assets/music/`, `brag-output/composition/assets/sfx/` | Audio bed and UI/transition SFX for final assembly |

### Official Brand Tokens (Strict)
- **Primary Orange:** `#F45B2A`
- **Charcoal:** `#24272B`
- **White:** `#FFFFFF` (and `#F8F9FA` soft off-white)
- **Wordmark:** `Lodge` (`#24272B` on light / `#FFFFFF` on dark) + `Here` (`#F45B2A`), `Plus Jakarta Sans` ExtraBold (`800`), tight tracking.
- **Body Font:** `DM Sans`
- **Guardrails:** Do not invent features, guaranteed tenant numbers, rental guarantees, or financial promises. Keep the spelling **LodgeHere** and URL **lodgehere.com.ng** exact.

---

## 2. Master Audio, Voiceover & Lip-Sync Cue Sheet (35.0s)

### Voice Casting & Direction (Natural Nigerian English)
- **Landlord (Character A):** Warm, mature Nigerian male baritone (35–45), calm, conversational, business-minded.
- **Student (Character B):** Relatable young Nigerian male (20–23), natural campus cadence, slightly weary in Scene 2.
- **Narrator (Voice-Over):** Clear, confident Nigerian male commercial voice, warm and polished.
- **Music Bed:** Modern upbeat light cinematic instrumental with subtle African-inspired rhythmic percussion; ducked under all dialogue.

### Time-Coded Dialogue & SFX Table

| Timecode | Scene | Speaker | Exact Line / Audio Cue | Lip-Sync / Action |
|---|---|---|---|---|
| `0.0s–1.8s` | Scene 1 | Ambient / SFX | Gentle Nigerian daytime street ambience, distant birds, light breeze | Wide dolly-in toward student residential building |
| `1.8s–5.8s` | Scene 1 | **Landlord (On-screen)** | *"I have a good property, but how do I get it in front of students looking for accommodation?"* | Folds arms, looks at building, glances at road & phone; clear lip-sync |
| `6.0s–8.5s` | Scene 2 | Ambient / SFX | Footsteps on paved campus road, phone tap/notification sound | Student walking with backpack, checking phone, looking around |
| `8.5s–11.8s` | Scene 2 | **Student (On-screen)** | *"Finding the right place around school shouldn't be this difficult."* | Stops, sighs slightly, looks at phone; clear lip-sync |
| `12.0s–12.5s` | Scene 3 | SFX | Clean whoosh / 3D UI chime | Smooth transition to 3D smartphone reveal |
| `12.5s–15.5s` | Scene 3 | **Landlord (On-screen / VO)** | *"Wait... there's a platform where I can showcase my property to students?"* | Surprised, intrigued expression as phone orbits |
| `15.5s–20.0s` | Scene 3 | **Narrator (VO)** | *"With LodgeHere, landlords can showcase their available properties to students searching for accommodation around their schools."* | Animated listing card appears on LodgeHere UI; zoom out to Landlord smiling |
| `20.0s–24.2s` | Scene 4 | **Narrator (VO)** | *"Your property deserves to be seen by the students looking for a place to call home."* | OTS shot of Student browsing LodgeHere; spots Landlord's property |
| `24.2s–27.8s` | Scene 4 | **Landlord (On-screen)** | *"That's a smarter way to showcase my property."* | Confident smile beside building; brief acknowledgement with Student; orange `#F45B2A` accent arc |
| `28.0s–34.2s` | Scene 5 | **Narrator (VO)** | *"Are you a landlord? Bring your property to LodgeHere and let more students discover it. Visit lodgehere.com.ng to get started."* | Landlord in front of property -> 3D LodgeHere logo reveal + CTA text |
| `34.2s–35.0s` | Scene 5 | SFX | Polished 3D logo chime + music resolve | Hold clean branded end-card (`lodgehere.com.ng`) |

---

## 3. Scene-by-Scene 3D / AI-Video Generation Prompts

> **Workflow Tip:** Feed `landlord-concept.jpg` and `student-concept.jpg` as **Character Reference / Image-to-Video** inputs in Veo, Kling, Runway Gen-4, or Blender/Unreal look-dev so skin tone, facial structure, hairstyle, and wardrobe stay 100% locked across all shots. Keep `9:16` vertical framing with generous headroom and bottom safe zones for text/subtitles.

### Scene 1: The Vacant Property (`0–6s`)
- **Camera:** Wide-angle establishing shot -> smooth forward dolly-in -> cut to medium shot of Landlord with subtle handheld-feel breathing motion; shallow depth of field.
- **Environment:** Contemporary Nigerian university town in natural daylight. Clean 2-story student residential lodge (warm cream/sand plaster walls, neat dark metal compound gate, concrete courtyard, realistic tropical trees, neighboring Nigerian residential buildings, soft midday shadows).
- **AI Video Prompt:**
  > *Vertical 9:16, 30fps, premium stylized 3D animated film quality matching the character reference sheet. Scene opens on a wide establishing shot of a clean contemporary Nigerian student residential lodge building with a neat gated compound in warm natural daylight, surrounded by subtle Nigerian university-town buildings and trees. Smooth cinematic dolly-in to a medium shot of the 40-year-old Nigerian male landlord (dark brown skin, low haircut, charcoal polo with burnt-orange collar trim, dark trousers) standing near the compound entrance. He looks thoughtfully at his building, folds his arms, glances toward the road with genuine business concern, then checks his smartphone while speaking naturally with expressive eye movement and clear lip synchronization. Warm realistic sunlight, crisp architectural shadows, zero text.*

### Scene 2: The Searching Student (`6–12s`)
- **Camera:** Medium tracking shot following Student walking -> close-up on expressive face -> over-the-shoulder (OTS) shot of smartphone screen.
- **Environment:** Paved Nigerian campus-town street, warm daylight, residential lodges in soft bokeh behind him, subtle background pedestrian activity.
- **AI Video Prompt:**
  > *Vertical 9:16, 30fps, premium stylized 3D animated film quality matching the student character reference sheet. Medium tracking shot following a 21-year-old Nigerian male university student (dark brown skin, short fade haircut, white tee under open burnt-orange overshirt, dark jeans, dark charcoal backpack) walking along a sunlit Nigerian university-town street. Natural walking cycle with realistic weight shift. He holds a smartphone, glancing between the screen and nearby residential buildings, then stops, sighs slightly with mild uncertainty, and speaks while looking at his phone with clear lip synchronization. Cut to a brief over-the-shoulder close-up of his smartphone showing a clean accommodation-search map interface in charcoal and orange tones. Warm daylight, natural depth of field, no watermarks.*

### Scene 3: Introducing LodgeHere (`12–20s`)
- **Camera:** Smooth transition into hero 3D smartphone close-up -> controlled 30-degree camera orbit around the device -> smooth zoom-out revealing Landlord's positive reaction.
- **Visual Note:** Composite `landing-mobile.png` / `explore-mobile.png` onto the 3D phone screen in post-production for 100% authentic UI accuracy.
- **AI Video Prompt:**
  > *Vertical 9:16, 30fps, premium stylized 3D animated film quality. Smooth cinematic transition to a sleek 3D smartphone floating in warm daylight with subtle charcoal (#24272B) and burnt-orange (#F45B2A) UI accent cards around it. Controlled camera orbit around the smartphone screen (keep screen surface clean/solid green or neutral dark for UI screen replacement). Smoothly zoom out to reveal the Nigerian landlord from Scene 1 watching with an intrigued, brightening expression, nodding and speaking with natural hand gestures and clear lip synchronization. Polished studio-grade 3D lighting and reflections.*

### Scene 4: The Opportunity (`20–28s`)
- **Camera:** Over-the-shoulder Student smartphone shot -> smooth cut/tracking medium shot of Landlord smiling confidently beside his building -> brief close-up of Landlord.
- **AI Video Prompt:**
  > *Vertical 9:16, 30fps, premium stylized 3D animated film quality. Over-the-shoulder shot of the Nigerian university student from Scene 2 looking at his smartphone with an interested, relieved smile as he spots a property listing. Smooth cut to a tracking medium shot of the landlord standing confidently beside his sunlit student residential building, smiling warmly. The student and landlord briefly acknowledge each other across the compound entrance. Subtle warm orange (#F45B2A) graphic light accent connects the building in the background. Brief close-up of the landlord speaking confidently with natural eye blink and clear lip synchronization.*

### Scene 5: Final Call to Action (`28–35s`)
- **Camera:** Confident medium-wide hero shot of Landlord in front of his property -> smooth pull-back / clean transition to branded end-card.
- **On-Screen Text (Post-Production Overlay in `#FFFFFF` / `#24272B` / `#F45B2A`):**
  - Wordmark: **LodgeHere**
  - Headline: **LANDLORDS, LIST YOUR PROPERTY ON LODGEHERE.**
  - Supporting: **Get your property in front of students searching for accommodation.**
  - URL: **lodgehere.com.ng**
- **AI Video Prompt:**
  > *Vertical 9:16, 30fps, premium stylized 3D animated film quality. Medium-wide hero shot of the Nigerian landlord standing proudly and confidently in front of his clean, sunlit student residential building, arms relaxed, warm smile. Smooth camera push-back leaving clean negative space in the upper and lower thirds for 3D logo and typography overlay. Warm golden-hour daylight, crisp shadows, cinematic depth of field, no baked-in text.*

---

## 4. Post-Production & Lip-Sync Assembly Checklist

1. **Generate Voice Tracks:** Record or synthesize the 3 Nigerian English voice tracks (Landlord, Student, Narrator) at `48 kHz` WAV.
2. **Apply Lip-Sync:**
   - If using **AI Video**: Run rendered clips through a lip-sync pass (e.g., Runway Act-One, Kling Lip-Sync, or Sync Labs) with the Landlord and Student audio stems.
   - If using **Blender/Unreal**: Import WAV stems for jaw/viseme phoneme animation and eye-blink curves.
3. **Screen Replacement:** Perspective-pin `brag-output/composition/assets/screenshots/landing-mobile.png` and `explore-mobile.png` onto the 3D smartphone screen in Scenes 3 and 4.
4. **Brand End-Card & Subtitles:** Composite the `Plus Jakarta Sans` / `DM Sans` CTA text, `LodgeHere` wordmark, and mobile-safe subtitles (`top >= 140px`, `bottom >= 280px`, `sides >= 72px`) using Hyperframes or `ffmpeg`.
5. **Final Render Specs:** `1080 × 1920`, `30 FPS`, `H.264` MP4, `-14 LUFS` integrated loudness with music ducked under dialogue.
