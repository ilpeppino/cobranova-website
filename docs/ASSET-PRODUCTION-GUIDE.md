# CobraNova asset production guide

Milestone 0.4A defined delivery targets and checks. The 0.5A pilot uses the installed CobraNova logo, ball decal, four portraits in Studio, adult-male catch and shot, and shared score and team clips. Storyboards remain the fallback for unavailable player footage.

[Exact machine-readable inventory](asset-inventory.json). Each row has an ID, a path relative to `public`, a delivery profile and the relevant scene, player, page or audio cue. The six original fallback and renderer files are marked `existing`. The validator and Studio determine current file presence on disk. Optional frame sequences have an explicit filename template and frame count.

## File delivery

Keep full-quality masters and Blender projects in local storage. Use `graphics/source/masters/` for local working media, `graphics/blender/` for Blender work, and `graphics/review/` for generated review outputs. Deliver only approved encodes to matching paths under `public/`. Keep master assets, takes, image sequences and review copies off Git. The required delivery set has a combined budget of 56 MiB. The optional sequences add up to 45 MiB if all ten are produced. Where large Blender projects live alongside the repo, keep their source on separate local storage and record where they are archived.

Log the creator or source, usage rights, approval status and any youth image consent restrictions with each handoff. Use staged basketball scenarios and verified club branding. Keep copy and text out of photography and video so both Dutch and English can use the same media. Keep the approved logo artwork and its proportions intact, including when preparing the transparent ball decal.

## Existing files

| Path | Dimensions and aspect |
| --- | --- |
| `public/textures/ball-relief.webp` | 1024 × 512, 2:1 |
| `public/textures/ball-leather-grain.webp` | Linear lossless WebP, 256 × 256, 1:1, ≤ 96 KiB |
| `public/images/court/ball-study.webp` | 520 × 520, 1:1 |
| `public/images/court/player-study.webp` | 880 × 680, 22:17 |
| `public/images/court/shot-study.webp` | 880 × 680, 22:17 |
| `public/images/court/score-study.webp` | 880 × 680, 22:17 |
| `public/images/court/team-study.webp` | 880 × 680, 22:17 |

The ball relief map packs relief and roughness in different channels. Retain the current file and channel assignments. The separate periodic grain tile uses red for height, green for roughness and blue for fine pore tone. Regenerate it with `python3 graphics/source/generate-leather-grain.py` using the installed `cwebp`. It is procedural and the original master PNG remains the visual reference. The existing studies are the fallback chain for the opening and scenes 02–05.

The 0.5A.5 adult-male catch has a separate ball-free `02-catch-adult-male-anticipation.webp` extracted from master frame 0, delivered as 1280 × 720 WebP under `public/images/court/`. The existing poster path now represents final possession. The two MP4s retain all 97 frames at 24 fps, silent H.264 High Profile with closed 12-frame GOPs and BT.709. The desktop rendition is upscaled from the master. Preserve the source watermark. See the [catch frame measurements and calibration](CATCH-HANDOFF.md).

## Scene 01, branding and court

| Path | Delivery |
| --- | --- |
| `public/images/brand/cobranova-logo.svg` | Approved standalone SVG, native viewBox and aspect |
| `public/models/basketball.glb` | glTF 2.0 binary, ≤ 1 MiB |
| `public/textures/ball-brand-decal.png` | RGBA PNG, 1024 × 1024, 1:1, ≤ 512 KiB |
| `public/models/court.glb` | glTF 2.0 binary, ≤ 4 MiB, include hoop and backboard |
| `public/textures/court-floor-basecolor.webp` | WebP in sRGB, 1024 × 1024, 1:1, ≤ 384 KiB |
| `public/textures/court-floor-roughness.webp` | Lossless WebP, linear roughness data, 1024 × 1024, 1:1, ≤ 384 KiB |
| `public/textures/court-floor-normal.png` | PNG, tangent-space normal map, 1024 × 1024, 1:1, ≤ 1 MiB |
| `public/images/court/court-lighting-reference.webp` | WebP, 1600 × 900, 16:9, ≤ 240 KiB |

Use meters and +Y up, with sensible origins and applied transforms. Keep each GLB self-contained. Deliver the standalone maps for material iteration and preserve their color or data interpretation. Frame the court lighting reference with the overhead key, visible floor and unobstructed view of the hoop. Scene 01 is rendered in real time, so it has no required video.

## Scenes 02–05

| Scene | Exact delivery stems |
| --- | --- |
| 02 Catch | `02-catch-youth-male`, `02-catch-youth-female`, `02-catch-adult-male`, `02-catch-adult-female` |
| 03 Shot | `03-shot-youth-male`, `03-shot-youth-female`, `03-shot-adult-male`, `03-shot-adult-female` |
| 04 Score | `04-score` |
| 05 Team | `05-team` |

For each stem, deliver these three files:

- `public/videos/<stem>-desktop.mp4` at 1920 × 1080 (16:9), ≤ 3 MiB.
- `public/videos/<stem>-mobile.mp4` at 960 × 540 (16:9), ≤ 1120 KiB. Preserve the desktop composition and keep the player, ball and hoop legible at mobile scale.
- `public/images/court/<stem>-poster.webp` at 1280 × 720 (16:9), ≤ 160 KiB. Choose a representative still that carries the action and has room for overlay copy.

