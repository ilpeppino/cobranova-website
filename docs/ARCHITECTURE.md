# Architecture

## Routes and content

The root and localized pages have separate App Router layouts. The localized layout sets the HTML language server-side. In the default mode, the proxy reads the language preference cookie and redirects only the root URL. Explicit localized URLs take precedence and open directly, including on first visit.

`src/i18n/routes.ts` maps stable section keys to localized paths. The shared information template and language switch use those keys to resolve equivalent pages. `src/i18n/messages.ts` holds interface translations and uses next-intl with an explicit locale. `src/content/sections.ts` contains the typed fictional content. Known locales and sections are generated at build time.

## Presentation and state

The server-rendered shell composes the hub and information pages. CSS tokens define color, type, spacing and motion. The decorative court responds to hover and keyboard focus. Touch visitors use the section links directly. Reduced motion keeps the court fixed.

Language selection writes a first-party cookie for subsequent root requests. The sound toggle updates a separate Zustand visitor store backed by local storage. Rehydration starts after mount. The audio manager observes the saved mute setting independently of Studio settings.

## Members portal

The public shell and hub link to the localized members login. Portal navigation
uses the same locale and language preference link as the public site. The
default portal returns to the hub. The members-only brand link opens the
localized login, and a separate link opens the official club website.

The login and authenticated routes share the public design tokens, supplied
CobraNova logo. The full local portal also uses pilot photography. Portal CSS is scoped to its own pages and
public entry controls. The dashboard renders server-side with responsive
navigation, with small client components for field visibility and action
feedback. It has no scroll-driven animation.

The default application offers in-memory demo sessions for local use. An
explicit members-only mode sends the root and locale roots to the localized
portal entry. Proxy rejects public routes and media and sends private
no-store and noindex headers. The staged board package omits public page
entry points and ships only allowlisted branding. Cinematic runtime and
audio are mounted within the public route group.

The portal authorizes the board review grant and the demo session
independently. A password-derived signing key validates the Secure, HttpOnly
review cookie against a revocable Redis record. The demo session is bound to
that grant in members-only mode. Every protected render, calendar download
and write action resolves the current session on the server. The repository
then applies role, team and resource authorization per operation.

A storage interface supports memory and Upstash Redis REST. Redis records
have absolute expiry. A single-key Lua update keeps the existing TTL and
serializes changes to individual response fields. Role sign-out revokes the
demo record. Ending review revokes the grant and clears the role session.
The board gate uses expiring Redis counters for rate limiting and fails
closed on configuration or storage errors. Changes are scoped to one
session. See [Members portal](MEMBERS-PORTAL.md) and
[Vercel deployment](VERCEL-DEPLOYMENT.md).

The [NBB Competition Centre](NBB-INTEGRATION.md) adds a server-only public-data
integration beside the fictional repository. The protected coach route
resolves a verified mapping before reading the NBB adapter. Fetching, schema
validation, caching and team-level calculations run independently of portal
session state. The cache is keyed by club, team and season, with a bundled
verified snapshot and local last-known-good copy. Members-only deployments use the bundled
M18-1 snapshot by default and skip cache disk writes. The coach shell renders both
the competition preview and the dedicated centre. The iCalendar handler
checks the same coach/team permission and exports only matches within scope.

## Cinematic engine and Studio integration

The localized homepage renders the hub first and reads the Zustand visitor preferences from `cobranova-visitor` before mounting the introduction. Completing or skipping the introduction saves completion alongside the sound preference. That state applies to both languages and survives reloads. Public return links, the members portal and homepage language switches send a one-time `#hub` intent. The homepage removes the fragment with `replaceState`, so the canonical URL and browser history remain intact. Those links open the hub even when the introduction is unfinished. The Replay Intro control starts a fresh runtime session and preserves saved completion. The cinematic bundle loads on demand, with an accessible skip control during loading.

`src/config/cinematic.ts` defines scene IDs, player variants and tuning defaults. The Zustand runtime in `src/state/cinematic.ts` exposes the active scene, scroll and transition progress, selected player, quality tier, asset status and WebGL status. Each session selects one player. Runtime configuration stays independent of the saved visitor sound preference.

`src/cinematic/scene-registry.tsx` assigns a visual component to each media scene. The active media visual mounts on entry and unmounts on exit. The opening ball uses a separate layer with the lifetime of the introduction. Adjacent previews preload through the same asset manifest. The manifest supports still images, videos with posters and frame sequences, with per-player overrides for future media.

The introduction uses a native document scroll range beneath a sticky stage. ScrollTrigger publishes position in either direction. A single GSAP tween controls each snap, moves to explicit scene selections and cancels when a newer selection or wheel or touch gesture takes over. Cleanup kills the tween and ScrollTrigger instance and removes input listeners. Reduced motion uses a static stage with immediate controls and no scroll animation. Finishing restores focus to the hub, which uses normal document scrolling.

The opening scene lazy-loads React Three Fiber and Three.js. It uses responsive camera distance and density and DPR caps, a standard material with packed relief and roughness channels, a deformed sphere for panel grooves and an approximate floor reflection in the full quality tier. The still is shown on cold start until the first frame with the relief texture has drawn and the optional decal and grain have settled. Reduced motion, static quality, unavailable or lost WebGL, and a failed relief texture retain the still. The runtime exposes renderer and asset status to Studio.

