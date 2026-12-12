# Changelog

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
