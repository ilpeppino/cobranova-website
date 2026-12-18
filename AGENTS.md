# COBRANOVA — BEYOND THE GAME

## 1. Project mission

Build a premium, cinematic, bilingual basketball club
website prototype for presentation to the CobraNova board.

The website must communicate:
- Strong club identity.
- Sporting ambition.
- Player development.
- Community and belonging.
- Professionalism and organizational vision.

This is a prototype for CobraNova. Public editorial content uses verified
club sources. Private demo records and cinematic placeholders are labelled.

## 2. Development environment

- Apple Silicon M4
- 16 GB unified memory
- macOS
- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- pnpm
- Git
- VS Code
- FFmpeg
- Blender
- GIMP
- Inkscape

Use the installed dependency versions and lockfile.
Do not upgrade or downgrade dependencies without a
demonstrated technical reason.

## 3. Technology stack

- Next.js: application framework and routing.
- React: component architecture.
- TypeScript: strict typing.
- Tailwind CSS: responsive styling.
- Three.js: real-time 3D rendering.
- React Three Fiber: React integration for Three.js.
- Drei: 3D rendering helpers.
- GSAP: cinematic animation timelines.
- ScrollTrigger: scroll-controlled animation.
- React Three Postprocessing: visual effects.
- next-intl: bilingual content.
- Zustand: shared application state.
- Lucide React: interface icons.
- Playwright: browser testing.

No backend, authentication, database or CMS is required
for the initial prototype.

## 4. Visual direction

Premium contemporary sports campaign.

Visual characteristics:
- Dark cinematic basketball court.
- Photorealistic imagery.
- Strong visual hierarchy.
- Oversized minimalist typography.
- Natural skin tones.
- Selective accent colors.
- Dynamic lighting.
- Volumetric light beams.
- Floating dust particles.
- Realistic floor reflections.
- Cinematic depth of field.
- Controlled motion blur.

Avoid:
- Generic corporate website templates.
- Excessive cards and rounded containers.
- Cartoon-style basketball graphics.
- Unnecessary gradients.
- Excessive interface decoration.
- Distracting animation.
- Fake official club information.

The official CobraNova logo must remain unchanged
when the approved asset becomes available.

Until then, use a temporary text wordmark.
Do not present a fabricated logo as official.

## 5. Color system

Obsidian: #080808
Carbon: #171717
Graphite: #353535
Silver: #A5A5A5
White: #F5F5F5

Official accent colors will be introduced when verified.

Use CSS design tokens for all colors, typography,
spacing and transition parameters.

## 6. Cinematic experience

The introduction contains five cinematic scenes,
followed by a full-screen navigation hub.

Treat cinematic scenes as resting points in a continuous
narrative. Keep the action between them continuous and
drive it from the same reversible scroll timeline. When a
visible real-time subject travels between scenes, animate
its actual object transform and track it with the camera.
Where media takes over, give the subject to one renderer at
a time. Preserve labeled fallbacks until matched assets exist.

SCENE 01 — THE BALL

- Matte black basketball.
- Floating gently in a dark basketball court.
- Subtle rotation.
- Dynamic overhead spotlight.
- Visible leather texture and seams.
- Club branding when available.
- Real-time Three.js rendering.

EN: IT ALL STARTS HERE.
NL: HIER BEGINT HET ALLEMAAL.

SCENE 02 — THE PLAYER

- Basketball transitions into a player's hands.
- Player catches and holds the basketball.
- Cinematic close-up.
- Maintain visual continuity with Scene 01.

EN: BELIEVE IN YOURSELF.
NL: GELOOF IN JEZELF.

SCENE 03 — THE SHOT

- Player shoots the basketball.
- Combine cinematic camera perspectives.
- Basketball travels toward the basket.
- Basket visible in the background.

EN: AIM HIGHER.
NL: MIK HOGER.

SCENE 04 — THE SCORE

- Basketball passes through the net.
- Emphasize movement, impact and achievement.
- Optional synchronized net and court sound.

EN: MAKE IT COUNT.
NL: LAAT HET TELLEN.

SCENE 05 — THE TEAM

- Diverse group of players celebrating.
- Represent youth, adults and the wider club community.
- Convey collective achievement and belonging.

EN: WE RISE TOGETHER.
NL: SAMEN GROEIEN WE.

SCENE 06 — NAVIGATION HUB

- Full-screen interactive navigation.
- Large vertical typography.
- Changing photographic backgrounds.
- Responsive keyboard, mouse and touch interaction.

EN: MORE THAN A GAME.
NL: MEER DAN EEN SPEL.

## 7. Cinematic engine

Use a hybrid rendering architecture:

- Real-time 3D for the opening basketball.
- Pre-rendered media for photorealistic human scenes.
- GSAP for camera, scene and typography transitions.
- HTML/CSS for accessible interface elements.

Implement a reusable scene interface.

