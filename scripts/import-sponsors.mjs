#!/usr/bin/env node
import { createRequire } from "node:module";
import { mkdir, mkdtemp, readFile, rename, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { parseArgs } from "node:util";
import { chromium } from "@playwright/test";
import { homepageSource, listingSource, validateSponsors } from "../src/data/sponsor-schema.mjs";

const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve("next/package.json"))("sharp");
const root = fileURLToPath(new URL("..", import.meta.url));
const dataset = join(root, "src/data/sponsors.json");
const assets = join(root, "public/images/sponsors");

const brandNames = new Map([
  ["Special Bals", "Special Balls"],
  ["McDonalds Voorburg", "McDonald’s Voorburg"],
]);
const lightBacking = new Set(["sassy-creations"]);
const linkReview = new Map([
  ["http://www.asc-lametbv.nl/", "The published address uses HTTP. HTTPS returned a certificate hostname mismatch."],
  ["https://monoquo.com/#contact", "The published URL redirects to artisan-noir.com. The destination’s relation to monoquo is unconfirmed."],
]);
const verifiedLinks = new Set([
  "https://specialballs.com/", "https://dynaflow.com/", "https://mcdonaldsrestaurant.nl/voorburg",
  "https://www.happycritters.nl/", "https://www.sassycreations.eu/nl", "https://www.zwinq.com/nl/",
  "https://www.palmette.nl/", "https://kspersoneelsdiensten.nl/nl/home-page/", "https://www.ijmnl.org/",
  "https://girlpowerradio.nl",
]);