Deliver **3–6 seconds at a constant 24 fps**, H.264 High Profile in MP4, 8-bit `yuv420p`, square pixels, SDR Rec.709, progressive scan and no audio stream. Encode for fast start and a closed GOP with a keyframe every 12 frames to support seeking. Use CRF 23 as a starting point, check detail in ball seams and hands, and inspect transitions by scrubbing forward and backward. Grade and convert HDR or log masters to SDR Rec.709 before running the optimization script. Keep the same timing and wardrobe, dominant hand, ball, floor, basket and light direction between each player's catch and shot.

The four portrait paths are `public/images/players/youth-male-portrait.webp`, `youth-female-portrait.webp`, `adult-male-portrait.webp` and `adult-female-portrait.webp` in the same directory. Deliver 800 × 1000 (4:5) WebP, ≤ 160 KiB each.

When a scene needs frame-accurate seeking after profiling, its optional sequence is `public/sequences/<stem>/frame-0001.webp` through `frame-0096.webp`, 960 × 540 (16:9), 24 fps, ≤ 48 KiB per frame. Deliver an edited four-second sequence with continuous numbering and matching timing for its video counterpart. Avoid generating these by default. A single sequence can be up to 4.5 MiB before decode overhead.

### Share across player variants

The ball, club mark, court, hoop, textures, lighting reference, scene 04 net close-up and scene 05 team celebration are shared. Frame the net close-up to exclude the shooter. The team shot should read as a club-wide celebration independent of the featured player. Use the same audio cues, navigation and informational imagery for both languages and all variants. Use distinct catch and shot clips and posters for each player. Where possible, reuse a shoot master for a player's portrait and related stills.

## Scene 06 and information pages

Expand the stems **`teams`, `club`, `coaches`, `news`, `sponsors`, `history`, `contact`** for the three paths below. The English and Dutch route titles use the same stable stem.

| Delivery path | Dimensions and budget |
| --- | --- |
| `public/images/navigation/<stem>-desktop.webp` | 1600 × 900, 16:9, ≤ 240 KiB |
| `public/images/navigation/<stem>-mobile.webp` | 720 × 960, 3:4, ≤ 140 KiB |
| `public/images/content/<stem>-hero.webp` | 1200 × 800, 3:2, ≤ 180 KiB |

Produce a deliberate portrait crop for mobile navigation. Allow negative space around primary faces and the ball where hub labels may overlap. Use, respectively, team practice, community, coaching, a club activity, partnership context, archival-style basketball detail and the facility. For history and sponsors, imagery should convey the theme without implying verified milestones or commercial relationships. A shared licensed master can supply crops where the content is appropriate to both pages.

## Five audio cues

Deliver AAC-LC in M4A at 48 kHz. Keep clean lossless WAV or FLAC masters offline. Use 96 kb/s mono for short cues and 112 kb/s stereo for ambience and celebration. Keep natural transients, remove lead-in silence on one-shots, check for clipping, and check the ambience loop boundary by listening on repeat.

| Exact path | Duration | Channels | Maximum size | Scene |
| --- | --- | --- | --- | --- |
| `public/audio/basketball-bounce.m4a` | 0.1–2 s | Mono | 48 KiB | Ball |
| `public/audio/basketball-impact.m4a` | 0.1–2 s | Mono | 48 KiB | Catch |
| `public/audio/net-movement.m4a` | 0.1–2 s | Mono | 48 KiB | Score |
| `public/audio/court-ambience.m4a` | 12–24 s | Stereo | 384 KiB | Scenes 01–05, loop |
| `public/audio/team-celebration.m4a` | 2–6 s | Stereo | 112 KiB | Team |

## Optimize and validate locally

Python 3.9 or newer and FFmpeg with `ffprobe`, `libx264` and AAC support cover the validation and video/audio encoding. The WebP workflow uses FFmpeg for resizing and `cwebp` for encoding, which works with the installed FFmpeg build. Image masters may be PNG, JPEG, TIFF, WebP or BMP. The optimizer accepts local MP4, MOV, MXF, MKV or WebM video and WAV, AIFF, FLAC, M4A or MP3 audio. Trim scene and audio masters to the required duration before encoding. The optimizer does a centered crop for stills and video. Supply an approved crop as the source when that framing would cut off the subject. Author vector marks, models, transparent decals and data textures in their original tools.

```sh
# Inspect what is already present. Planned missing files are reported.
scripts/validate-assets.py

# Inspect the encode without creating folders or writing files.
scripts/optimize-media.py 02-catch-youth-male-mobile graphics/source/masters/catch-youth-male.mov --dry-run

# Stage a reviewed encode, then validate that delivery by ID.
scripts/optimize-media.py 02-catch-youth-male-mobile graphics/source/masters/catch-youth-male.mov
scripts/validate-assets.py --root graphics/review --asset 02-catch-youth-male-mobile --strict

# At handoff, check that the required set is complete.
scripts/validate-assets.py --strict
```

By default, the optimizer writes to `graphics/review/`. It validates each encode before making the file available at its final review path. It leaves the master and any existing review file intact. Use a fresh `--output-root` for an alternate encode. Lower WebP quality with `--quality` or raise video CRF with the same option if the asset exceeds budget. For a sequence input frame, use its asset ID and `--frame` with the corresponding local still.

The validator reports missing files, format and dimension mismatches, and excessive file size. Missing planned files are informational by default. Missing active assets and invalid files produce a nonzero exit status. Strict mode also fails on missing required deliveries and incomplete optional sequences. Refresh the localized home page to update Studio after copying files. Studio reports file presence, so run validation before promotion. Check the framing, timing, seamless loops and licensed provenance manually. During later integration, prefer one mobile rendition per scene at a time and preload only adjacent posters. Keep the source, review and delivery copies only as long as needed for approval.
