import snapshot from "../src/competition/data/m18-1-2026-2027.json";
import { expect, test, type Page } from "@playwright/test";

const origin = (port: number) => "http://127.0.0.1:" + port;
const boardCookie = "__Host-cobranova_review";
const demoCookie = "cobranova_members_demo";
const password = process.env.COBRANOVA_TEST_REVIEW_PASSWORD ?? "";
const login = "/en/members/login";
const match = "/en/members/coach/competition/1074597?view=matches";
const foreignCalendar = "/en/members/coach/competition/calendar/1085770";

async function unlock(page: Page) {
  await page.getByLabel("Board review password").fill(password);
  await page.getByRole("button", { name: "Unlock demo" }).click();
  await expect(page.getByRole("heading", { name: "Members Login", exact: true })).toBeVisible();
}

test("isolates the portal and requires board credentials before any demo role", async ({ page, context, request }, info) => {
  const unexpected: string[] = [];
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("request", (req) => {
    if (/^(?:\/(?:videos|sequences|models|textures|audio)\/|\/images\/(?!brand\/))/.test(new URL(req.url()).pathname)) unexpected.push(req.url());
  });
  const root = await page.goto("/");
  expect(root?.headers()["cache-control"]).toContain("no-store");
  expect(root?.headers()["x-robots-tag"]).toContain("noindex");
  await expect(page).toHaveURL(/\/nl\/members\/login$/);
  await expect(page.getByRole("heading", { name: "Toegang voor het bestuur" })).toBeVisible();
  await page.screenshot({ path: info.outputPath("board-gate.png") });
  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/en\/members\/login$/);

  for (const path of ["/en/coaches", "/nl/wedstrijden", "/studio", "/images/coaches/giuseppe-tempone.webp",
    "/videos/example.mp4", "/_next/image?url=%2Fimages%2Fcoaches%2Fgiuseppe-tempone.webp&w=640&q=75"]) {
    expect((await request.get(path)).status()).toBe(404);
  }
  const deniedCalendar = await request.get(foreignCalendar, { maxRedirects: 0 });
  expect(deniedCalendar.headers().location).toBe(login);
  await page.goto("/en/members/board/membership");
  await expect(page.getByRole("heading", { name: "Board review access" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Coach" })).toHaveCount(0);

  await page.getByLabel("Board review password").fill("incorrect-test-password");
  await page.getByRole("button", { name: "Unlock demo" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText("That review password is incorrect.");
  expect((await context.cookies()).find(({ name }) => name === boardCookie)).toBeUndefined();
  await unlock(page);
  expect((await context.cookies()).find(({ name }) => name === boardCookie)).toMatchObject({
    httpOnly: true, secure: true, sameSite: "Lax", path: "/",
  });

  for (const [label, heading] of [["Member", "Game day starts here."], ["Parent / Guardian", "Your family’s court."],
    ["Coach", "Welcome back, Jordan."], ["Board / Administrator", "Club at a glance."]]) {
    await page.getByRole("button", { name: label, exact: true }).click();
    await expect(page.getByRole("heading", { name: heading, level: 1 })).toBeVisible();
    if (label === "Coach") {
      await page.screenshot({ path: info.outputPath("coach-overview.png") });
    }
    await page.getByRole("link", { name: "Nederlands" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "nl");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
    await page.getByRole("link", { name: "English" }).click();
    await page.getByRole("button", { name: "Sign out", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Members Login", exact: true })).toBeVisible();
  }
  expect(unexpected).toEqual([]);
  expect(errors).toEqual([]);
});

test("persists responses across instances and revokes copied cookies", async ({ page, context, browser }) => {
  await page.goto(login);
  await unlock(page);
  await page.getByRole("button", { name: "Coach", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Welcome back, Jordan." })).toBeVisible();
  await page.goto("/en/members/coach/attendance");
  const attendance = page.getByRole("form", { name: "Attendance for Alex Demo" });
  await attendance.getByRole("button", { name: "Present", exact: true }).click();
  await expect(attendance.getByRole("button", { name: "Present", exact: true })).toHaveAttribute("aria-pressed", "true");
  const copied = (await context.cookies()).filter(({ name }) => name === boardCookie || name === demoCookie);
  expect(copied.find(({ name }) => name === demoCookie)).toMatchObject({ httpOnly: true, secure: true });

  await page.goto(origin(3133) + "/en/members/coach/attendance");
  await expect(attendance.getByRole("button", { name: "Present", exact: true })).toHaveAttribute("aria-pressed", "true");
  await context.clearCookies({ name: boardCookie });
  await attendance.getByRole("button", { name: "Absent", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Board review access" })).toBeVisible();
  await context.addCookies(copied);
  await page.goto(origin(3133) + "/en/members/coach/attendance");
  await expect(attendance.getByRole("button", { name: "Present", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.goto(origin(3133) + "/en/members/coach/teams/v14-1");
  await expect(page.getByRole("heading", { name: "This section is unavailable for your demo account." })).toBeVisible();

  await page.goto(origin(3133) + "/en/members/coach/competition?view=standings");
  await expect(page.getByText("Cached NBB data")).toBeVisible();
  await expect(page.locator(`time[datetime='${snapshot.syncedAt}']`)).toBeVisible();
  await expect(page.locator("tr[data-own]").first()).toContainText("CobraNova");
  await page.goto(origin(3133) + match);
  await expect(page.getByText(/Zoebas/).first()).toBeVisible();
  expect((await context.request.get(origin(3133) + foreignCalendar)).status()).toBe(404);

  await page.getByRole("button", { name: "End board review" }).click();
  await expect(page.getByRole("heading", { name: "Board review access" })).toBeVisible();
  await context.addCookies(copied);
  await page.goto("/en/members/coach/attendance");
  await expect(page.getByRole("heading", { name: "Board review access" })).toBeVisible();

  const separate = await browser.newContext();
  const other = await separate.newPage();
  await other.goto(origin(3132) + login);
  await unlock(other);
  await other.getByRole("button", { name: "Coach", exact: true }).click();
  await expect(other).toHaveURL(/\/coach$/);
  await other.goto(origin(3132) + "/en/members/coach/attendance");
  await expect(other.getByRole("form", { name: "Attendance for Alex Demo" }).getByRole("button", { name: "Present" }))
    .toHaveAttribute("aria-pressed", "false");
  await separate.close();
});

test("fails closed when the signing secret or Redis is unavailable and when review access expires", async ({ page, context }) => {
  await page.goto(origin(3135) + login);
  await expect(page.getByRole("status")).toHaveText("The board demo is temporarily unavailable.");
  await page.goto(origin(3136) + login);
  await page.getByLabel("Board review password").fill(password);
  await page.getByRole("button", { name: "Unlock demo" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText("The board demo is temporarily unavailable.");
  await page.goto(origin(3134) + login);
  await unlock(page);
  const grant = (await context.cookies()).find(({ name }) => name === boardCookie)!;
  await expect.poll(() => Date.now() / 1000, { timeout: 8_000 }).toBeGreaterThan(grant.expires);
  await context.addCookies([{ ...grant, expires: Date.now() / 1000 + 60 }]);
  await page.goto(origin(3134) + "/en/members/coach");
  await expect(page.getByRole("heading", { name: "Board review access" })).toBeVisible();
});

test("limits repeated board password attempts in shared storage", async ({ page }, info) => {
  test.skip(info.project.name === "mobile", "The shared Redis limiter is exercised once.");
  await page.goto(origin(3137) + login);
  for (let attempt = 0; attempt < 10; attempt++) {
    const field = page.getByLabel("Board review password");
    await field.fill("incorrect");
    await Promise.all([
      page.waitForResponse((response) => response.request().method() === "POST"),
      page.getByRole("button", { name: "Unlock demo" }).click(),
    ]);
    await expect(field).toHaveValue("");
    await expect(page.getByRole("main").getByRole("alert")).toHaveText("That review password is incorrect.");
  }
  await page.getByLabel("Board review password").fill(password);
  await page.getByRole("button", { name: "Unlock demo" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText("Too many attempts. Try again in ten minutes.");
});
