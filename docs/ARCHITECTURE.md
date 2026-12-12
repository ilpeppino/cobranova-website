# Architecture

## Routes and content

The root and localized pages have separate App Router layouts. The localized layout sets the HTML language server-side. The root proxy reads the language preference cookie and redirects only the root URL. Explicit localized URLs take precedence and open directly, including on first visit.

`src/i18n/routes.ts` maps stable section keys to localized paths. The shared information template and language switch use those keys to resolve equivalent pages. `src/i18n/messages.ts` holds interface translations and uses next-intl with an explicit locale. `src/content/sections.ts` contains the typed fictional content. Known locales and sections are generated at build time.

## Presentation and state

The server-rendered shell composes the hub and information pages. CSS tokens define color, type, spacing and motion. The decorative court responds to hover and keyboard focus. Touch visitors use the section links directly. Reduced motion keeps the court fixed.

Language selection writes a first-party cookie for subsequent root requests. The sound toggle updates a separate Zustand visitor store backed by local storage. Rehydration starts after mount. The audio manager observes the saved mute setting independently of Studio settings.

## Cinematic engine and Studio integration

The first language choice and the home links on information pages send a one-time `#intro` intent to the localized home route. The home client consumes the fragment and restores the canonical URL. A returning visit through the root or a direct localized home URL opens the hub. On replay or first entry, the cinematic bundle is loaded on demand, with an accessible skip control also available during loading.

`src/config/cinematic.ts` defines scene IDs, player variants and tuning defaults. The Zustand runtime in `src/state/cinematic.ts` exposes the active scene, scroll and transition progress, selected player, quality tier, asset status and WebGL status. Each session selects one player. Runtime configuration stays independent of the saved visitor sound preference.

`src/cinematic/scene-registry.tsx` assigns a visual component to every scene. The active visual mounts on entry and unmounts on exit. Adjacent previews preload through the same asset manifest. The manifest supports still images, videos with posters and frame sequences, with per-player overrides for future media.

The introduction uses a native document scroll range beneath a sticky stage. ScrollTrigger publishes position in either direction. A single GSAP tween controls each snap, moves to explicit scene selections and cancels when a newer selection or wheel or touch gesture takes over. Cleanup kills the tween and ScrollTrigger instance and removes input listeners. Reduced motion uses a static stage with immediate controls and no scroll animation. Finishing restores focus to the hub, which uses normal document scrolling.

The opening scene lazy-loads React Three Fiber and Three.js. It uses responsive camera distance and density and DPR caps, a standard material with packed relief and roughness channels, a deformed sphere for panel grooves and an approximate floor reflection in the full quality tier. The ball falls back to a still if context creation, context lifetime or texture loading fails. Rendering pauses through the pause control and while the document is hidden. Unmounting releases the Canvas renderer, material resources, texture and shared geometry. The runtime exposes renderer and asset status to Studio.

Scene art is original storyboard imagery for 02–05. The blur setting applies to the title transition.

## Studio

The localized home page prepares a file-checked asset inventory and lazy-loads the Studio overlay only in a development build. Studio uses the same scene controller as the public controls. Starting or replaying a session selects its player once. Changing the player setting takes effect on the next session.

Active developer settings and named presets use separate local storage keys, independent of the visitor language cookie and mute preference. The versioned JSON format requires every known setting, exact types and valid ranges. Imported data stays inactive until the full configuration passes validation. The overlay samples runtime diagnostics approximately three times a second and uses frame intervals measured by the live renderer for FPS.

## Audio

The cue manifest maps bounce, impact, net, court ambience and celebration to cinematic scene entries. The localized server layout passes paths for registered local files that exist on disk. A trusted browser interaction permits the audio manager to create or resume its AudioContext. Visitor sound and the Studio master switch both gate playback. Studio volume controls the mix through a gain node.

The ambience can continue across adjacent scenes. One-shot cues play at most once per introduction session. Sources stop on scene exit or mute. Buffer results are cached for the layout lifetime, including failed loads. Cleanup aborts pending requests and releases the audio context. With the current manifest, the manager reports missing assets, creates no context and makes no audio requests.


## Asset production tooling

`docs/asset-inventory.json` defines output paths, media profiles and budgets. The local Python scripts consume it for validation and staged encoding. Studio reads the same inventory on the server in development and adds planned paths to the registered-file view. Availability in this view reflects filesystem presence. Codec, dimension and budget checks stay in the CLI. Runtime renderers and audio still consult their existing manifests.
