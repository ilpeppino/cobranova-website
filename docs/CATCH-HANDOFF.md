# Catch handoff calibration

The adult-male Kling pilot shows the ball entering, making contact and settling into two-handed possession. It is generated motion with visible source branding. The real-time opening ball still uses the approved CobraNova logo and Cinematic Leather 01.

## Measured action

Frame counts are zero-based. The 97 frames run at 24 fps. The last frame starts at 4.000 s and the encoded duration is 4.041667 s. The ball center and diameter estimates use the 1920 × 1080 delivery. Estimates for the early frames include the part of the silhouette above or beyond the source edge.

| Action or candidate | Frame | Time | Approximate center (x, y) and horizontal diameter |
| --- | ---: | ---: | --- |
| Ball-free anticipation plate | 0 | 0.000 s | No ball |
| First discernible ball edge at the upper right | 2 | 0.083 s | Faint sliver; clearly visible by frame 3 |
| Clear approach from the upper right | 12 | 0.500 s | Upper silhouette substantially cropped |
| Earlier candidate | 24 | 1.000 s | (1680, 113), 545 px |
| Recommended candidate, just before contact | 26 | 1.083 s | (1644, 143), 545 px |
| First apparent fingertip contact on the lower/right edge | 27–28 | 1.125–1.167 s | Frame 28 (1622, 165), 545 px |
| Opposite hand closes on the near side | 34–36 | 1.417–1.500 s | Ball moves down and left |
| Catch completed with both hands | 43 | 1.792 s | Ball secured and still settling |
| Final stable possession | 90–96 | 3.750–4.000 s | Frame 96 is the installed possession poster |

Frame 26 retains the visible contact and provides a wide measurable silhouette. The camera fits to the measured source position and radius. The live ball is clipped to the same media aperture only as it approaches the cut. The anticipation plate is a full-frame extraction from the supplied master. Both the plate and the video keep the original generator labels visible.

The [experimental export](catch-handoff.experimental.json) uses the approved Calibration 01 path and duration, applies a −0.070 cut offset for an effective **0.780**, enters at **frame 26 (1.083 s)** and exits at **frame 96 (4.000 s)**. Production retains the original path, duration and base handoff setting. With the new default offset of zero, the production cut is 0.800. Selecting the experimental file explicitly also delays the incoming headline until 0.860.

## Version 2 transition JSON

Import a file with exactly `format`, `version` and `settings`. The format is `"cobranova-catch-transition"` and the numeric version is `2`. The linked export shows every required key. All values are finite JSON numbers with the inclusive ranges below. Unknown or missing keys reject the whole document. Frame indices must be integers. `revealStart` must be less than `revealEnd`. The editor still accepts complete version 1 transition files and supplies default video and title settings while preserving their motion and duration.

| Path in `settings` | Valid range |
| --- | --- |
| `startX`, `startY` | −1 to 1 |
| `startZ` | −1.5 to 1 |
| `bend`, `control2X` | −3 to 3 |
| `lift`, `control2Y` | −2 to 3 |
| `control1Z` | −6 to 1 |
| `control2Z` | −8 to 1 |
| `targetX` | −2.5 to 2.5 |
| `targetY` | −1.5 to 1.5 |
| `targetZ` | −8 to 0.5 |
| `turns` | −2 to 2 |
| `cameraTracking` | 0 to 1 |
| `cameraTargetX`, `cameraTargetY` | −2 to 2 |
| `cameraTargetZ` | −4 to 1 |
| `handoff` | 0.57 to 0.87 |
| `duration` | 0.15 to 5 seconds |
| `titles.outgoingEnd` | 0.02 to 0.50 |
| `titles.incomingStart` | 0.50 to 0.98 |
| `video.entryFrame` | Whole frame 20 to 36 |
| `video.exitFrame` | Whole frame 72 to 96 |
| `video.revealStart` | 0.12 to 0.42 |
| `video.revealEnd` | 0.30 to 0.55 |
| `video.cutOffset` | −0.12 to 0.06, final cut clamped to 0.55–0.93 |
| `video.mediaX`, `video.mediaY` | −1 to 1 within the available framing space |
| `video.mediaScale` | 0.8 to 1 relative to the contain fit |

Video visibility and real-time ball release share one cut. The post-cut interval spends about two thirds of its distance on arrival through two-handed control. It then seeks through the remaining settling motion to the configured exit. The video stays paused and muted. Seeks are quantized to source frames and use a subframe interior timestamp to avoid browser rounding to the previous frame. Only one seek can be outstanding, and the next seek uses the newest requested progress. The decoder pre-seeks the entry frame during flight. The 3D ball stays at the calibrated endpoint if the decoder has yet to supply the requested cut frame.

## Manual review

