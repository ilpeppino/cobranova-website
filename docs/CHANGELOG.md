# Changelog

## 0.9 — Online Members Portal Demonstration

- Replaced the private coach account with fictional Head Coach Jordan Demo
  and scoped the coaching tools and NBB centre to CobraNova M18-1.
- Bundled validated NBB results and standings for competitions 4117 and 4466.
- Added members-only routing, a revocable board review gate and a staged
  deployment package with a branding asset allowlist.
- Added shared Redis-backed session persistence, expiration, response
  updates and revocation for the board demo. Kept in-memory local sessions.
- Added the [Vercel deployment runbook](VERCEL-DEPLOYMENT.md) and local
  browser coverage against two portal instances sharing Redis.


## 0.8D — Final public content alignment

- Expanded bilingual membership, safeguarding, match duties, club resources,
  correspondence and registration details using the official public sources.
- Linked competition uniform ordering directly to Special Balls and added a
  local Home filter shortcut to the public Match Centre.
- Added compact footer resources, coach testimonial summaries, curated story
  links, dated vacancy summaries and the historical anniversary programme.
- Added court landmarks and translated recreational team labels while retaining
  the verified timetable. The [board validation list](BOARD-CONTENT-VALIDATION.md)
  records open source and permission questions.

## 0.8B — Public visual refinement and Match Centre

- Updated homepage brand accents, centered actions and public header links.
- Restored 23 published coach portraits and added initials for placeholders.
- Added verified club-wide NBB fixtures and results with a cached fallback.

## 0.8A — Public website alignment

- Added bilingual Membership and Matches routes with official source links.
- Replaced sample public descriptions with verified training, club policies,
  contact information, archived news and the club’s honour roll.
- Rechecked the existing Coaches & Board and sponsor snapshots.
- Reused the verified V14-1 competition snapshot on the public Matches page.

## 0.6E — Homepage navigation and intro replay

- Public and members portal return links open the navigation hub directly.
- Intro completion and skip persist across languages and browser visits.
- Explicit replay remains available from the hub and preserves saved completion.
- Added desktop and mobile regressions for navigation, history, reloads and
  transient cinematic frames.

## 0.1.0 — Application foundation

- Added the Dutch and English navigation hubs and seven localized information sections.
- Added first-visit language selection, equivalent-page language switching and persistent language and sound preferences.
- Introduced the responsive dark shell, temporary wordmark, CSS court study, design tokens and demonstration notices.
- Added Playwright coverage for navigation, localization, visitor preferences, keyboard access and reduced motion.
- Documented the integration points for the cinematic engine and CobraNova Studio.

TypeScript, ESLint, the production build and all six Playwright cases passed. Tests covered desktop and mobile Chromium, both languages, all information routes, preference persistence, keyboard access and reduced motion. The first-visit flow had no browser console errors. The sandboxed build could not open Turbopack's local worker port. Running Next directly with local port access completed the build.

Intro replay, intro skip, WebGL recovery, audio playback and Studio controls are scheduled for later milestones, so those checks do not apply to 0.1.

## 0.2.0 — Cinematic engine

- Added the bilingual introduction, native-scroll GSAP snapping, scene controls, keyboard and touch input, skip and replay.
- Rendered the opening basketball with recessed seams, local leather relief, roughness variation, dynamic lighting and atmospheric dust. Added responsive framing, a full-tier floor reflection, pause, WebGL fallback and reduced motion.
- Added local storyboard studies and a typed media manifest. Each introduction session selects and retains one player variant.
- Exposed shared Zustand state and settings for future Studio integration. Audio playback and the Studio interface remain scheduled for milestone 0.3.

TypeScript, ESLint, the production build and all 14 Playwright cases passed, including the six foundation cases. Desktop and mobile Chromium covered wheel and touch snapping, reversal and interruption, replay and skip, return-home behavior, preferences, reduced motion, real-time Canvas rendering and both unavailable and lost WebGL contexts. Browser console error assertions passed on the first-visit and real-time rendering paths. The production build used the documented direct Next invocation with local worker-port access. Safari, physical mobile devices and frame-rate benchmarking were outside this verification run.

## 0.3.0 — CobraNova Studio and audio infrastructure

- Added the bilingual development-only Studio overlay, live basketball, lighting, camera and timeline controls, quality overrides, measured diagnostics and asset inspection.
- Added persistent developer settings, four built-in presets, named custom presets, reset and validated JSON import and export.
- Added gesture-gated scene audio infrastructure with master volume, visitor mute and a checked manifest of local sound files.
- Marked lighting temperature, bloom and motion-blur postprocessing unavailable. Final sound assets and production media remain milestone 0.4 work.

