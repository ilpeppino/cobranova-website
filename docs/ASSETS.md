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
| Giuseppe Tempone’s portrait | `public/images/coaches/giuseppe-tempone.webp` | [Original CobraNova upload](https://cobranova.nl/wp-content/uploads/2024/11/Giuseppe-zw-1.jpg). Giuseppe approved prototype use. Local WebP is 696 × 668 and 34 KB. The original is retained locally under `graphics/source/masters/coaches/`. |
| Typography | Local system font stack | Fonts provided by the visitor's operating system |

The runtime manifest is in `src/cinematic/assets.ts`. Regenerate the original raster studies with `python3 graphics/source/generate-studies.py` in a Python environment with Pillow. The generated WebP files are local assets. Pillow is only needed for regeneration. Studio checks registered files on disk and lists missing final media and player variants alongside the available studies. The five cues in `src/audio/manifest.ts` currently have no audio files. Register approved assets with provenance and license details when they are delivered.

The [asset production guide](ASSET-PRODUCTION-GUIDE.md) and [machine-readable inventory](asset-inventory.json) define the approved delivery targets for future production. Studio lists planned paths alongside registered files.

The pilot uses the 19 supplied branding, reference, portrait, video and poster files shown as present by local validation. Portraits appear in Studio. The arena reference is a photograph used behind both the real-time ball and the static fallback. File presence and technical conformance are checked locally. Record the supplied media’s provenance and usage rights in the production handoff.

## Coaches & Board directory

The [source snapshot](../src/content/coaches/directory.json) is also the
machine-readable directory portrait inventory. It records card photo URLs,
the approved original and derivative, permission status and source coverage.
Refresh from the repository root with Python 3, FFmpeg and `cwebp`.

```sh
python3 scripts/import-coaches.py
```

Use `--output /tmp/cobranova-directory-review.json` to review a fresh import
before replacing the checked-in snapshot. The importer keeps
[manual overrides](../src/content/coaches/overrides.json) separate and records
missing fields and unavailable secondary sources. It uses the official
unfiltered numbered pages for directory coverage and checks their results
against the site's AJAX pages, a search by name, a role filter, a team filter
and the coach profile sitemap.

The 14 December 2026 extraction found 42 unique profiles from five pages
and five corresponding “Load more” responses. All 42 detail pages were
reachable and contained no biographies. Seven cards had no team assignment.
Every record published a club-domain address. Giuseppe’s original X12-1
inbox is kept in the source snapshot and excluded from his current V14-1
profile. The source also showed a second V14-1 coach, Brian Winter.

The 0.8B prototype displays 24 verified portraits, including Giuseppe
Tempone’s authorized portrait and 23 additional local WebPs sourced from the
official directory. The remaining 18 records use branded initials because the
official directory supplies placeholder artwork. Source URLs and permission
status are in the directory snapshot. Public redistribution rights for the
additional portraits remain unconfirmed.

## Competition Centre

Locally optimized opponent crests are under `public/images/competition/`.
The [NBB logo manifest](../src/competition/data/logos.json) records the source
URL for each WebP. CobraNova’s crest reuses the supplied branding. Confirm club
logo usage rights before public distribution.

The public Match Centre uses 61 locally optimized opponent crests. The
[public crest manifest](../src/competition/data/club-logos.json) records their sources.

## Sponsor logos

The 14 official source logos are delivered as local lossless WebP files under
`public/images/sponsors/`. The [sponsor dataset](../src/data/sponsors.json)
records their source URLs, local paths and dimensions. Sassy Creations uses
a neutral light backing to preserve contrast. See the [sponsor inventory
and usage notes](SPONSORS.md) for all 14 marks.