In development, open **Studio → Ball-to-catch transition → Video Handoff** and import the experimental file. Scrub or use frame stepping around **77.8%, 78%, and 100%**. Use **Clean preview** to inspect the ball and check that only one renderer owns it. Reverse across the cut, then review the transition with keyboard or touch through the normal introduction. The source remains a pilot. The branding on the ball, seam rotation, lighting and small changes in the player's pose can reveal the cut.

## Browser captures

Desktop and mobile Chromium reference sequences are saved in `/tmp/cobranova-0.5A.5/desktop-sequence.png` and `/tmp/cobranova-0.5A.5/mobile-sequence.png`. Each contains clean previews in order: immediately before handoff, at handoff, immediately after handoff and final possession. The individual captures are `desktop-{before,handoff,after,possession}.png` and `mobile-{before,handoff,after,possession}.png` in the same directory. These are inspection artifacts, not production assets.

The cut aligns the approximate center and diameter, and browser tests confirm a single ball owner. Visual review still shows a perceptible change in ball appearance and lighting, the ball seam/logo differs, the source ball has no CobraNova decal, the player's hands move across the cut, and generator branding remains visible. This is a calibrated pilot handoff, not a seamless transition claim. The supplied footage is generated motion rather than verified live-action footage.

## 0.5A.6 shared media aperture

The anticipation plate and video previously used separate rendering trees: a Next Image in `.catch-reference-frame`, and a video element in `.cinematic-art > .cinematic-video`. Their responsive `object-fit`/`object-position` rules differed, and the handoff switched the active renderer and its composition rules at one timeline tick. The same-viewport reproduction of the former frame CSS showed coincident outer boxes, which did not account for the reported visual jump by itself. The separate render paths allowed the source fitting and compositing contexts to diverge.

Both sources now occupy the same persistent `.catch-shared-frame` inside one `.catch-shared-media` container. The image and video layers share the same 16:9 aperture, cover fit, centered 30% object position, alignment and scale. The ownership change only swaps their opacity; it does not remount the container or alter its geometry. The live basketball target and clipping aperture are measured against this same frame.

Chromium measured geometry at media scale 0.90 with X alignment 0.24 and Y alignment −0.18. At desktop, the shared frame was x=154.750, y=102.391, width=1030.391, height=579.594 CSS px. At mobile, it was x=25.531, y=255.547, width=370.797, height=208.562 CSS px. In both viewports the image-to-video rectangle delta was **0 px** on all four edges before the cut, at the cut and after it. The measured scale also matched 0.80, 0.90 and 1.00 within browser subpixel rounding. Geometry remained constant at effective handoffs 0.630 and 0.780. Prior CSS geometry reproduction at scale 0.90 yielded the same outer boxes, so the verified before/after improvement is a shared renderer and identical source fitting rather than a claimed reduction in measured box dimensions.

Clean Chromium captures at 0.629/0.630/0.631 and 0.779/0.780/0.781 are in `/tmp/cobranova-0.5A.6/`, with desktop/mobile viewport and point in each filename. The matching `desktop-geometry.json` and `mobile-geometry.json` record rectangle, fit, object position, transform and transform origin for each source at the tested scales. Studio diagnostics and reference JSON exports include actual computed rectangles, requested/effective scale and effective cut. The development-only **Show media aperture outline** checkbox helps inspect the shared frame.

## 0.5A.7 final catch refinement

The initial Final Pilot 03 timing experiment replaced the accepted quintic travel easing with cubic smoothstep and delayed camera target fitting until only the last 0.120 timeline progress. This made the ball appear to shrink, rise and enlarge abruptly near the handoff. That timing was rejected.

The corrective version restores the 0.5A.6 spatial behavior: both ball position and camera fitting use the same normalized quintic-eased travel value, with camera fitting progressing from travel 0.35 to 1.0. This preserves the previously approved apparent size and screen-space target. The remaining brief settle/rotation interval is accepted rather than retiming the camera and ball independently. The ball still reaches the configured Bezier endpoint at the effective cut. If scrolling pauses, the pose stays fixed; if the decoder is seeking, the ball waits at that endpoint until video ownership is ready.

The new [Cinematic Catch — Final Pilot 04 configuration](catch-handoff.final-pilot-04.json) retains Calibration 01's path and spatial controls, uses an effective handoff of **0.780** (`handoff` 0.850 plus `cutOffset` −0.070), entry frame 26, exit frame 96, three-second duration, incoming title at 0.860 and centered 1.0 media scale. Final Pilot 03 remains available to compare its 0.650 handoff; Calibration 01 and production defaults are unchanged.

The [Final Pilot 03 JSON](catch-handoff.final-pilot-03.json) is retained. The source branding and anticipation plate are unchanged.

Clean comparison captures at progress 0.650, 0.770, 0.779 and 0.780 can be generated for desktop and mobile with `COBRANOVA_FINAL_CATCH_REVIEW=1`. The regression verifies the accepted screen-space alignment and apparent-size stability through the approach, deterministic reversal, single-ball ownership and shared-media handoff.
