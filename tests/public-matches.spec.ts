import { mkdir } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import snapshot from "../src/competition/data/club-44-2026-2027.json";
import { decodeClubSchedule } from "../src/competition/schema";
import { competitionCache } from "../src/competition/cache";
import { fetchClubSchedule } from "../src/competition/nbb";
import { selectClubMatches, type MatchFilters } from "../src/competition/club-selection";
import { matchStatus } from "../src/competition/statistics";

const scope = [44, "2026-2027"] as const;
const verificationTime = Date.parse("2026-12-15T17:00:00+01:00");
const captured = process.env.COBRANOVA_08B_SCREENSHOTS;
const filters: MatchFilters = { view: "upcoming", team: "", side: "", category: "", phase: "", range: "season" };

test("validates the bounded club fixture request and falls back to the last verified schedule", async () => {
  const calls: URL[] = [];
  const response: typeof fetch = async (input) => {
    const url = new URL(String(input));
    calls.push(url);
    const payload = url.pathname.endsWith("/team.pl") ? snapshot.team
      : url.pathname.endsWith("/competities.pl") ? snapshot.competitions : snapshot.matches;
    return Response.json(payload);
  };
  const decode = (value: unknown) => decodeClubSchedule(value, ...scope);
  const loaded = decode(await fetchClubSchedule(...scope, response));
  expect(loaded.teams).toHaveLength(29);
  expect(loaded.matches).toHaveLength(317);
  expect(calls).toHaveLength(3);
  const fixtures = calls.find(({ pathname }) => pathname.endsWith("/wedstrijd.pl"))!;
  expect(Object.fromEntries(fixtures.searchParams)).toEqual({ clb_ID: "44", seizoen: "2026-2027", dagen_terug: "370", dagen_vooruit: "370" });
  expect(loaded.matches.every(({ home, away }) => home.clubId === 44 || away.clubId === 44)).toBe(true);
  expect(loaded.matches.some(({ competition }) => competition.name.includes("Cup"))).toBe(true);

  const unrelated = structuredClone(snapshot);
  unrelated.matches.wedstrijden[0].thuis_club_id = 999;
  expect(() => decode(unrelated)).toThrow(/club fixture participants/);

  const getOffline = (payload: unknown) => competitionCache({
    now: () => Date.parse(snapshot.syncedAt) + 360_000, refreshMs: 60_000, decode,
    async fetchLatest() { throw new Error("Offline"); }, async loadStored() { return payload; }, async saveStored() {},
  });
  await expect(getOffline(snapshot)()).resolves.toMatchObject({ status: "cached" });
  await expect(getOffline(null)()).resolves.toEqual({ status: "unavailable" });
});

test("sorts dates and applies team, age, phase and home-away filters on official fixtures", () => {
  const data = decodeClubSchedule(snapshot, ...scope);
  const all = selectClubMatches(data, filters, verificationTime);
  expect(all.length).toBeGreaterThan(30);
  expect(all.map(({ localDate }) => localDate)).toEqual(all.map(({ localDate }) => localDate).sort());
  expect(new Set(all.filter(({ home }) => home.clubId === 44).map(({ home }) => home.id)).size).toBeGreaterThan(5);
  const away = selectClubMatches(data, { ...filters, side: "away", category: "youth", phase: "1e" }, verificationTime);
  expect(away.length).toBeGreaterThan(0);
  expect(away.every(({ away: team, competition }) => team.clubId === 44 && competition.phase === "1e"
    && data.teams.some(({ id, category }) => id === team.id && category === "youth"))).toBe(true);
  const team = selectClubMatches(data, { ...filters, team: "631" }, verificationTime);
  expect(team.length).toBeGreaterThan(0);
  expect(team.every(({ home, away }) => home.id === 631 || away.id === 631)).toBe(true);
  const results = selectClubMatches(data, { ...filters, view: "results" }, verificationTime);
  expect(results.some((match) => matchStatus(match, verificationTime) === "completed")).toBe(true);
  expect(results.every((match) => matchStatus(match, verificationTime) !== "unconfirmed")).toBe(true);
});