TypeScript, ESLint and the production build passed. Desktop and mobile Chromium passed 16 production cases, including all 14 previous cases and two Studio isolation checks, plus eight development Studio cases. The production output scan found no Studio UI or preset markers. Missing audio generated no requests or browser console errors. Actual playback awaits the local assets. React Three Fiber emits an upstream `THREE.Clock` deprecation warning in development with the installed versions.

## 0.4A — Asset production pipeline

- Defined exact delivery paths and profiles for branding, ball and court assets, all four player variants, cinematic media, navigation, informational pages and five audio cues.
- Added local inventory validation, dry-run media optimization and non-overwriting review output.
- Added planned paths and existing fallback status to the development Studio inspector. Renderer and audio registrations retain their existing files and fallbacks.

TypeScript, ESLint, the production build and all 24 existing Playwright cases passed. Studio cases also verify a planned player clip, an existing storyboard placeholder and an expected audio filename. CLI smoke checks covered dry-run, WebP/MP4/M4A output, source preservation, overwrite protection, validation failures and strict missing-asset reporting. All six registered assets passed validation. The inventory reports 68 planned required files and ten absent optional sequences.

## 0.5A — Cinematic pilot media integration

- Applied the supplied site logo and mapped the decal onto the existing ball material.
- Registered the installed adult-male catch and shot pair, shared score and team clips, and four Studio portraits from the asset inventory.
- Added responsive, forward and reverse video scrubbing with one active decoder, poster fallback and reduced-motion stills.
- Added Studio diagnostics for video position, duration, rendition, fallback and eligible player variants.

TypeScript, ESLint, the production build and all 30 Playwright cases passed, including the 24 existing cases. Desktop and mobile Chromium verified real video decoding and forward and reverse seeking using the clip duration. Poster fallbacks, reduced motion, browser error assertions and Studio isolation passed. Desktop and mobile captures of the ball and team scene were reviewed. Safari and physical mobile devices were outside the verification run. The validator reports 25 valid assets, zero invalid assets, 49 missing required assets and ten absent optional sequences.

## 0.5A.1 — Continuous opening transition proof of concept

- Added scroll-driven 3D action between the opening and catch resting points using the original ball mesh, material and decal.
- Kept the Canvas mounted through the catch boundary and added configurable camera follow, target and footage handoff.
- Added Studio tuning and a 3D trajectory and target preview. The installed catch poster serves as a temporary composition reference.

TypeScript, ESLint, the production build and all 36 Playwright cases passed, including the 30 existing cases. Browser tests verified that the same Canvas crosses the catch boundary, disappears at handoff and returns on reverse scrolling. Desktop and mobile Chromium captures were reviewed. The existing native-touch snap test overshot once during a parallel run and passed in the full production rerun with two workers.

## Scene 01 continuity fix

- Confirmed two causes. Scene changes outside the adult-male opening pair unmounted the Canvas and disposed its renderer and textures. Re-entry showed the static study during initialization. Even with the Canvas retained, removing the still also removed the court photograph, exposing the CSS gradient through the transparent renderer.
- Kept a single Canvas for the introduction, with demand rendering while inactive and a frozen idle animation clock. The still and first textured frame share the same arena photograph. The renderer clears to transparent black, and reduced-motion and WebGL failure paths retain the static study.
- Masked the ball in the temporary catch composition and kept the footage hidden until the 3D ball yields. The installed footage still has a visible change of composition at the handoff. A matched live-action catch remains future work.

TypeScript, ESLint, the production build and all 38 Playwright cases passed, including the original 30. Desktop and mobile Chromium verified repeated reversals, Canvas reuse after a later scene, transparent clearing, delayed texture loading and reversal from the unavailable-player storyboard. No browser errors were reported by the continuity assertions. Safari and physical devices were outside this verification run.

## 0.5A.1 — Physical opening flight and transition editor

- Made the launch, two Bézier control points and catch target editable in scene coordinates. The original ball keeps a constant physical scale in flight. Its camera follows the path and fits the temporary handoff to the actual desktop or mobile poster crop.
- Added Studio scrubbing, forward and reverse preview, paused inspection, duration, camera aim, debug markers and versioned transition JSON. Preview shares the scroll controller's position and cancellable tween without scrolling the page.
- Retained the court and renderer continuity fix. The 3D ball yields before the existing catch media appears. The pilot footage still uses a static pose and has a visible change of lighting or composition at the cut.

TypeScript, ESLint, the production build and all 42 Playwright cases passed, including the 38 existing cases. Desktop and mobile Chromium verified the rendered start, midpoint and handoff, repeated reversals, camera response, responsive alignment, Canvas reuse, Studio configuration validation, fallbacks and production isolation. The continuity and editor browser error assertions passed. The existing development `THREE.Clock` warning remains. Safari and physical devices were outside this verification run.

## Studio reference inspection

