# Public content audit

**Extracted and reviewed 15 December 2026.** The baseline was clean at
`d95352e`, with seven bilingual editorial sections, the cinematic navigation
hub, the official Coaches & Board and sponsor datasets, and a members-only NBB
integration. The running 0.6E build had already been checked on desktop and
mobile for direct navigation from an information page back to the hub.

The official [sitemap index](https://cobranova.nl/wp-sitemap.xml) exposes 28
public pages, four training-location entries and one notification. All 33
returned HTTP 200 on direct retrieval. The sitemap also exposes coach, honorary
member, association and other custom content and taxonomy indexes. Directory
pagination and AJAX were rechecked with the existing importer. The WordPress
users index was outside the editorial audit. Dates in the table are public
WordPress publication metadata where available and do not imply that a policy
or vacancy remains current.

## Public inventory

| Official source title | Published | Verified material | Destination | Treatment or outstanding issue |
| --- | --- | --- | --- | --- |
| [home](https://cobranova.nl/) | 2024-11-17 | Carousel, social accounts and shop | /en · /nl | Verified. Nine Instagram post and reel links discovered. Live social feed stays on Instagram. |
| [Onze missie](https://cobranova.nl/onze-missie/) | 2024-11-20 | Accessible recreational and competitive basketball | /en/club · /nl/club | Paraphrase with source link |
| [Coaches en Bestuur](https://cobranova.nl/coaches-en-bestuur/) | 2024-11-19 | 42 people and published roles and assignments | /en/coaches · /nl/trainers | Five numbered pages and all five AJAX responses checked against the profile sitemap. Existing override retained. |
| [Ereleden & Leden van Verdienste](https://cobranova.nl/ereleden/) | 2025-09-04 | Nine honorary members and seven members of merit | /en/history · /nl/geschiedenis | Verified names |
| [Training](https://cobranova.nl/training/) | 2024-11-17 | 27 time slots, 55 assigned court cells and 30 distinct team labels | /en/teams · /nl/teams | Explicit court 1 start notes retained. The two Friday slots have no team assignments. |
| [Onze thuiswedstrijden](https://cobranova.nl/wedstrijden/) | 2024-12-01 | Official home schedule page | /en/matches · /nl/wedstrijden | The raw shortcode is exposed in the retrieved site. Use the verified NBB team snapshot and direct NBB team calendar alongside it. |
| [Wedstrijdtaken en boetes](https://cobranova.nl/wedstrijdtaken-en-boetes/) | 2024-11-26 | Match duties, sanctions and official explanations | /en/club · /nl/club / /en/matches · /nl/wedstrijden | Dutch source linked in full |
| [Veilig Sportklimaat](https://cobranova.nl/veilig-sportklimaat/) | 2024-11-20 | Safe sport and STAR values | /en/club · /nl/club | Original Dutch values and translated explanatory text |
| [Vertrouwenspersoon](https://cobranova.nl/vertrouwenspersonen/) | 2024-11-26 | Wendy Shutz and Linde Plukaard | /en/contact · /nl/contact / /en/club · /nl/club | Published club inboxes only |
| [Lidmaatschap](https://cobranova.nl/lidmaatschap/) | 2024-11-17 | 2026–2027 contributions, renewal, family discounts and concession pass | /en/membership · /nl/lidmaatschap | Used the explicitly current season column |
| [Voorwaarden Lidmaatschap](https://cobranova.nl/voorwaarden-lidmaatschap/) | 2026-07-24 | Season terms, trials and cancellation | /en/membership · /nl/lidmaatschap | Dutch terms linked. The source explicitly describes three free trials. |
| [Tarieven](https://cobranova.nl/tarieven/) | 2026-07-24 | 2025–2026 contributions | /en/membership · /nl/lidmaatschap | Historical season excluded from the current fee table |
| [Proeftraining](https://cobranova.nl/proeftraining/) | 2025-01-07 | Trial process and youth capacity warning | /en/membership · /nl/lidmaatschap | Official form linked. No submission attempted. |
| [Inschrijven](https://cobranova.nl/inschrijven/) | 2024-11-26 | Registration and capacity review | /en/membership · /nl/lidmaatschap | Official form linked. No submission attempted. |
| [Contact](https://cobranova.nl/contact/) | 2024-11-26 | Club inboxes, address and contacts | /en/contact · /nl/contact | Published role addresses used. Bank details stay on the official site. |
| [Informatie](https://cobranova.nl/informatie/) | 2024-11-17 | Information index | /en/club · /nl/club | Navigation shell with no distinct editorial content |
| [Privacy Verklaring](https://cobranova.nl/privacybeleid/) | 2024-11-19 | Privacy statement | /en/club · /nl/club / /en/contact · /nl/contact | Official Dutch source linked |
| [Tenues bestellen](https://cobranova.nl/tenues-bestellen/) | 2024-11-20 | Kit ordering page | /en · /nl | Shop linked instead |
| [Sponsors en Partners](https://cobranova.nl/sponsors-en-partners/) | 2024-11-21 | Sponsor names, categories and dedicated inbox | /en/sponsors · /nl/sponsoren | All 14 carousel entries confirmed against the listing |
| [Schemas](https://cobranova.nl/schemas/) | 2024-11-26 | Schedules heading | /en/teams · /nl/teams | No distinct schedule in the retrieved HTML |
| [Algemene voorwaarden](https://cobranova.nl/algemene-voorwaarden/) | 2025-01-03 | Registration agreement | /en/membership · /nl/lidmaatschap | Covered by official registration path and membership terms |
| [Documenten en Downloads](https://cobranova.nl/documenten-en-downloads/) | 2025-01-05 | Documents and downloads | /en/club · /nl/club | WordPress download shortcode visible. Linked verified documents directly. |
| [Regelement](https://cobranova.nl/regelement/) | 2025-01-12 | Regulations landing page | /en/club · /nl/club | WordPress download shortcode visible. Linked the official PDF directly. |
| [AVG Formulier](https://cobranova.nl/avg-formulier/) | 2025-02-11 | Privacy request form | /en/club · /nl/club | Official form linked with no embedded request form |
| [🎉 Cobranova 15-jarig Jubileum – Meld je nu aan! 🎉](https://cobranova.nl/15-jarig-jubileum/) | 2025-06-02 | Anniversary announcement and event programme | /en/history · /nl/geschiedenis / /en/news · /nl/nieuws | Historic announcement dated by WordPress metadata |
| [Vacature: Voorzitter CobraNova](https://cobranova.nl/vacature-voorzitter-cobranova/) | 2026-03-22 | Chair vacancy announcement | /en/news · /nl/nieuws | Dated archive item only. Current opening unconfirmed. |
| [Vacature: Penningmeester](https://cobranova.nl/vacature-penningmeester/) | 2026-06-04 | Treasurer vacancy announcement | /en/news · /nl/nieuws | Dated archive item only. Current opening unconfirmed. |
| [Teams](https://cobranova.nl/teams/) | 2026-07-23 | Teams landing page | /en/teams · /nl/teams | No separate team list in the retrieved HTML. Use exact training table labels. |
| [Sporthal van Forum Kwadraat – CobraNova](https://cobranova.nl/trainingslocaties/sporthal-van-forum-kwadraat-wedstrijden-trainingen/) | — | Forum Kwadraat | /en/contact · /nl/contact | Club listing and facility operator agree on address |
| [Sporthal De Fluit – CobraNova](https://cobranova.nl/trainingslocaties/sporthal-de-fluit-trainingen/) | — | De Fluit | /en/contact · /nl/contact | Club lists the venue. Local operator club confirms the address. |
| [Maartenshal – CobraNova](https://cobranova.nl/trainingslocaties/maartenshal/) | — | Maartenshal | /en/contact · /nl/contact | Club lists the venue. Published local user directions identify the entrance. |
| [Zandvliet – CobraNova](https://cobranova.nl/trainingslocaties/zandvliet/) | — | Zandvliet | /en/contact · /nl/contact | Club lists the venue. School publishes the campus address. Gym entrance unconfirmed. |
| [Vacature Penningmeester – CobraNova](https://cobranova.nl/notification/vacature-penningmeester/) | — | Treasurer notice duplicate | /en/news · /nl/nieuws | Use the dated canonical page rather than listing the vacancy twice. |

## Sources linked from the inventory

- The custom sitemaps list two [association profiles](https://cobranova.nl/wp-sitemap-posts-onze_vereniging-1.xml), two [confidential contacts](https://cobranova.nl/wp-sitemap-posts-confidants-1.xml), 14 [contribution entries](https://cobranova.nl/wp-sitemap-posts-contributies-1.xml), and 16 [honour-roll entries](https://cobranova.nl/wp-sitemap-posts-leden_item-1.xml). The curated pages use the season-labelled membership table and consolidated official lists. The two association profiles are also linked on the official homepage.
- The [house rules PDF](https://cobranova.nl/wp-content/uploads/2025/01/Huishoudelijk-reglement-CobraNova.docx.pdf) is linked directly from the Club page. The source language governs Club policy summaries.
- The [shop](https://www.cobranovawebshop.nl/), [Instagram](https://www.instagram.com/cobranova_basketball/) and [LinkedIn](https://www.linkedin.com/company/cobranova/posts/?feedView=all) links were verified in the official homepage HTML. The shop loaded. Instagram and the shop returned HTTP 200 in the link check. LinkedIn returned HTTP 999 to the automated check. The link still points to the company’s official homepage-listed account.
- Venue addresses were cross-checked with the [Forum Kwadraat operator](https://forumkwadraat.sportfondsen.nl/contact/), [De Fluit tenant](https://volevo.nl/adres-en-contact/), [Maartenshal entrance directions](https://www.capoeiraschooldenhaag.nl/leslocaties/) and [Zandvliet school](https://www.zandvlietcollege.nl/Algemeen/Adres-en-bereikbaarheid).
- The public Matches route normalizes the existing 2026–2027 V14-1 snapshot with the same NBB adapter and result classification as the portal. It is labelled with its snapshot date. The official home-match route showed an unexpanded shortcode, so the public page also provides the [official NBB team calendar](https://api.basketballstats.nl/db/wedstrijd/ical.pl?szn_Naam=2026-2027&plg_ID=631), which returned HTTP 200 and one calendar event on 15 December. The snapshot covers one team and full-club fixture coverage remains outstanding.
- The recheck found 14 unique sponsor entries in the 28 slides. Existing entries match the new extraction apart from the extraction time. The Coaches directory also matched all 42 records. The manual Giuseppe Tempone V14-1 override remains authoritative. Published portrait permissions remain tracked. Twenty-three identified portraits still use the approved fallback pending reuse permission. Eighteen source placeholders also use the fallback.

## Refresh workflow and unresolved details

Refresh Coaches and sponsors using the review commands in [Assets](ASSETS.md)
and [Sponsors](SPONSORS.md). Review source changes before replacing snapshots.
For training, compare the live table with `src/content/training.json`, including
the empty team assignments on Friday and the later Thursday court 1 starts.
Prefer explicit slot times when venue booking ranges disagree. A booking range
is distinct from a team’s time. Verify fixture changes upstream before the board
presentation. Match scheduling coverage is one verified team.

For fees, verify the season header, exact euro values and birth years on the
Membership page before editing `src/content/public-club.ts`. Preserve the source
cutoff and language for terms. Recheck current vacancies before promoting them
from the archive. Confirm remaining portrait and logo rights before publication.
The cinematic media and clearly identified private demo content still include
prototype assets and fixtures. Public editorial copy now uses the verified
information listed here.

## Review captures

Full-page captures of the language chooser, both homepage hubs and all 18
localized information routes are under `graphics/review/milestone-0.8a/`.
The desktop and mobile contact sheets are in the same folder. Recreate the
captures with a production build and:

```sh
COBRANOVA_PUBLIC_SCREENSHOTS=graphics/review/milestone-0.8a pnpm exec playwright test tests/public-content.spec.ts
```

## 0.8B follow-up

The public Match Centre now uses the club-wide fixture feed. See
[NBB integration](NBB-INTEGRATION.md) for counts and coverage. The rebuilt coach
directory displays 24 verified portraits and 18 initials placeholders. The
shop, Instagram and LinkedIn destinations were confirmed in the official
homepage HTML. An official Facebook destination remains unverified.
