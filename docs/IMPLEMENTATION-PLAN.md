# CobraNova Implementation Plan

## Milestone 0.1 — Application foundation

- Bilingual routing and content.
- Design tokens and typography.
- Responsive application shell.
- Seven informational pages.
- Navigation hub.
- Persistent visitor preferences.

## Milestone 0.2 — Cinematic engine

- Real-time basketball rendering.
- Scene lifecycle architecture.
- GSAP timeline and scroll control.
- Five cinematic scenes.
- Placeholder media integration.
- Replay and skip functionality.
- Keyboard and touch controls.

## Milestone 0.3 — Developer controls

- CobraNova Studio.
- Live configuration changes.
- Diagnostics.
- Configuration import and export.
- Quality settings.
- Audio management.

## Milestone 0.4A — Asset production pipeline

- Delivery inventory and production specifications.
- Local validation and media optimization.
- Planned-file visibility in Studio.

See the [asset production guide](ASSET-PRODUCTION-GUIDE.md).

## Milestone 0.4 — Asset production

- Official logo integration.
- Basketball model and textures.
- Court environment.
- Four player variants.
- Catching and shooting sequences.
- Net scoring sequence.
- Team celebration sequence.
- Navigation photography.
- Audio effects.

## Milestone 0.5 — Cinematic integration

- Replace placeholder assets.
- Refine lighting and camera motion.
- Integrate player-specific sequences.
- Refine typography and transitions.
- Synchronize audio.

## Milestone 0.5A — Cinematic pilot media integration

- Installed CobraNova branding and basketball decal.
- Adult-male catch and shot, shared score and celebration videos, and poster fallbacks.
- Responsive scroll scrubbing, eligible player filtering and Studio media diagnostics.

## Milestone 0.5A.2 — Basketball appearance

- Master-inspired black leather grain, recessed seam shading, curved logo and balanced rim lighting.
- Versioned appearance JSON and Studio material, light, logo and preset controls.
- Original appearance and approved catch calibration available separately for repeatable comparison.

## Milestone 0.5A.5 — Catch motion integration

- Separate ball-free anticipation, matched decoder handoff and two-handed possession.
- Reversible frame-quantized video scrubbing, Studio handoff controls and version 2 transition files.
- Experimental calibration and source-frame measurements in the [catch handoff guide](CATCH-HANDOFF.md).

## Milestone 0.6 — Optimization

- Desktop and mobile testing.
- Safari and Chromium compatibility.
- Accessibility.
- Asset compression.
- Rendering performance.

## Milestone 0.6A — Members portal proof of concept

- Add a bilingual public entry and a branded login with four fictional accounts.
- Demonstrate player and guardian schedules, availability, team rosters,
  attendance registration, announcements and read-only board operations.
- Keep the demo opt-in and enforce permissions on the server.
- Review desktop and mobile screenshots alongside the unchanged cinematic
  baseline and walk through each role before board acceptance.
- Pause subsequent cinematic animation development during this work.
  Keep shooting, scoring and celebration development outside this milestone.

See the [members portal handoff](MEMBERS-PORTAL.md).

## Milestone 0.6B — Official Coaches & Board and personalized coach demo

- Import the public CobraNova directory into a dated snapshot. Audit the
  numbered pages, AJAX, filter controls and public profiles.
- Apply confirmed corrections at presentation time. Preserve original
  assignments and club inboxes for provenance.
- Replace the Coaches and Trainers pages with a bilingual searchable directory
  grouped by coaching, board, technical committee and club organization.
- Personalize the authenticated coach workspace and profile for Giuseppe
  Tempone (Peppe). Limit coach operations to the fictional V14-1 workspace and
  keep the other demo roles.
- Verify the directory and portal in both locales and capture desktop and
  mobile screenshots. Review portrait permissions before public deployment.

## Milestone 0.6C — NBB Competition Centre

- Verify the CobraNova V14-1 team and both 2026–2027 divisions from the NBB source.
- Add a validated, cached server adapter with a verified offline snapshot.
- Add coach scoreboards, standings, filters, team and opponent analysis and
  calendar downloads in both languages.
- Keep fictional coaching tools separate from public competition records.
- Run controlled fixtures for automated checks and verify real API access and
  desktop and mobile layouts separately.

See the [NBB integration handoff](NBB-INTEGRATION.md).

## Milestone 0.6D — Official sponsors and partnerships

- Match every unique slide in the official homepage carousel to the current
  club sponsor listing and preserve the original order in the local dataset.
- Add the review-first importer, local logo derivatives, bilingual hub
  marquee, Sponsors page and compact strip on public information pages.
- Verify the marquee controls, native horizontal browsing, sponsor link
  metadata and localized layouts. Review the hub and Sponsors page on desktop
  and mobile.

See the [sponsor handoff](SPONSORS.md).

## Milestone 0.6E — Homepage navigation and intro replay

- Open the navigation hub from public and members portal return links.
- Persist completion and skip in the existing visitor preferences across
  locales, reloads and history navigation.
- Keep explicit replay available and verify that the cinematic stage stays
  unmounted on hub returns in desktop and mobile browsers.

## Milestone 0.8A — Public website alignment

- Align both languages with the official public inventory.
- Provide membership and match routes alongside the existing hub navigation.
- Recheck coach assignments, sponsors, training slots, fees and policy sources.
- Verify every public route on desktop and mobile and capture review screenshots.
- Use the existing verified V14-1 competition snapshot with upstream links.
- See [Public content audit](PUBLIC-CONTENT-AUDIT.md) for the source register.

## Milestone 0.8B — Public visual refinement and club-wide Match Centre

- Apply the existing brand colors and center the homepage actions.
- Move verified social and shop links to the normal public header.
- Restore published coach portraits and track redistribution rights.
- Present the club-scoped NBB schedule with verified cached fallback, bilingual
  filters and club-ID-based orange cards.
- Follow up on portrait permissions, Facebook verification and the remaining
  team schedules.

## Milestone 0.8D — Final public content alignment

- Resolve verified membership and policy gaps in the existing bilingual routes.
- Use direct policy documents, the privacy officer inbox and the local Home
  fixture filter where original WordPress actions are unavailable.
- Add source-backed editorial summaries, club identification and priority
  resource links using the existing homepage and public visual system.
- Verify localized routes, layouts and navigation in the production build.
  See [current parity status](PUBLIC-CONTENT-PARITY.md).
- Bring the [outstanding confirmations](BOARD-CONTENT-VALIDATION.md) to the
  board and keep optional search and archive work for a later milestone.

## Milestone 1.0 — Board presentation

- Complete local prototype.
- Verified navigation and functionality.
- Presentation-ready cinematic experience.
- Documented remaining limitations.