The engine must support:
- Scene registration.
- Scene lifecycle management.
- Forward and reverse scrolling.
- Scroll-controlled animation progress.
- Automatic snapping between scenes.
- Configurable transition duration.
- Asset preloading.
- Lazy loading.
- Loading indicators.
- Replay.
- Skip.
- Pause where applicable.
- Reduced-motion fallback.
- WebGL failure fallback.
- Keyboard and touch navigation.
- Cleanup of GPU resources and event listeners.

Do not attempt to simulate photorealistic human
characters using crude procedural geometry.

Use clearly identified placeholder scenes until
approved cinematic assets are available.

## 8. Player variants

Support four configurable variants:

- youth-male
- youth-female
- adult-male
- adult-female

Randomly select one player per cinematic session
when the player setting is random.

Maintain the same selected player throughout the
catching and shooting scenes.

Use a central asset manifest for player-specific
images and cinematic sequences.

Do not claim that player variants are visually
complete until the corresponding assets exist.

## 9. Visitor behavior

First visit:
- Ask the visitor to select Dutch or English.
- Save the language preference locally.
- Initialize the cinematic experience if it has not been completed or skipped.
- Initialize audio only following user interaction.

Subsequent external visits:
- Respect the saved language preference.
- Open the navigation hub after the introduction has been completed or skipped.
- Offer an introduction replay option.

Returning home from an informational page:
- Open the navigation hub directly. The logo and members portal return
  links follow the same rule.

Always provide:
- Skip introduction.
- Replay introduction.
- Sound toggle.
- Language switch.
- Navigation access.

Do not require the cinematic introduction to access
the website's informational content.

## 10. Website structure

Implement the following pages in both languages:

1. Teams / Teams
2. About the Club / Over de Club
3. Coaches / Trainers
4. Club News / Clubnieuws
5. Sponsors / Sponsoren
6. Club History / Clubgeschiedenis
7. Contact & Facilities / Contact & Accommodaties
8. Membership / Lidmaatschap
9. Matches / Wedstrijden

Use localized routes with consistent language switching.

Example routes:
- /en/teams
- /nl/teams
- /en/club
- /nl/club
- /en/coaches
- /nl/trainers
- /en/news
- /nl/nieuws
- /en/sponsors
- /nl/sponsoren
- /en/history
- /nl/geschiedenis
- /en/contact
- /nl/contact

Preserve the equivalent page when switching languages.

Mark fictional content as demonstration content. Label public club
information as part of the website prototype and retain its provenance.
See [Public content audit](docs/PUBLIC-CONTENT-AUDIT.md).

Do not invent real names, addresses, contact details,
historical achievements or sponsor relationships.

## 11. Navigation

During cinematic introduction:
- Minimal CobraNova wordmark.
- Hamburger menu.
- Language selector.
- Sound control.
- Scene progress indicator.
- Skip introduction control.

Navigation hub:
- Large vertical navigation typography.
- Background changes with active menu selection.
- Mouse hover support.
- Keyboard focus support.
- Touch-compatible interaction.
- Accessible links.
- Replay introduction control.

Informational pages:
- Consistent visual identity.
- Responsive navigation.
- Return-to-home control.
- Language switching.
- Prototype content notice.

## 12. CobraNova Studio

Implement a development-only control panel.

Use Zustand for centralized runtime configuration.

Cinematic material, lighting and transition settings must
be externally adjustable through validated, versioned JSON.
Treat appearance and motion as independent configurations.
Reject invalid imports atomically and preserve omitted
values wherever a schema supports partial imports.

Initial settings:
- Rotation: 30
- Floating: 50
- Lighting: 75
- Particles: 40
- Transition duration: 2 seconds
- Player: random
- Reflection: true
- Blur: true
- Sound: true, subject to browser interaction rules

Required controls:
- Rotation speed.
- Floating amplitude.
- Lighting intensity.
- Particle density.
- Transition duration.
- Player variant.
- Floor reflections.
- Motion blur.
- Sound.
- Scene selection.
- Replay.
- Reset defaults.
- Export JSON configuration.
- Import JSON configuration with validation.

Additional developer diagnostics:
- Current scene.
- Scroll progress.
- Selected player.
- Asset loading status.
- WebGL availability.
- Frame-rate estimate.
- Active quality tier.
- Viewport dimensions.

All controls must affect real engine behavior when
the corresponding feature is implemented.

Unavailable features must be explicitly identified.
Do not create decorative controls that do nothing.

Studio must not appear in production builds.

## 13. Audio

Audio is optional and user-controllable.

Support:
- Basketball bounce.
- Basketball impact.
- Net movement.
- Court ambience.
- Team celebration.

Use local audio assets only.
Do not download unlicensed audio.

Handle browser autoplay restrictions.
Do not play audio before permitted interaction.
Respect mute preferences across sessions.

## 14. Responsive design

Desktop and mobile must share the same narrative
and overall cinematic experience.

Adapt:
- Camera framing.
- Asset resolution.
- Typography.
- Touch controls.
- Device pixel ratio.
- Particle density.
- Rendering quality.

Do not require identical pixel output on all devices.

Performance goals:
- Target 60 FPS where practical.
- Provide a lower-quality fallback.
- Avoid excessive GPU memory use.
- Avoid unnecessary full-resolution assets.
- Pause inactive rendering where possible.