test("reviews homepage accents and responsive actions, verified links and coach portraits", async ({ page, isMobile }, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en#hub");
  const hero = page.locator(".hub-intro");
  const heading = hero.getByRole("heading", { name: "More than a game." });
  const orange = "rgb(237, 134, 89)";
  await expect(heading.getByText("More", { exact: true })).toHaveCSS("color", orange);
  await expect(heading.getByText("game", { exact: true })).toHaveCSS("color", "rgb(112, 169, 197)");
  await expect(heading).toHaveCSS("color", "rgb(245, 245, 245)");
  await expect(page.getByRole("link", { name: "About the Club", exact: true }).getByText("A", { exact: true })).toHaveCSS("color", orange);

  const join = hero.getByRole("link", { name: "Join CobraNova" });
  const matches = hero.getByRole("link", { name: "Matches" });
  await expect(join).toHaveCSS("background-color", orange);
  await expect(join).toHaveCSS("letter-spacing", "1.152px");
  await expect(matches).toHaveCSS("text-transform", "uppercase");
  const position = await hero.evaluate((element) => {
    const panel = element.getBoundingClientRect();
    const group = element.querySelector("nav")!.getBoundingClientRect();
    const summary = element.querySelector(".hub-summary")!.getBoundingClientRect();
    return { center: Math.abs((panel.left + panel.width / 2) - (group.left + group.width / 2)), startsBelow: group.top >= summary.bottom };
  });
  expect(position.center).toBeLessThan(2);
  expect(position.startsBelow).toBe(true);
  const header = page.getByRole("banner");
  if (captured) {
    await mkdir(captured, { recursive: true });
    await page.screenshot({ path: `${captured}/home-${info.project.name}.png`, fullPage: true, scale: "css", animations: "disabled" });
    await hero.screenshot({ path: `${captured}/hero-actions-${info.project.name}.png` });
  }
  if (isMobile) await header.getByLabel("Open site menu").click();
  for (const [label, href] of [
    ["Official webshop", "https://www.cobranovawebshop.nl/"],
    ["Instagram", "https://www.instagram.com/cobranova_basketball/"],
    ["LinkedIn", "https://www.linkedin.com/company/cobranova/posts/?feedView=all"],
  ]) {
    const link = header.getByRole("link", { name: label, exact: true });
    await expect(link).toHaveAttribute("href", href);
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  }
  await expect(header.getByRole("link", { name: "Facebook" })).toHaveCount(0);
  if (captured) await page.screenshot({ path: `${captured}/header-${info.project.name}.png`, scale: "css" });

  await page.goto("/en/coaches");
  await expect(page.getByRole("img", { name: "Brian Winter" })).toHaveAttribute("src", "/images/coaches/brian-winter.webp");
  await expect(page.getByRole("img", { name: "Giuseppe Tempone" })).toHaveAttribute("src", "/images/coaches/giuseppe-tempone.webp");
  await expect(page.getByRole("img", { name: "Portrait unavailable" }).first()).toBeVisible();
  expect(await page.locator('main img[src^="/images/coaches/"]').count()).toBeGreaterThanOrEqual(24);
  if (captured) {
    await page.locator('main img[src^="/images/coaches/"]').evaluateAll((images) =>
      Promise.all(images.map((node) => { const image = node as HTMLImageElement; image.loading = "eager"; return image.decode(); })));
    await page.screenshot({ path: `${captured}/coaches-${info.project.name}.png`, fullPage: true, scale: "css", animations: "disabled" });
  }
});

test("opens the public match centre and highlights CobraNova in either position", async ({ page }, info) => {
  await page.goto("/en#hub");
  await page.getByRole("link", { name: "Matches", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/matches$/);
  await expect(page.getByRole("button", { name: "Upcoming matches" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("combobox", { name: "Team", exact: true }).locator("option")).toHaveCount(30);
  await expect(page.getByRole("combobox", { name: "Date range" })).toHaveValue("14");
  await page.getByRole("combobox", { name: "Date range" }).selectOption("season");
  const cards = page.locator("article[data-status]");
  await expect(cards.first()).toBeVisible();
  const flag = 'div[data-cobranova="true"]';
  for (const side of ["home", "away"] as const) {
    const label = page.getByRole("combobox", { name: "Home or away" });
    await label.selectOption(side);
    const card = cards.first();
    await expect(card.locator(`${flag}[data-side="${side}"]`)).toHaveCSS("background-color", "rgb(237, 134, 89)");
    await expect(card.locator('div[data-cobranova="false"]')).toHaveCSS("background-color", "rgb(23, 23, 23)");
    if (captured) await card.screenshot({ path: `${captured}/${side}-card-${info.project.name}.png` });
  }
  await page.getByRole("combobox", { name: "Home or away" }).selectOption("");
  if (captured) {
    await page.getByRole("combobox", { name: "Date range" }).selectOption("30");
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `${captured}/upcoming-${info.project.name}.png`, fullPage: true, scale: "css" });
  }
  await page.getByRole("button", { name: "Recent results" }).click();
  await expect(page.locator('article[data-status="completed"]').first()).toBeVisible();
  if (captured) await page.screenshot({ path: `${captured}/results-${info.project.name}.png`, fullPage: true, scale: "css" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  await page.getByRole("link", { name: "Nederlands" }).click();
  await expect(page).toHaveURL(/\/nl\/wedstrijden$/);
  await expect(page.getByRole("button", { name: "Komende wedstrijden" })).toBeVisible();
  await page.getByRole("link", { name: "Terug naar het overzicht" }).click();
  await expect(page.locator("main.hub:visible")).toBeVisible();
  await expect(page.locator(".cinematic-stage:visible")).toHaveCount(0);
});
