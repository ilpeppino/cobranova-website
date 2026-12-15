# Sponsors and partnerships

The public prototype uses the sponsor list published on the
[official CobraNova homepage](https://cobranova.nl/). The
[official Sponsors en Partners page](https://cobranova.nl/sponsors-en-partners/)
supplies the current category labels, company destinations and the dedicated
`sponsors@cobranova.nl` mailbox.

## Extraction and coverage

On 15 December 2026 the homepage HTML and rendered Chromium DOM agreed on
**28 slides and 14 unique sponsors**, with the same 14 logos repeated in the
same order on desktop and mobile. The homepage uses `#sponsorCarousel` with
Bootstrap’s `data-bs-ride="carousel"` and a CSS `scroll` animation at 30 seconds.
The track is rendered in the WordPress response. The inspected homepage
slides had populated `src` and alt values. The titles, lazy source and srcset
fields were empty. Every rendered logo selected the same `currentSrc` as its
`src`. All 28 anchors pointed to the club’s `/sponsoren` alias, which returned
HTTP 404 during the direct check.

The current partner listing matched all 14 logos. Its cards supplied the
published headings and linked destinations, and its logo images use native
lazy loading. The Special Balls and DynaFlow raster cards provided srcsets
with larger source renditions. The dataset preserves the homepage logo
attributes and order separately from the verified listing metadata. Name
normalizations for Special Balls and McDonald’s Voorburg follow the brands’
linked pages. The original club spellings remain in the recorded alt text.

## Verified sponsor list

The order below is the original carousel order. “Sponsor or partner” reflects
the club’s combined category.

| Order | Name | Published category | Official asset URL | Local WebP |
| ---: | --- | --- | --- | --- |
| 1 | Special Balls | Sponsor or partner | [PNG](https://cobranova.nl/wp-content/uploads/2025/06/SB-Trademark_ShowcaseBasketball_Final-white-kl-2-scaled.png) | `/images/sponsors/special-balls.webp` |
| 2 | ASC Lamet BV | Sponsor or partner | [SVG](https://cobranova.nl/wp-content/uploads/2025/01/LametBV.svg) | `/images/sponsors/asc-lamet-bv.webp` |
| 3 | DynaFlow Research Group | Sponsor or partner | [PNG](https://cobranova.nl/wp-content/uploads/2024/12/DRG-Anniversary-Logo-3.png) | `/images/sponsors/dynaflow-research-group.webp` |
| 4 | McDonald’s Voorburg | Sponsor or partner | [SVG](https://cobranova.nl/wp-content/uploads/2024/12/MacDonalds.svg) | `/images/sponsors/mcdonalds-voorburg.webp` |
| 5 | Happy Critters | Sponsor or partner | [SVG](https://cobranova.nl/wp-content/uploads/2024/12/Happy-Critters.svg) | `/images/sponsors/happy-critters.webp` |
| 6 | Sassy Creations | Sponsor or partner | [SVG](https://cobranova.nl/wp-content/uploads/2024/12/Logo-Sassy-Creations-kleur-kopie.svg) | `/images/sponsors/sassy-creations.webp` |
| 7 | Zwinq | Main sponsor | [SVG](https://cobranova.nl/wp-content/uploads/2024/12/zwinq.svg) | `/images/sponsors/zwinq.webp` |
| 8 | monoquo | Sponsor or partner | [SVG](https://cobranova.nl/wp-content/uploads/2024/11/monoquo-1.svg) | `/images/sponsors/monoquo.webp` |
| 9 | TS\|FacilityManagement | Sponsor or partner | [SVG](https://cobranova.nl/wp-content/uploads/2024/11/tfmanagement_1.svg) | `/images/sponsors/ts-facilitymanagement.webp` |
| 10 | Palmette | Sponsor or partner | [SVG](https://cobranova.nl/wp-content/uploads/2024/11/palmette_white.svg) | `/images/sponsors/palmette.webp` |
| 11 | K&S Personeelsdiensten | Sponsor or partner | [SVG](https://cobranova.nl/wp-content/uploads/2024/11/Asset-1.svg) | `/images/sponsors/k-s-personeelsdiensten.webp` |
| 12 | IJM | Main sponsor | [SVG](https://cobranova.nl/wp-content/uploads/2024/11/ijm.svg) | `/images/sponsors/ijm.webp` |
| 13 | Helpside Audit & Risk | Main sponsor | [SVG](https://cobranova.nl/wp-content/uploads/2024/11/hs-ar.svg) | `/images/sponsors/helpside-audit-risk.webp` |
| 14 | GirlPower radio | Main sponsor | [SVG](https://cobranova.nl/wp-content/uploads/2024/11/girlpower-radio.svg) | `/images/sponsors/girlpower-radio.webp` |

Helpside Audit & Risk appears on the current homepage and under
**Hoofdsponsors** on the current listing. The same heading also covers Zwinq,
IJM and GirlPower radio.

Ten external links were verified against the destinations published by the
club. Four sponsors are presented without an external action.

- Helpside Audit & Risk has no outbound link on its official card.
- TS|FacilityManagement’s card points to the club homepage fragment.
- ASC Lamet BV publishes an HTTP URL. The HTTPS check returned a certificate
  hostname mismatch.
- monoquo’s published link redirects to artisan-noir.com. Their relationship
  remains unverified.

Both original and verified outbound addresses are recorded in the
[local dataset](../src/data/sponsors.json). The partner page publishes the
sponsorship contact, so the public call to action uses that address.

## Assets and usage

All 14 source logos were downloaded for the local board prototype. Twelve
source SVGs and two source PNGs were converted to lossless WebP, capped at
580 pixels on the longest edge. The raster outputs keep the source artwork’s
colors, proportions and transparency. The UI presents the full artwork with
object containment. Sassy Creations receives a neutral light backing so its
dark lettering stays legible. Runtime sponsor images are served locally.
Sponsor marks remain the property of their respective rights holders.
Confirm reuse approval and any brand guidelines with the club or rights holders
before public distribution.

## Refresh workflow

Use the installed Node, Playwright Chromium and Next.js Sharp dependency.
The importer parses the two official documents and stages the candidate
dataset and optimized logos in a review directory. An incomplete source fetch
or failed asset conversion leaves the current snapshot in use.

```sh
review_dir="$(mktemp -d)"
node scripts/import-sponsors.mjs --review "$review_dir"
diff -u src/data/sponsors.json "$review_dir/sponsors.json"
```

After reviewing the candidate and checking changed websites and logos, apply
the reviewed folder in the same shell.

```sh
node scripts/import-sponsors.mjs --apply "$review_dir"
```

Approve new outbound destinations in the importer after checking the linked
site. The review bundle records unmatched or unidentified entries for manual
review. Application validates the staged assets and writes the new dataset
after the image files are placed. A source change that removes an existing
sponsor requires an explicit `--allow-removals` on apply. Fresh import runs
leave the runtime independent of the source’s availability.

## Manual acceptance

Open the English or Dutch homepage and skip the introduction. Scroll to the
sponsor rail, pause and resume playback, then focus or hover a logo to check
temporary pausing. Swipe the rail on mobile. With reduced motion enabled,
browse the stationary logos. Follow the sponsor directory link, check the
14 entries and their four main-sponsor labels, then confirm the email action
opens a draft addressed to the sponsorship mailbox. The shorter strip is
available on the other public information pages.

## Verification

The repeat live import matched all 14 records and produced byte-identical
local WebPs. TypeScript, ESLint and the production build passed. Playwright
passed 64 public, data and cinematic checks, 38 members and competition
checks, and 24 Studio checks. Chromium desktop and emulated mobile covered
both languages, the sponsor directory, pause and resume, focus and hover
pausing, reduced motion, native touch browsing, keyboard browsing and the
local image fallback. The four captures in `graphics/review/milestone-0.6d/`
were visually reviewed. The hub and Sponsors page capture checks reported
zero browser console errors.