The Canvas uses demand rendering while paused, when the document is hidden, and when other scenes have taken over. Its context, textures, geometry and idle animation clock survive scene changes. Finishing or replaying the introduction releases the old session's resources. Changing between rendering tiers can still recreate the context because the antialiasing mode is set at creation.

Scenes 02–05 use the installed pilot clips where available. The localized home resolves the typed cinematic manifest from checked files in the production inventory. Catch and shot require complete desktop, mobile and poster sets for the same player. Random sessions select only from eligible variants. An explicit unavailable player keeps the labeled storyboards. Score and team clips are shared. Refresh the localized home after installing files during development. Production resolves the inventory during its build.

The active video element stays paused and muted. Its source is chosen by viewport and input capability. The scroll controller maps the active scene's half-step on either side of the snap point to normalized progress. The snap point shows the midpoint of the clip. Video seeks use the actual metadata duration with a last-frame clamp. One seek is in flight at a time, and its completion picks up the latest scroll position. Adjacent scenes preload posters only. The video unloads on exit, while reduced motion and decoder failure use the installed poster. If the poster fails, the original storyboard remains available.

The installed logo retains its native aspect and colors. The ball decal is composited into the existing material in object space so the ball's seams, shading and rotation carry through the print. The installed arena photograph is a single stage-level background for the static and real-time opening ball and the uncovered area around the Scene 02 media. The alpha-enabled renderer clears transparently over it. The blur setting applies to the title transition.

The black leather shader combines the original packed relief with a periodic micrograin tile projected on three object-space axes. The tile supplies fine height and roughness variation without extending the mesh or introducing a spherical texture join. The non-metallic PBR material uses independent blue and orange rims, an overhead key and a small filtered studio light-card cubemap. These inputs change material uniforms and light properties. Scroll keeps using the same mesh, shader, textures and environment. The painted logo shares the leather normals and has adjustable coverage and roughness.

## Continuous opening action

A scene animation sits at a resting point, such as the ball floating in Scene 01. The action between resting points uses the same normalized scene position as native scrolling, snapping and Studio preview. The opening proof moves the retained Three.js mesh along a four-point cubic Bézier path with quintic easing and configurable spin. The idle rotation and float ease into the launch. The ball keeps its physical size during travel. The perspective camera tracks the path and gradually approaches a framing calculated from the displayed poster crop, including its ball center and approximate radius. Reversing or interrupting a snap retraces the same flight.

The adult-male catch preloads one responsive decoder while the opening canvas is active. The shared stage geometry fits a ball-free anticipation plate and the video to the same aperture. Real-time camera fitting uses measured ball geometry at the configured entry frame. One ownership switch removes the 3D ball and plate when a decoded video frame is ready. Seeking reverses through the animated catch and final possession on the same scene coordinate. Reduced motion uses the final poster. Decoder failure retains the anticipation plate before the cut and uses the possession poster afterward. The canvas remains mounted, and other scene pairs keep their existing transitions.

Studio edits the launch, two control points, catch target, spin, camera tracking and aim, handoff and duration. Its debug overlay renders the world-space path and catch marker in the same Three.js camera. Scrubbing, playback, paused inspection and video frame stepping publish through the scroll controller without moving the document. The controller owns a single cancellable tween. Closing Studio, selecting a scene or resuming page input returns control to native scroll. The [version 2 transition schema](CATCH-HANDOFF.md) validates camera, path, title and video settings before applying them and upgrades complete version 1 files.

## Studio

The localized home page prepares a file-checked asset inventory and lazy-loads the Studio overlay only in a development build. Studio uses the same scene controller as the public controls. Starting or replaying a session selects its player once. Changing the player setting takes effect on the next session.

Active developer settings and named presets use separate local storage keys, independent of the visitor language cookie and mute preference. The versioned JSON format requires every known setting, exact types and valid ranges. Imported data stays inactive until the full configuration passes validation. The overlay samples runtime diagnostics approximately three times a second and uses frame intervals measured by the live renderer for FPS.

Material, lighting and transition settings are externally adjustable through validated, versioned JSON. The appearance profile and its named presets use dedicated storage and accept atomic partial imports. The transition file remains a separate complete configuration, with an explicit approved Calibration 01 preset. Reference exports include the live appearance alongside the sampled camera, ball pose and transition settings. See the [appearance schema and ranges](BALL-APPEARANCE.md).

## Audio

The cue manifest maps bounce, impact, net, court ambience and celebration to cinematic scene entries. The localized server layout passes paths for registered local files that exist on disk. A trusted browser interaction permits the audio manager to create or resume its AudioContext. Visitor sound and the Studio master switch both gate playback. Studio volume controls the mix through a gain node.

The ambience can continue across adjacent scenes. One-shot cues play at most once per introduction session. Sources stop on scene exit or mute. Buffer results are cached for the layout lifetime, including failed loads. Cleanup aborts pending requests and releases the audio context. With the current manifest, the manager reports missing assets, creates no context and makes no audio requests.


## Asset production tooling

`docs/asset-inventory.json` defines output paths, media profiles and budgets. The local Python scripts consume it for validation and staged encoding. Studio reads the same inventory on the server in development and adds planned paths to the registered-file view. Availability in this view reflects filesystem presence. Codec, dimension and budget checks stay in the CLI. The runtime resolves installed pilot media through the typed cinematic manifest and the same inventory. Audio uses its existing independent cue manifest.
