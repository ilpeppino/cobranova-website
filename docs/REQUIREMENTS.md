# Requirements

[AGENTS.md](../AGENTS.md) defines the permanent project requirements. The [implementation plan](IMPLEMENTATION-PLAN.md) defines milestone scope.

## Milestone 0.1

- Provide a dark responsive shell with shared design tokens, a temporary text wordmark and a full-screen navigation hub.
- Offer Dutch and English at the root on first visit. Remember the selection and preserve the current section when switching languages.
- Keep the localized hubs and all fourteen information URLs directly accessible.
- Identify fictional demonstration material on teams, the club, news, history and facilities. The Coaches & Board directory and Sponsors page display verified club listings within the website prototype.
- Persist the sound preference for future playback. Support keyboard navigation, visible focus, a content skip link and reduced motion.
- Keep visitor preferences separate from cinematic defaults and future Studio runtime state.

## Milestone 0.2

- Run five localized scenes and hand off to the existing hub. Support native bidirectional scrolling, smooth snapping, numbered controls, keyboard entry and touch.
- Play the introduction on an initial homepage visit until it is completed or skipped. Open the hub for internal return links and subsequent visits after completion. Preserve completion across languages and offer explicit replay.
- Render a grooved, textured basketball in real time, with a static fallback and a reduced-motion mode.
- Register original storyboard previews for the four remaining scenes and maintain the chosen player across the session.
- Expose the cinematic runtime for future Studio controls. Approved production media are planned for later milestones.

## Milestone 0.3

- Provide a localized, collapsible development-only Studio overlay with live renderer and timeline controls, measured diagnostics, and an asset inventory.
- Persist developer settings separately from visitor preferences. Support built-in and custom presets and versioned, validated JSON import and export.
- Wire a gesture-gated audio manager to scene events, visitor mute and the developer mix. Missing audio stays silent and generates no requests for absent assets.
- Label unsupported effects in Studio. Final footage and audio production are milestone 0.4 scope.
