# Basketball appearance calibration

The development-only **Basketball appearance** section of CobraNova Studio applies to the real-time ball across Scenes 01 and 02. Use **Original** to compare the previous render and **Cinematic Leather 01** for the master-inspired default. The separate **Cinematic Catch — Calibration 01** button in the transition editor applies the approved trajectory and duration on request.

## JSON import

Use the [canonical Cinematic Leather 01 JSON](ball-appearance.example.json) as a starting point. Import a file or paste a partial document in Studio.

```json
{
  "format": "cobranova-ball-appearance",
  "version": 1,
  "settings": {
    "roughness": 0.67,
    "blueColor": "#58bdf2"
  }
}
```

The document has exactly three top-level keys, with numeric version `1`. Supply at least one setting and up to 32 KiB of UTF-8 JSON. Omitted settings retain their active values. Numeric values must be finite JSON numbers within the inclusive ranges below. Color values must be six-digit sRGB hex strings with a leading `#`. Unknown fields and invalid values reject the whole import. Studio displays the rejected field or document error and leaves the previous appearance intact.

| Setting | Range or type | Cinematic Leather 01 | Original |
| --- | --- | --- | --- |
| `leatherColor` | Hex color | `#292a2c` | `#353535` |
| `textureIntensity` | 0–1 | 0.62 | 0 |
| `bumpStrength` | 0–0.09 | 0.038 | 0.024 |
| `roughness` | 0.3–1 | 0.67 | 0.93 |
| `roughnessVariation` | 0–1 | 0.72 | 1 |
| `seamDefinition` | 0–1.5 | 1.13 | 1 |
| `reflectionIntensity` | 0–2 | 0.64 | 1 |
| `keyIntensity` | 0–120 | 82 | 46 |
| `keyX`, `keyY`, `keyZ` | −8–8 each | −0.75, 4.2, 1.8 | −2.2, 4, 2.8 |
| `blueIntensity` | 0–120 | 41 | 23 |
| `blueColor` | Hex color | `#58bdf2` | `#c6d6ef` |
| `blueX`, `blueY`, `blueZ` | −8–8 each | −3.2, 1.35, −1.35 | 2.8, 1.5, −2 |
| `orangeIntensity` | 0–120 | 22 | 0 |
| `orangeColor` | Hex color | `#ff914d` | `#ff914d` |
| `orangeX`, `orangeY`, `orangeZ` | −8–8 each | 3.2, 0.7, −1.6 | 3.2, 0.7, −1.6 |
| `ambientIntensity` | 0–2 | 0.43 | 0.65 |
| `environmentIntensity` | 0–2 | 0.32 | 0 |
| `logoScale` | 0.5–1.35 | 1 | 1 |
| `logoOpacity` | 0–1 | 1 | 1 |
| `logoIntegration` | 0–1 | 0.45 | 0 |

Light positions use scene units. The existing Studio lighting slider remains the master level for the direct lights and hemispheric fill. Environment lighting controls the overall light-card map, and reflection intensity scales its specular contribution. Seam definition adjusts shading over the original recessed geometry. Logo integration adjusts the existing projected ink's roughness and how strongly the grain reads through it.

**Export appearance JSON** and **Copy appearance JSON** both include all settings. Named presets and the active appearance persist locally in Studio under separate keys from transition and visitor configuration. **Undo appearance import** restores the appearance immediately before the most recent successful file or paste import in the current page session. **Restore appearance defaults** loads Cinematic Leather 01. Appearance actions leave the transition values intact.

## Visual review

1. In Studio, scrub to **0%** in **Ball-to-catch transition**. Compare **Original** and **Cinematic Leather 01** in **Basketball appearance**. Use **Clean preview** for a clear view and press Escape to return.
2. Scrub to **50%**, then preview forward and reverse. Check the texture, logo, and rims through the rotation. Load **Cinematic Catch — Calibration 01** explicitly if you want to inspect the approved path.
3. Paste the partial example, inspect the material change, and undo it. Use the transition export to confirm the path and duration you selected.

The grain is procedural and the reflection comes from synthetic light cards. The arena remains a photograph. The lighting and surface treatment are guided by the supplied master while the existing mesh keeps its own seam layout and opening orientation.