These are targets, not verified performance claims.

## 15. Accessibility

Implement:
- Semantic HTML.
- Keyboard navigation.
- Visible focus states.
- Accessible control names.
- Sufficient contrast.
- Reduced-motion support.
- Skip introduction.
- Non-WebGL fallback.
- Text alternatives for meaningful images.

Do not trap visitors inside scroll animations.

## 16. Asset management

Use local assets and an explicit asset manifest.

Directories:
- public/models
- public/textures
- public/images/players
- public/images/court
- public/images/navigation
- public/images/content
- public/sequences
- public/videos
- public/audio
- public/fonts
- graphics/blender
- graphics/source

Record asset provenance and license information.

Never download large media collections automatically.
Do not use unverified remote image URLs as dependencies.

Keep large source assets out of Git where appropriate.

## 17. Engineering standards

- Modular architecture.
- Strict TypeScript.
- Reusable components.
- Clear separation of content and presentation.
- Centralized design tokens.
- Centralized cinematic configuration.
- No hardcoded language strings in shared UI.
- No unnecessary dependencies.
- No destructive commands.
- No external publishing.
- No credentials in source code.
- No fabricated test results.

Use client components only where necessary.
Handle browser-only APIs safely.
Avoid hydration mismatches.
Clean up animations and rendering resources.

## 18. Verification

Before declaring a milestone complete:

- Run TypeScript checks.
- Run ESLint.
- Run the production build.
- Run relevant Playwright tests.
- Check browser console errors.
- Check desktop and mobile layouts.
- Test both languages.
- Test navigation.
- Test replay and skip.
- Test developer controls.
- Test reduced-motion behavior.

Document any checks that could not be performed.

## 19. Documentation

Maintain:
- README.md
- AGENTS.md
- docs/REQUIREMENTS.md
- docs/ARCHITECTURE.md
- docs/STORYBOARD.md
- docs/ASSETS.md
- docs/CHANGELOG.md

Record architectural decisions, limitations,
implemented features and outstanding work.

## 19A. Members portal proof of concept

Cinematic development is paused during milestone 0.6A. Preserve the existing
introduction, Three.js rendering, basketball trajectory, media handoff, Studio,
assets and regression tests as the review baseline. Leave shooting, scoring
and celebration animation work for a separately approved milestone.

Keep the members portal within its own route and component boundaries. Reuse
the public site’s design tokens, typography, logo and supplied
pilot imagery. Review desktop and mobile screenshots alongside the homepage,
then walk through each role manually before seeking board acceptance.

Use fictional records and a server-only, explicitly enabled demo environment.
Enforce role and resource authorization at the server read and write boundaries.
Keep the proof of concept small. See [Members portal](docs/MEMBERS-PORTAL.md).

## 19B. Official Coaches & Board and coach demo

Refresh the public directory from the official CobraNova listing with
`python3 scripts/import-coaches.py`. Preserve the source snapshot and keep
confirmed corrections in `src/content/coaches/overrides.json`. Use published
roles, assignments and club inboxes. Use a branded fallback for placeholder
portraits or portraits awaiting reuse permission.

Giuseppe Tempone (Peppe) confirmed Coach, V14-1 and prototype use of his
published portrait. Keep the older X12-1 assignment and its inbox in source
provenance. Keep demo roles and operational fixtures separate from the directory.
Cinematic and Studio development remains paused.

## 19C. NBB Competition Centre

Keep NBB competition data in the separate server-side adapter. The coach
centre requires the existing coach and assigned-team authorization. The
public Match Centre uses the verified club-wide fixture response separately.
The 0.9 demo scope is CobraNova club 44, team 3531 (Mannen U18 1), with
NBB competitions 4117 and 4466 for 2026–2027. Use the documented case-sensitive parameters and
retain the source’s standings ranks, row order and points.

Never turn a 0–0 placeholder into a completed result. Clearly distinguish
refreshed, cached, synthetic and unavailable data. Keep attendance, training
and other member demo records fictional. Use controlled fixtures for
automated tests and a separate smoke check for real upstream access. See
[NBB integration](docs/NBB-INTEGRATION.md). Cinematic and Studio development
remains paused for the competition milestone.

## 19D. Online members portal demonstration

Use fictional Head Coach Jordan Demo and scope coach access to M18-1. Retain
the V14-1 fixtures used by other roles. Keep the public website and Studio
available in the default application. Stage the external board package using
the asset allowlist and route exclusions documented in
[Deployment](docs/VERCEL-DEPLOYMENT.md). Require the review grant and Redis
before enabling demo access in that package. Keep credentials server-side
and preserve role and team authorization independently of the review gate.
Provisioning and deployment require explicit user direction.

## 20. Development workflow

Work in small, testable milestones.

Preserve existing user files and configuration.
Inspect the repository before making changes.
Do not overwrite unrelated work.

Consolidate Terminal instructions into a single
copy-paste block whenever practical.

For complex operations, provide executable scripts.

Do not claim completion until verification succeeds.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