- Added exact frame shortcuts at 0%, 25%, 50%, 75% and 100%. Clean Preview hides Studio, the site chrome, captions and debug guides without changing the canvas bounds or the selected progress. Scroll is locked until Escape or the keyboard-accessible return control restores Studio.
- Added reference JSON with the sampled camera and ball transforms, field of view, projected ball center in normalized coordinates and viewport CSS pixels, viewport and canvas dimensions, selected player and transition settings. After the handoff the export identifies the real-time ball as hidden.
- Added Studio controls for when the opening title finishes fading and when the catch title starts appearing. The defaults leave the main flight clear.
- Use a manual screenshot in Clean Preview to capture the complete composition. The court, masked poster and video are separate browser layers from WebGL.

TypeScript, ESLint, the production build and all 44 Playwright cases passed, including the original 42. The new desktop and mobile cases verify exact progress, title timing, scroll lock, unchanged camera framing, keyboard return and the exported frame values. The existing native touch test now uses a controlled swipe without simulated fling and keeps its snap and reversal assertions.

## 0.5A.2 — Photorealistic basketball and appearance configuration

- Added master-inspired pebbled black leather, roughness variation, controlled overhead and rim lighting, and adjustable curved logo ink. The original mesh, pivot, trajectory, court photo and supplied brand files carry forward.
- Added **Original** and **Cinematic Leather 01**, live Studio appearance controls, local named presets and validated file or paste imports with single-step undo. The [appearance schema](BALL-APPEARANCE.md) documents exact ranges and includes a canonical JSON export.
- Saved **Cinematic Catch — Calibration 01** as an explicit selectable transition preset. Production transition defaults still use the original path and duration.

TypeScript, ESLint, the production build and all 46 Playwright cases passed, including the original 44. Desktop and mobile Chromium verified appearance settings against the live render, atomic imports, preset persistence, unchanged trajectory values and Clean Preview. The local validator reported 26 valid assets and zero invalid assets. The grain regenerated byte-for-byte, and matching before-and-after frames were reviewed at 0% and 50%. The existing development `THREE.Clock` warning remains. Safari and physical-device GPU performance were outside this run.

## 0.5A.5 — Adult-male catching motion

- Integrated the installed 97-frame, watermarked catch pilot with a separate ball-free anticipation plate extracted from frame 0. A shared cut gives ownership to the decoder once its target frame is ready. The persistent canvas resumes the ball on reversal.
- Added responsive, frame-quantized seeking, an editable catch aperture, Studio frame stepping and decoder diagnostics. Scene 02 rests on the terminal possession frame. Reduced motion and failed decoding can use the installed possession still.
- Added version 2 transition JSON with video and title timings, validated version 1 compatibility and an experimental 0.780 cut at source frame 26. The [calibration guide](CATCH-HANDOFF.md) records the source timings and exact ranges. Production trajectory defaults and the approved working preset remain intact.
- Measured the source at 24 fps: first faint ball edge at frame 2, clear approach by frame 12, first fingertip contact at frames 27–28, two-handed catch by frame 43 and stable possession at frames 90–96. Chromium reference captures cover both desktop and mobile immediately before, at and after handoff and at possession.
- TypeScript, ESLint and production build passed. All 30 production Playwright cases and all 20 Studio development cases passed on desktop and mobile Chromium. The development console continues to show the installed React Three Fiber `THREE.Clock` deprecation warning. The handoff remains visually perceptible due to ball appearance, seam/logo, lighting and hand-pose differences. Safari and physical-device playback were not tested.

## 0.5A.6 — Shared catch media framing

- Replaced the separate anticipation and video containers with one persistent 16:9 media frame. Both source layers now share fit, position, scale, transform and clipping rules; the Three.js ball target and aperture measure that same frame. Studio shows computed source/frame rectangles, effective scale and a development-only aperture outline. Reference JSON includes media geometry.
- Playwright verified desktop and mobile layouts at handoffs 0.630 and 0.780, media scales 0.80/0.90/1.00, nonzero alignment, both source ownership states, reverse handoff and persistent Canvas. Frame deltas between anticipation and video measured 0 px at all tested points. Clean screenshots and geometry measurements are in `/tmp/cobranova-0.5A.6/`.
- TypeScript, ESLint and production build passed. All 30 production and 22 Studio Playwright cases passed across desktop and mobile Chromium. Browser console assertions were clean; the existing development `THREE.Clock` deprecation warning remains.

## 0.5A.7 — Final catch pilot

