import { expect, test, type Page } from "@playwright/test";

const centre = "/en/members/coach/competition";

async function coach(page: Page, origin = "") {
  await page.goto(origin + "/en/members/login");
  await page.getByRole("button", { name: "Coach", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Welcome back, Jordan." })).toBeVisible();
}

async function checkViewport(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
}

test("shows sourced scoreboards apart from the coaching tools and opens a localized centre", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await coach(page);
  const main = page.getByRole("main");
  await expect(main.getByText("Synthetic test data", { exact: true })).toBeVisible();
  await expect(main.getByRole("heading", { name: "Demo coaching tools" })).toBeVisible();
  await expect(main.getByText("71 – 52").first()).toBeVisible();
  await checkViewport(page);

  await main.getByRole("link", { name: "Competition Centre" }).click();
  await expect(page).toHaveURL(new RegExp(centre + "$"));
  await expect(main.getByRole("heading", { name: "Competition Centre", level: 1 })).toBeVisible();
  await expect(main.getByText("Dune City Demo").first()).toBeVisible();
  await expect(main.getByText("Demo Sports Hall · Demo City").first()).toBeVisible();
  await expect(main.getByText("Refreshed NBB data")).toHaveCount(0);
  await page.getByRole("link", { name: "Nederlands" }).click();
  await expect(page).toHaveURL(/\/nl\/members\/coach\/competition/);
  await expect(main.getByRole("heading", { name: "Competitiecentrum", level: 1 })).toBeVisible();
  await expect(main.getByText("Fictieve testgegevens")).toBeVisible();
  await checkViewport(page);
  expect(errors).toEqual([]);
});

test("filters matches by phase and side and opens a detail with a time-correct calendar download", async ({ page }) => {
  await coach(page);
  await page.goto(centre + "?view=matches");
  const main = page.getByRole("main");
  const competition = main.getByLabel("Competition", { exact: true });
  await competition.selectOption({ label: "Second half" });
  await main.getByRole("button", { name: "Apply filters" }).click();
  await expect(page).toHaveURL(/competition=9012/);
  await expect(main.getByText("CobraNova M18-1 – Harbour Demo")).toBeVisible();
  await expect(main.getByText("Dune City Demo", { exact: false })).toHaveCount(0);
  await expect(main.getByLabel("Season")).toHaveValue("2026-2027");

  await competition.selectOption({ label: "First half" });
  await main.getByLabel("Home or away").selectOption("away");
  await main.getByRole("button", { name: "Apply filters" }).click();
  await expect(main.getByText("Result type unverified", { exact: false })).toBeVisible();
  await expect(main.getByText("Postponed", { exact: false })).toBeVisible();
  await expect(main.getByText("Cancelled", { exact: false })).toHaveCount(0);
  await main.getByRole("link", { name: "Match details · Dune City Demo – CobraNova M18-1" }).first().click();
  await expect(page).toHaveURL(/\/competition\/9106/);
  await expect(main.getByText("Away · Scheduled")).toBeVisible();
  await expect(main.getByText("0 – 0")).toHaveCount(0);
  const href = await main.getByRole("link", { name: "Download .ics" }).getAttribute("href");
  const response = await page.request.get(href!);
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toContain("text/calendar");
  expect(await response.text()).toContain("DTSTART:20261219T140000Z\r\n");
});

test("preserves standings order and provides scoped team and opponent analysis", async ({ page }) => {
  await coach(page);
  await page.goto(centre + "?view=standings");
  const main = page.getByRole("main");
  const tables = main.getByRole("table");
  await expect(tables).toHaveCount(2);
  await expect(tables.first().getByRole("row").nth(1)).toContainText("Dune City Demo");
  await expect(tables.first().locator("tr[data-own]")).toContainText("CobraNova M18-1");
  await expect(tables.last().getByRole("row").nth(1)).toContainText("Harbour Demo");
  await expect(main.getByText("No games played in this phase.", { exact: false })).toBeVisible();
  await checkViewport(page);
  await main.getByRole("link", { name: "Team analysis", exact: true }).click();
  await expect(main.getByRole("heading", { name: "Scoring trend" })).toBeVisible();
  await expect(main.getByText("58.5", { exact: true })).toBeVisible();
  await expect(main.getByText("59.5", { exact: true })).toBeVisible();
  await main.getByRole("link", { name: "Opponent analysis", exact: true }).click();
  await expect(main.getByRole("heading", { name: "Head-to-head this season" })).toBeVisible();
  await expect(main.getByText("65 – 48").first()).toBeVisible();
  await main.getByRole("link", { name: "Calendar", exact: true }).click();
  await expect(main.getByRole("link", { name: "Download .ics" })).toHaveCount(2);
  await expect(main.getByRole("link", { name: "Official NBB team calendar" })).toHaveCount(0);
});

test("protects the centre and export by role and rejects other clubs’ matches", async ({ page }) => {
  const event = centre + "/calendar/9106";
  expect((await page.request.get(event, { maxRedirects: 0 })).status()).toBe(307);
  await page.goto("/en/members/login");
  await page.getByRole("button", { name: "Member", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Game day starts here." })).toBeVisible();
  expect((await page.request.get(event)).status()).toBe(403);
  await page.goto(centre);
  await expect(page.getByRole("heading", { name: "This section is unavailable for your demo account." })).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await coach(page);
  const other = centre + "/9103";
  await page.goto(other);
  await expect(page.getByText("This match is unavailable for your assigned team.")).toBeVisible();
  expect((await page.request.get(centre + "/calendar/9103")).status()).toBe(404);
  expect((await page.request.get(event + "?season=2025-2026")).status()).toBe(404);
});

test("shows an unavailable state without fabricating a result or hiding the demo workflow", async ({ page }) => {
  const origin = "http://127.0.0.1:3107";
  await coach(page, origin);
  await expect(page.getByText("NBB data unavailable")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Demo coaching tools" })).toBeVisible();
  await page.goto(origin + centre);
  await expect(page.getByRole("heading", { name: "Competition Centre", level: 1 })).toBeVisible();
  await expect(page.getByText("Competition information is temporarily unavailable.")).toBeVisible();
  await expect(page.getByText("Synthetic test data")).toHaveCount(0);
});
