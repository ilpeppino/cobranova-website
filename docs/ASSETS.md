# Assets

| Asset | Location | Provenance and usage |
| --- | --- | --- |
| CobraNova club mark and ball decal | `public/images/brand/cobranova-logo.svg`, `public/textures/ball-brand-decal.png` | Supplied pilot branding. The text wordmark remains a fallback if the SVG is absent. |
| Decorative court study | `src/app/globals.css` | Original CSS geometry drawn for this prototype |
| Interface icons | `lucide-react` | Bundled local dependency. See the installed package license for upstream terms. |
| Basketball surface and fallback | `public/textures/ball-relief.webp`, `public/images/court/ball-study.webp` | Original procedural relief and roughness plus an offline shaded ball study |
| Basketball master reference | `graphics/source/masters/pilot-v0.4B/CN-BALL-001.png` | Supplied pilot image used as an appearance reference |
| Basketball micrograin | `public/textures/ball-leather-grain.webp` | Original periodic procedural height, roughness and pore tone. Regenerate with `python3 graphics/source/generate-leather-grain.py` and the installed `cwebp`. |
| Adult-male catch pilot | `public/videos/02-catch-adult-male-{desktop,mobile}.mp4`, `public/images/court/02-catch-adult-male-{anticipation,poster}.webp` | Supplied watermarked Kling motion pilot. The master and provenance are under `graphics/source/masters/pilot-v0.5A5/`. Frame 0 is the ball-free anticipation plate. Frame 96 is the possession poster. |
| Four storyboard stills | `public/images/court/*-study.webp` | Original diagram-style studies drawn for this prototype |
| Typography | Local system font stack | Fonts provided by the visitor's operating system |

The runtime manifest is in `src/cinematic/assets.ts`. Regenerate the original raster studies with `python3 graphics/source/generate-studies.py` in a Python environment with Pillow. The generated WebP files are local assets. Pillow is only needed for regeneration. Studio checks registered files on disk and lists missing final media and player variants alongside the available studies. The five cues in `src/audio/manifest.ts` currently have no audio files. Register approved assets with provenance and license details when they are delivered.

The [asset production guide](ASSET-PRODUCTION-GUIDE.md) and [machine-readable inventory](asset-inventory.json) define the approved delivery targets for future production. Studio lists planned paths alongside registered files.

The pilot uses the 19 supplied branding, reference, portrait, video and poster files shown as present by local validation. Portraits appear in Studio. The arena reference is a photograph used behind both the real-time ball and the static fallback. File presence and technical conformance are checked locally. Record the supplied media’s provenance and usage rights in the production handoff.