- Replaced the late-flattening quintic travel curve with smoothstep and delayed the camera's screen-target fit until the final 0.120 timeline progress before the effective cut. The ball now continues moving toward its endpoint until video ownership; dynamic handoff changes keep the 3D endpoint synchronized.
- Added the selectable **Cinematic Catch — Final Pilot 03** experiment and ready-to-import version 2 JSON. It uses Calibration 01's spatial path, an effective cut at 0.650, frames 26–96, three-second duration and incoming title at 0.860. Calibration 01 and production defaults are unchanged.
- Reviewed local source masters. The cleanest independent catch composition includes a second ball, so the existing extracted anticipation plate remains to avoid a duplicate; Kling branding remains visible before handoff.
- TypeScript, ESLint and production build passed. All 32 production Playwright cases and all 24 Studio development cases passed on desktop and mobile Chromium. The installed Three.js integration still reports its development `THREE.Clock` deprecation warning.

## 0.5A.7 corrective — restore accepted catch composition

- Reverted Final Pilot 03's smoothstep travel and final-0.120 camera fit. Restored 0.5A.6's quintic ball travel and camera fit coupled to the same eased travel, preserving the accepted apparent size and screen-space alignment. The brief terminal rotation interval is accepted.
- Added **Cinematic Catch — Final Pilot 04** and [importable version 2 JSON](catch-handoff.final-pilot-04.json) at effective handoff 0.780. Final Pilot 03 remains selectable for comparison; shared media and source assets are unchanged.
- Verified TypeScript, ESLint, production build, all 32 production Playwright cases and all 24 Studio cases across desktop and mobile Chromium. Visual captures at 0.650, 0.770, 0.779 and 0.780 are in `/tmp/cobranova-0.5A.7-corrective/`. The existing development `THREE.Clock` deprecation warning remains.

## 0.6A — Members portal proof of concept

- Added the bilingual members login and direct public entry points from the
  header, hub and mobile menu.
- Added four branded demo dashboards with server-validated sessions, role and
  resource authorization, schedule filtering, availability, attendance and
  announcement viewing.
- Kept the demo opt-in and used fictional fixtures with per-session changes.
- Paused subsequent cinematic animation work. Existing cinematic and Studio
  changes remain the review baseline.
- Added a dedicated portal Playwright suite and desktop and mobile visual
  review coverage. See the [members portal handoff](MEMBERS-PORTAL.md).

## 0.6B — Official Coaches & Board and personalized coach demo

- Imported 42 public club profiles from all five directory pages and verified
  their AJAX results and detail pages. Added a reusable refresh script,
  source snapshot and separate manual overrides.
- Added searchable English and Dutch directory pages with team and role
  filters, four editorial groups and accessible published contact links.
  Added Giuseppe Tempone’s approved portrait and a branded fallback for
  placeholders and portraits awaiting permission.
- Personalized the existing coach account for Giuseppe Tempone (Peppe), with
  the confirmed V14-1 assignment, profile and avatar. Scoped the server demo
  fixtures to V14-1 for the coach account and kept the old X12-1 entry in source
  provenance. Verified fresh session resolution after a guest visits the profile.
- Captured and reviewed the directory, coach dashboard and coach profile
  against the homepage on desktop and mobile. See the [asset inventory](ASSETS.md)
  and [members portal handoff](MEMBERS-PORTAL.md).

TypeScript, ESLint and the production build passed. Chromium passed all 40
public-site and cinematic checks, all 28 portal checks and all 24 development
Studio checks across desktop and emulated mobile. The existing development
`THREE.Clock` deprecation warning remains.

## 0.6C — NBB Competition Centre

- Verified CobraNova database club 44, V14-1 team 631 and 2026–2027
  competition mappings 4809 and 4547 with the public NBB API.
- Added authenticated results, fixtures, standings, team and opponent
  analysis, and match iCalendar downloads in English and Dutch. The coach
  dashboard adds a competition preview before the fictional demo tools.
- Added a server-side adapter with strict source validation, a bounded
  retry, a 60-minute local cache and a verified offline snapshot. Added
  fixture-driven data, presentation and authorization checks.
- Preserved NBB ranking order and points. Unresolved fixtures and the
  ambiguous published 20–0 are excluded from played-game analysis.

TypeScript, ESLint and the production build passed. All 114 Playwright
checks passed, including the 92 existing cases. A separate native-fetch
smoke test verified live synchronization, standings and the calendar export.
The desktop and mobile captures and cached restart were checked.

## 0.6D — Official sponsors and partnerships

- Matched 28 official homepage carousel slides to 14 unique sponsor records.
  Verified all categories on the current partner page, including Helpside
  Audit & Risk as one of four main sponsors.
- Added the shared local snapshot, review-first importer and 14 lossless WebP
  logos. Published ten verified external sponsor destinations and the club’s
  dedicated sponsorship contact.
- Added the bilingual hub marquee with pause, hover and focus handling, touch
  and keyboard browsing and reduced-motion support. Replaced the fictional
  sponsor copy with the sourced editorial page and public footer strip.

TypeScript, ESLint and the production build passed. Playwright passed all 126
checks across the public, members and Studio suites. Desktop and mobile hub
and Sponsors page screenshots were captured and reviewed.