function slug(name) {
  return name.normalize("NFKD").toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function logoUrl(value, base = homepageSource) {
  if (!value) return null;
  try {
    const url = new URL(value, base);
    return url.origin === homepageSource.slice(0, -1) && url.pathname.startsWith("/wp-content/uploads/") ? url.href : null;
  } catch {
    return null;
  }
}

function logoKey(url) {
  return url?.replace(/-(?:scaled|\d+x\d+)(?=\.[a-z]+(?:\?|$))/i, "").split("?")[0];
}

async function officialFetch(url, limit) {
  const response = await fetch(url, {
    redirect: "error", signal: AbortSignal.timeout(15_000),
    headers: { "User-Agent": "Mozilla/5.0 (CobraNova sponsor board prototype)" },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
  let size = 0;
  const chunks = [];
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > limit) throw new Error(`Response too large for ${url}`);
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function discover(page, homepage, listing) {
  return page.evaluate(({ homepage, listing }) => {
    const parser = new DOMParser();
    const home = parser.parseFromString(homepage, "text/html");
    const partners = parser.parseFromString(listing, "text/html");
    function imageAttributes(container) {
      const img = container.querySelector("img");
      return {
        src: img?.getAttribute("src") || null,
        srcset: img?.getAttribute("srcset") || null,
        lazySrc: img?.getAttribute("data-src") || img?.getAttribute("data-lazy-src") || null,
        lazySrcset: img?.getAttribute("data-srcset") || img?.getAttribute("data-lazy-srcset") || null,
        alt: img?.getAttribute("alt") || null,
        title: img?.getAttribute("title") || container.querySelector("a")?.getAttribute("title") || null,
        href: container.querySelector("a")?.getAttribute("href") || null,
      };
    }
    const slides = [...home.querySelectorAll("#sponsorCarousel .slide-track > .slide")].map(imageAttributes);
    const cards = [];
    let category = null;
    const children = partners.querySelector(".sponsor-section")?.children ?? [];
    for (const child of children) {
      if (child.tagName === "H3") {
        const heading = child.textContent.trim();
        category = heading === "Hoofdsponsors" ? "main" : heading === "Sponsoren en Partners" ? "partner" : null;
      }
      for (const card of child.querySelectorAll(".sponsor-card")) {
        const name = card.querySelector(".sponsor-title")?.textContent.trim();
        cards.push({ name, category, image: imageAttributes(card) });
      }
    }
    return {
      slides, cards,
      contact: partners.querySelector('.page-content a[href^="mailto:sponsors@cobranova.nl"]')?.getAttribute("href")?.slice(7),
      generalContact: home.querySelector("footer address")?.textContent.match(/\binfo@cobranova\.nl\b/)?.[0],
    };
  }, { homepage, listing });
}

function bestImage(image) {
  const candidates = (image.lazySrcset ?? image.srcset ?? "").split(",")
    .map((item) => item.trim().split(/\s+/)).sort((a, b) => (parseFloat(b[1]) || 0) - (parseFloat(a[1]) || 0));
  return logoUrl(image.lazySrc) ?? logoUrl(image.src) ?? logoUrl(candidates[0]?.[0]);
}

function website(captured) {
  if (!captured) return { websiteUrl: null, websiteNote: "The club published no outbound link." };
  const reviewed = linkReview.get(captured);
  if (reviewed) return { websiteUrl: null, websiteNote: reviewed };
  try {
    const url = new URL(captured, listingSource);
    if (url.protocol === "https:" && !url.username && !url.password && !url.hostname.endsWith("cobranova.nl")) {
      return verifiedLinks.has(captured) ? { websiteUrl: captured, websiteNote: null }
        : { websiteUrl: null, websiteNote: "The club published this external link. Its destination is pending review." };
    }
  } catch {
    // Preserve malformed links for provenance only.
  }
  return { websiteUrl: null, websiteNote: "The published link is a placeholder or is unsuitable for a website action." };
}

function checkSvg(bytes) {
  const source = bytes.toString("utf8");
  if (/<!DOCTYPE|<!ENTITY|<\s*(script|foreignObject)\b|\son[a-z]+\s*=|@import/i.test(source)) throw new Error("Unsafe SVG markup");
  const refs = source.matchAll(/(?:\bhref\s*=\s*["']([^"']*)["']|url\(\s*["']?([^)"']+)["']?\s*\))/gi);
  for (const ref of refs) {
    if (!/^(?:#[-\w:.]+|data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/=\s]+)$/i.test((ref[1] ?? ref[2]).trim())) {
      throw new Error("SVG contains an external reference");
    }
  }
}

async function copyLogo(original, path, localSource) {
  const bytes = localSource ? await readFile(join(localSource, basename(new URL(original).pathname))) : await officialFetch(original, 3_000_000);
  const svg = new URL(original).pathname.endsWith(".svg");
  if (svg) checkSvg(bytes);
  const { data, info } = await sharp(bytes, { limitInputPixels: 60_000_000 })
    .resize({ width: 580, height: 580, fit: "inside", withoutEnlargement: !svg })
    .webp({ lossless: true }).toBuffer({ resolveWithObject: true });
  await writeFile(path, data);
  return { width: info.width, height: info.height };
}

async function currentSnapshot() {
  try {
    return validateSponsors(JSON.parse(await readFile(dataset, "utf8")));
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

function reportChanges(current, candidate) {
  const old = new Map(current?.sponsors.map((sponsor) => [sponsor.id, sponsor]) ?? []);
  const next = new Set(candidate.sponsors.map((sponsor) => sponsor.id));
  const removed = [...old.keys()].filter((id) => !next.has(id));
  for (const sponsor of candidate.sponsors) {
    const previous = old.get(sponsor.id);
    const fields = ["name", "category", "websiteUrl", "originalLogoUrl", "localLogoPath", "order", "verification"];
    if (!previous) console.log("+", sponsor.id);
    else {
      const changed = fields.filter((field) => previous[field] !== sponsor[field]);
      if (changed.length) console.log("~", sponsor.id, changed.join(", "));
    }
  }
  for (const id of removed) console.log("-", id);
  return removed;
}

async function review(options) {
  const folder = options.review ?? await mkdtemp(join(tmpdir(), "cobranova-sponsors-"));
  await mkdir(join(folder, "logos"), { recursive: true });
  const [homepage, listing] = options.source
    ? await Promise.all(["home", "partners"].map((file) => readFile(join(options.source, `cobranova-sponsors-${file}.html`), "utf8")))
    : await Promise.all([homepageSource, listingSource].map(async (url) => (await officialFetch(url, 800_000)).toString("utf8")));
  const browser = await chromium.launch();
  let published;
  try {
    const page = await browser.newPage();
    await page.route("**/*", (request) => request.abort());
    published = await discover(page, homepage, listing);
  } finally {
    await browser.close();
  }
  if (!published.slides.length || !published.cards.length || !(published.contact || published.generalContact)) {
    throw new Error("Official sponsor carousel, sponsor listing or verified contact could not be read");
  }
  const extractedAt = new Date().toISOString();
  const sponsors = [];
  const seen = new Map();
  const matched = new Set();
  for (const [index, slide] of published.slides.entries()) {
    const image = bestImage(slide);
    const key = logoKey(image) ?? (slide.alt || slide.title || `unidentified-${index + 1}`);
    const match = published.cards.find((card) => image && logoKey(bestImage(card.image)) === key)
      ?? published.cards.find(({ name }) => name && (name === slide.alt || name === slide.title));
    if (seen.has(key)) {
      const earlier = seen.get(key);
      if (earlier.alt !== slide.alt || earlier.title !== slide.title || earlier.href !== slide.href) {
        throw new Error(`Repeated slide metadata disagrees at position ${index + 1}`);
      }
      continue;
    }
    seen.set(key, slide);
    if (match) matched.add(match);
    const publishedName = match?.name || slide.alt || slide.title;
    const name = brandNames.get(publishedName) ?? publishedName ?? null;
    const id = (name && slug(name)) || `unidentified-slide-${index + 1}`;
    const originalLogoUrl = (match && bestImage(match.image)) || image;
    const originalWebsiteUrl = match?.image.href ?? (slide.href?.startsWith("https://") ? slide.href : null);
    const sponsor = {
      id, name, order: sponsors.length + 1, category: match?.category ?? null,
      verification: match?.name ? "verified" : "review",
      originalLogoUrl, localLogoPath: null, width: null, height: null,
      backing: lightBacking.has(id) ? "light" : "dark",
      originalWebsiteUrl, ...website(originalWebsiteUrl),
      sourceUrl: homepageSource, listingUrl: listingSource, extractedAt, slide,
    };
    if (originalLogoUrl && sponsor.verification === "verified") {
      const filename = id + ".webp";
      const result = await copyLogo(originalLogoUrl, join(folder, "logos", filename), options.assets);
      Object.assign(sponsor, result, { localLogoPath: "/images/sponsors/" + filename });
    }
    sponsors.push(sponsor);
  }
  const candidate = validateSponsors({
    version: 1, extractedAt, sourceUrl: homepageSource, listingUrl: listingSource,
    contact: { email: published.contact ?? published.generalContact, sourceUrl: published.contact ? listingSource : homepageSource },
    coverage: { slideCount: published.slides.length, repeatedSlides: published.slides.length - sponsors.length,
      listingOnlyNames: published.cards.filter((card) => !matched.has(card) && card.name).map(({ name }) => name) },
    sponsors,
  });
  await writeFile(join(folder, "sponsors.json"), JSON.stringify(candidate, null, 2) + "\n");
  reportChanges(await currentSnapshot(), candidate);
  console.log(`Review ${candidate.sponsors.length} unique entries from ${candidate.coverage.slideCount} slides at ${folder}`);
}

async function apply(folder, allowRemovals) {
  const candidate = validateSponsors(JSON.parse(await readFile(join(folder, "sponsors.json"), "utf8")));
  const removed = reportChanges(await currentSnapshot(), candidate);
  if (removed.length && !allowRemovals) throw new Error("Confirmed sponsors would be removed. Review the upstream change and rerun with --allow-removals.");
  const approved = [];
  for (const sponsor of candidate.sponsors) {
    if (!sponsor.localLogoPath) continue;
    const file = basename(sponsor.localLogoPath);
    const bytes = await readFile(join(folder, "logos", file));
    const { format, width, height } = await sharp(bytes).metadata();
    if (format !== "webp" || width !== sponsor.width || height !== sponsor.height) throw new Error(`Reviewed logo differs for ${sponsor.id}`);
    approved.push({ file, bytes });
  }
  await mkdir(assets, { recursive: true });
  const suffix = "." + randomUUID();
  await Promise.all(approved.map(({ file, bytes }) => writeFile(join(assets, file + suffix), bytes)));
  await writeFile(dataset + suffix, JSON.stringify(candidate, null, 2) + "\n");
  await Promise.all(approved.map(({ file }) => rename(join(assets, file + suffix), join(assets, file))));
  await rename(dataset + suffix, dataset);
  console.log(`Applied ${candidate.sponsors.length} reviewed sponsors and ${approved.length} local logos.`);
}

try {
  const { values } = parseArgs({ options: {
    review: { type: "string" }, apply: { type: "string" }, "allow-removals": { type: "boolean" },
    source: { type: "string" }, assets: { type: "string" },
  } });
  if (values.apply) await apply(values.apply, values["allow-removals"]);
  else await review(values);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
