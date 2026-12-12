# Assets

| Asset | Location | Provenance and usage |
| --- | --- | --- |
| Temporary CobraNova wordmark | Site header and language chooser | Plain text styled in CSS with system fonts |
| Decorative court study | `src/app/globals.css` | Original CSS geometry drawn for this prototype |
| Interface icons | `lucide-react` | Bundled local dependency. See the installed package license for upstream terms. |
| Basketball surface and fallback | `public/textures/ball-relief.webp`, `public/images/court/ball-study.webp` | Original procedural relief and roughness plus an offline shaded ball study |
| Four storyboard stills | `public/images/court/*-study.webp` | Original diagram-style studies drawn for this prototype |
| Typography | Local system font stack | Fonts provided by the visitor's operating system |

The runtime manifest is in `src/cinematic/assets.ts`. Regenerate the original raster studies with `python3 graphics/source/generate-studies.py` in a Python environment with Pillow. The generated WebP files are local assets. Pillow is only needed for regeneration. Studio checks registered files on disk and lists missing final media and player variants alongside the available studies. The five cues in `src/audio/manifest.ts` currently have no audio files. Register approved assets with provenance and license details when they are delivered.

The [asset production guide](ASSET-PRODUCTION-GUIDE.md) and [machine-readable inventory](asset-inventory.json) define the approved delivery targets for future production. Studio lists planned paths alongside registered files.
