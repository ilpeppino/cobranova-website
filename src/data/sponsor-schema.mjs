/**
 * @typedef {{
 *   id: string, name: string | null, order: number,
 *   category: "main" | "partner" | null, verification: "verified" | "review",
 *   originalLogoUrl: string | null, localLogoPath: string | null,
 *   width: number | null, height: number | null, backing: "dark" | "light",
 *   originalWebsiteUrl: string | null, websiteUrl: string | null, websiteNote: string | null,
 *   sourceUrl: string, listingUrl: string, extractedAt: string,
 *   slide: { src: string | null, srcset: string | null, lazySrc: string | null,
 *     lazySrcset: string | null, alt: string | null, title: string | null, href: string | null },
 * }} Sponsor
 */

/**
 * @typedef {{
 *   version: 1, extractedAt: string, sourceUrl: string, listingUrl: string,
 *   contact: { email: string, sourceUrl: string },
 *   coverage: { slideCount: number, repeatedSlides: number, listingOnlyNames: string[] },
 *   sponsors: Sponsor[],
 * }} SponsorSnapshot
 */

export const homepageSource = "https://cobranova.nl/";
export const listingSource = "https://cobranova.nl/sponsors-en-partners/";

/** @param {unknown} value */
function object(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Expected a sponsor object");
  return /** @type {Record<string, unknown>} */ (value);
}

/** @param {unknown} value */
function https(value) {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

/** @param {unknown} value */
function dimension(value) {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

/** @param {unknown} value @returns {SponsorSnapshot} */
export function validateSponsors(value) {
  const snapshot = object(value);
  const contact = object(snapshot.contact);
  const coverage = object(snapshot.coverage);
  if (snapshot.version !== 1 || snapshot.sourceUrl !== homepageSource || snapshot.listingUrl !== listingSource
    || typeof snapshot.extractedAt !== "string" || !Number.isFinite(Date.parse(snapshot.extractedAt))
    || typeof contact.email !== "string" || !/^[a-z0-9._+-]+@cobranova\.nl$/i.test(contact.email)
    || ![listingSource, homepageSource, homepageSource + "contact/"].includes(String(contact.sourceUrl))
    || !Array.isArray(snapshot.sponsors) || !snapshot.sponsors.length) throw new Error("Invalid sponsor snapshot header");
  if (typeof coverage.slideCount !== "number" || !Number.isSafeInteger(coverage.slideCount)
    || coverage.slideCount < snapshot.sponsors.length
    || coverage.repeatedSlides !== coverage.slideCount - snapshot.sponsors.length
    || !Array.isArray(coverage.listingOnlyNames) || !coverage.listingOnlyNames.every((name) => typeof name === "string")) {
    throw new Error("Invalid sponsor coverage");
  }

  const ids = new Set();
  const logos = new Set();
  for (const [index, raw] of snapshot.sponsors.entries()) {
    const sponsor = object(raw);
    const slide = object(sponsor.slide);
    const id = sponsor.id;
    if (typeof id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || ids.has(id)) throw new Error("Invalid or duplicate sponsor identifier");
    ids.add(id);
    if (![null, "main", "partner"].includes(/** @type {string | null} */ (sponsor.category))
      || !["dark", "light"].includes(String(sponsor.backing)) || sponsor.order !== index + 1
      || sponsor.sourceUrl !== homepageSource || sponsor.listingUrl !== listingSource
      || sponsor.extractedAt !== snapshot.extractedAt || !["verified", "review"].includes(String(sponsor.verification))
      || (sponsor.name !== null && (typeof sponsor.name !== "string" || !sponsor.name.trim()))
      || (sponsor.verification === "verified" && !sponsor.name)) throw new Error(`Invalid sponsor metadata for ${id}`);
    if (sponsor.originalLogoUrl !== null) {
      if (!https(sponsor.originalLogoUrl) || !String(sponsor.originalLogoUrl).startsWith(homepageSource + "wp-content/uploads/")
        || logos.has(sponsor.originalLogoUrl)) throw new Error(`Invalid or duplicate sponsor logo for ${id}`);
      logos.add(sponsor.originalLogoUrl);
    }
    if (sponsor.localLogoPath === null ? sponsor.width !== null || sponsor.height !== null
      : sponsor.localLogoPath !== `/images/sponsors/${id}.webp` || !dimension(sponsor.width) || !dimension(sponsor.height)) {
      throw new Error(`Invalid local sponsor asset for ${id}`);
    }
    if (sponsor.websiteUrl !== null && (!https(sponsor.websiteUrl)
      || new URL(String(sponsor.websiteUrl)).hostname.endsWith("cobranova.nl") || !sponsor.originalWebsiteUrl)) {
      throw new Error(`Invalid external sponsor link for ${id}`);
    }
    if ([sponsor.originalWebsiteUrl, sponsor.websiteNote, slide.src, slide.srcset, slide.lazySrc, slide.lazySrcset,
      slide.alt, slide.title, slide.href].some((item) => item !== null && typeof item !== "string")) {
      throw new Error(`Invalid source attributes for ${id}`);
    }
  }
  return /** @type {SponsorSnapshot} */ (/** @type {unknown} */ (value));
}
