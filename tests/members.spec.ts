import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";

const login = "/en/members/login";
const cookieName = "cobranova_members_demo";

const roles = [
  ["member", "Member", "Game day starts here.", "Alex Demo", "My profile"],
  ["parent", "Parent / Guardian", "Your family’s court.", "Morgan Demo", "Linked players"],
  ["coach", "Coach", "Welcome back, Peppe.", "Giuseppe Tempone", "Coaching resources"],
  ["board", "Board / Administrator", "Club at a glance.", "Taylor Demo", "Membership"],
] as const;

async function selectRole(page: Page, role: (typeof roles)[number]) {
  await page.goto(login);
  await page.getByRole("button", { name: role[1], exact: true }).click();
  await expect(page).toHaveURL(new RegExp("/en/members/" + role[0] + "$"));
  await expect(page.getByRole("heading", { name: role[2], level: 1 })).toBeVisible();
}

async function assertNoOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
}

test("localized login, input validation, password visibility and logout", async ({ page, context }) => {
  await page.goto(login);
  await expect(page.getByRole("heading", { name: "Members Login", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Nederlands" }).click();
  await expect(page).toHaveURL(/\/nl\/members\/login$/);
  await expect(page.getByRole("heading", { name: "Ledenlogin" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "nl");
  await assertNoOverflow(page);

  await page.getByLabel("Demo-e-mailadres").fill("member@example.test");
  const password = page.getByLabel("Demowachtwoord", { exact: true });
  await password.fill("fictional-invalid-password");
  await page.getByRole("button", { name: "Wachtwoord tonen" }).click();
  await expect(password).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Wachtwoord verbergen" }).click();
  await expect(password).toHaveAttribute("type", "password");
  await page.getByRole("button", { name: "Inloggen", exact: true }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("klopt niet");
  expect((await context.cookies()).find(({ name }) => name === cookieName)).toBeUndefined();

  await page.getByRole("link", { name: "Wachtwoord vergeten?" }).click();
  await expect(page.getByText("Wachtwoordherstel is een voorbeeld.", { exact: false })).toBeVisible();
  await page.getByLabel("Demo-e-mailadres").fill(" member@example.test ");
  await password.fill("CobraNova-Demo-06A");
  await page.getByRole("button", { name: "Inloggen", exact: true }).click();
  await expect(page).toHaveURL(/\/nl\/members\/member$/);
  await expect(page.getByRole("heading", { name: "Klaar voor de wedstrijd." })).toBeVisible();

  const cookie = (await context.cookies()).find(({ name }) => name === cookieName)!;
  expect(cookie).toMatchObject({ httpOnly: true, sameSite: "Lax", secure: false, path: "/" });
  expect(cookie.expires).toBeGreaterThan(Date.now() / 1000);
  expect(await page.evaluate(() => document.cookie)).not.toContain(cookieName);
  await page.getByRole("button", { name: "Uitloggen" }).click();
  await expect(page).toHaveURL(/\/nl\/members\/login$/);
  expect((await context.cookies()).find(({ name }) => name === cookieName)).toBeUndefined();
  await context.addCookies([cookie]);
  await page.goto("/nl/members/member/profile");
  await expect(page).toHaveURL(/\/nl\/members\/login$/);
});

for (const role of roles) {
  test(`explores the ${role[0]} dashboard and localized navigation`, async ({ page }) => {
    await selectRole(page, role);
    await expect(page.getByText(role[3], { exact: true }).first()).toBeVisible();
    await expect(page.getByRole("banner").getByText("Demo mode", { exact: true })).toBeVisible();
    await assertNoOverflow(page);
    const menu = page.locator("summary", { hasText: "Portal navigation" });
    if (await menu.isVisible()) await menu.click();
    await page.getByRole("navigation", { name: "Portal navigation" }).getByRole("link", { name: role[4] }).click();
    await expect(page.getByRole("heading", { name: role[4], exact: true, level: 1 })).toBeVisible();
    await page.getByRole("link", { name: "Nederlands" }).click();
    await expect(page).toHaveURL(new RegExp("/nl/members/" + role[0] + "/"));
    await expect(page.getByRole("banner").getByText("Demomodus", { exact: true })).toBeVisible();
    await assertNoOverflow(page);
  });
}

test("protects direct routes and rejects cross-role or out-of-scope resources", async ({ page }) => {
  await page.goto("/en/members/coach/attendance");
  await expect(page).toHaveURL(/\/en\/members\/login$/);
  await selectRole(page, roles[1]);
  await page.goto("/en/members/parent/children/river");
  await expect(page.getByRole("heading", { name: "River Demo", level: 1 })).toBeVisible();

  for (const path of ["parent/children/alex", "parent/attendance", "coach/attendance", "board/membership"]) {
    await page.goto("/en/members/" + path);
    await expect(page.getByRole("heading", { name: "This section is unavailable for your demo account." })).toBeVisible();
    await expect(page.getByText("Alex Demo", { exact: true })).toHaveCount(0);
  }

  await page.getByRole("button", { name: "Sign out" }).click();
  await selectRole(page, roles[2]);
  await page.goto("/en/members/coach/teams/v14-1");
  await expect(page.getByRole("heading", { name: "V14-1", level: 1 })).toBeVisible();
  await expect(page.getByText("Sam Demo", { exact: true })).toBeVisible();
  for (const [team, name] of [["u18", "River Demo"], ["senior", "Avery Demo"]]) {
    await page.goto("/en/members/coach/teams/" + team);
    await expect(page.getByRole("heading", { name: "This section is unavailable for your demo account." })).toBeVisible();
    await expect(page.getByText(name, { exact: true })).toHaveCount(0);
  }
});

test("filters schedule, confirms member availability and opens an announcement", async ({ page }) => {
  await selectRole(page, roles[0]);
  await page.getByRole("link", { name: "View schedule" }).click();
  await page.getByRole("link", { name: "Matches", exact: true }).click();
  await expect(page).toHaveURL(/schedule\?kind=match/);
  await expect(page.getByRole("heading", { name: "Home scrimmage" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Team practice" })).toHaveCount(0);
  const event = page.getByRole("form", { name: "Availability for Alex Demo" });
  await event.getByRole("button", { name: "Available", exact: true }).click();
  await expect(event.getByRole("button", { name: "Available", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(event.getByRole("button", { name: "Available", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: "Nederlands" }).click();
  await expect(page).toHaveURL(/\/nl\/members\/member\/schedule\?kind=match/);
  await expect(page.getByRole("button", { name: "Beschikbaar", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.goto("/en/members/member/announcements");
  await page.getByText("Skills clinic preview", { exact: true }).click();
  await expect(page.getByText("The sample clinic starts", { exact: false })).toBeVisible();
});

test("allows a parent response for a linked child and rejects a different child on submit", async ({ page }) => {
  await selectRole(page, roles[1]);
  await page.goto("/en/members/parent/children/river");
  const practice = page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: "Team practice" }) });
  const reply = practice.getByRole("form", { name: "Availability for River Demo" });
  await reply.getByRole("button", { name: "Unavailable", exact: true }).click();
  await expect(reply.getByRole("button", { name: "Unavailable", exact: true })).toHaveAttribute("aria-pressed", "true");

  await reply.locator('[name="player"]').evaluate((input: HTMLInputElement) => { input.value = "alex"; });
  await reply.getByRole("button", { name: "Available", exact: true }).click();
  await expect(reply.getByRole("alert")).toContainText("This change was refused");
  await page.reload();
  await expect(reply.getByRole("button", { name: "Unavailable", exact: true })).toHaveAttribute("aria-pressed", "true");
});

test("registers coach attendance and rejects changes for an unassigned team", async ({ page }) => {
  await selectRole(page, roles[2]);
  await page.goto("/en/members/coach/attendance");
  const entry = page.getByRole("form", { name: "Attendance for Sam Demo" });
  await entry.getByRole("button", { name: "Present", exact: true }).click();
  await expect(entry.getByRole("button", { name: "Present", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(entry.getByRole("button", { name: "Present", exact: true })).toHaveAttribute("aria-pressed", "true");

  await entry.locator('[name="event"]').evaluate((input: HTMLInputElement) => { input.value = "u18-last-training"; });
  await entry.locator('[name="player"]').evaluate((input: HTMLInputElement) => { input.value = "alex"; });
  await entry.getByRole("button", { name: "Absent", exact: true }).click();
  await expect(entry.getByRole("alert")).toContainText("This change was refused");
});

test("signs in with independent coach credentials and shows Peppe’s localized V14-1 workspace", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  const evidence = process.env.COBRANOVA_06B_SCREENSHOTS;
  if (evidence) await mkdir(evidence, { recursive: true });

  await page.goto("/en/members/coach/profile");
  await expect(page).toHaveURL(/\/en\/members\/login$/);
  await page.getByLabel("Demo email", { exact: true }).fill("coach@example.test");
  await page.getByLabel("Demo password", { exact: true }).fill("CobraNova-Demo-06A");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/members\/coach$/);
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { name: "Welcome back, Peppe." })).toBeVisible();
  await expect(main.getByText("Coach · V14-1")).toBeVisible();
  await expect(main.getByText("Fictional roster, schedule and attendance.")).toBeVisible();
  const photo = "/images/coaches/giuseppe-tempone.webp";
  await expect(page.locator("aside img")).toHaveAttribute("src", photo);
  await page.locator("aside img").evaluate((image: HTMLImageElement) => image.decode());
  await assertNoOverflow(page);
  if (evidence) {
    await main.locator("img").evaluate((image: HTMLImageElement) => image.decode());
    await page.screenshot({ path: `${evidence}/coach-dashboard-${info.project.name}.png`, fullPage: true, animations: "disabled", scale: "css" });
  }

  const menu = page.locator("summary", { hasText: "Portal navigation" });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole("navigation", { name: "Portal navigation" }).getByRole("link", { name: "My profile" }).click();
  await expect(page).toHaveURL(/\/en\/members\/coach\/profile$/);
  await expect(main.getByRole("heading", { name: "Giuseppe Tempone" })).toBeVisible();
  const profilePhoto = main.getByRole("img", { name: "Giuseppe Tempone" });
  await expect(profilePhoto).toHaveAttribute("src", photo);
  await profilePhoto.evaluate((image: HTMLImageElement) => image.decode());
  await expect(main.getByText("Peppe", { exact: true })).toBeVisible();
  await expect(main.getByText("V14-1", { exact: true })).toBeVisible();
  await expect(main.getByText("coach@example.test")).toBeVisible();
  await expect(main.getByText(/X12-1|x12-1@cobranova\.nl/)).toHaveCount(0);
  await assertNoOverflow(page);
  if (evidence) await page.screenshot({ path: `${evidence}/coach-profile-${info.project.name}.png`, fullPage: true, animations: "disabled", scale: "css" });

  await page.getByRole("link", { name: "Nederlands" }).click();
  await expect(page).toHaveURL(/\/nl\/members\/coach\/profile$/);
  await expect(main.getByRole("heading", { name: "Mijn profiel" })).toBeVisible();
  await expect(main.getByText("Huidig team")).toBeVisible();
  await page.goto("/nl/members/coach");
  await expect(main.getByRole("heading", { name: "Welkom terug, Peppe." })).toBeVisible();
  await page.goto("/en/members/coach/schedule?kind=match");
  await expect(main.getByText("Youth scrimmage")).toBeVisible();
  await expect(main.getByText("Home scrimmage")).toHaveCount(0);
  await page.goto("/en/members/coach/attendance");
  await expect(main.getByRole("heading", { name: "Upcoming replies" })).toBeVisible();
  await page.goto("/en/members/coach/planner");
  await expect(main.getByText("Small-sided games")).toBeVisible();
  expect(errors).toEqual([]);
});

test("opens login from the header, hub and mobile menu without replaying the intro", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en#intro");
  await expect(page.getByRole("button", { name: "Skip introduction" })).toBeVisible();
  await page.locator("header").getByRole("link", { name: "Members Login" }).click();
  await expect(page).toHaveURL(/\/en\/members\/login$/);
  await page.getByRole("link", { name: "Public website" }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.getByRole("heading", { name: "More than a game." })).toBeVisible();
  await page.getByRole("main").getByRole("link", { name: "Members Login" }).click();
  await expect(page.getByRole("heading", { name: "Members Login", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Nederlands" }).click();
  await page.getByRole("link", { name: "Openbare website" }).click();

  if (isMobile) {
    await page.getByLabel("Open het websitemenu").click();
    await page.locator("header details").getByRole("link", { name: "Ledenlogin" }).click();
    await expect(page).toHaveURL(/\/nl\/members\/login$/);
  }
  await page.goto("/nl/trainers");
  await page.locator("header").getByRole("link", { name: "Ledenlogin" }).click();
  await expect(page).toHaveURL(/\/nl\/members\/login$/);
});

test("returns directly to the hub from an authenticated dashboard on a first visit", async ({ page }) => {
  await selectRole(page, roles[2]);
  await page.getByRole("link", { name: "Public website" }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.getByRole("heading", { name: "More than a game." })).toBeVisible();
  await expect(page.locator(".cinematic-pending, .cinematic-stage")).toHaveCount(0);
});

test("fails closed with demo mode disabled or a missing secret", async ({ page }) => {
  for (const port of [3104, 3105]) {
    const origin = "http://127.0.0.1:" + port;
    await page.goto(origin + "/en/members/board/membership");
    await expect(page).toHaveURL(origin + login);
    await expect(page.getByRole("status")).toContainText("The members demo is unavailable");
    await expect(page.getByRole("button", { name: "Board / Administrator" })).toHaveCount(0);
    await expect(page.getByLabel("Demo password")).toHaveCount(0);
  }
});

test("rejects a modified signature and enforces expiration even if the cookie is retained", async ({ page, context }) => {
  const origin = "http://127.0.0.1:3106";
  await page.goto(origin + login);
  await page.getByRole("button", { name: "Member", exact: true }).click();
  await expect(page).toHaveURL(origin + "/en/members/member");
  const cookie = (await context.cookies()).find(({ name }) => name === cookieName)!;
  expect(cookie).toMatchObject({ secure: true, httpOnly: true });
  const alternate = cookie.value.endsWith("0") ? "1" : "0";
  const retained = { ...cookie, expires: Math.ceil(Date.now() / 1000) + 60 };
  await context.addCookies([{ ...retained, value: cookie.value.slice(0, -1) + alternate }]);
  await page.goto(origin + "/en/members/member/profile");
  await expect(page).toHaveURL(origin + login);

  await context.addCookies([retained]);
  await expect.poll(() => Date.now() / 1000, { timeout: 12_000 }).toBeGreaterThan(cookie.expires + .5);
  await page.goto(origin + "/en/members/member/profile");
  await expect(page).toHaveURL(origin + login);
});

test("renders all visual acceptance views without browser errors or horizontal overflow", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  const evidence = process.env.COBRANOVA_PORTAL_SCREENSHOTS;
  if (evidence) await mkdir(evidence, { recursive: true });

  async function capture(name: string) {
    await assertNoOverflow(page);
    await page.getByRole("main").locator("img").evaluateAll(async (images) => {
      await Promise.all(images.map((image) => (image as HTMLImageElement).decode()));
    });
    if (evidence) await page.screenshot({
      path: `${evidence}/${name}-${info.project.name}.png`, fullPage: true, scale: "css", animations: "disabled",
    });
  }

  await page.goto("/en#hub");
  await expect(page.getByRole("heading", { name: "More than a game." })).toBeVisible();
  await capture("homepage");
  await page.goto(login);
  await expect(page.getByRole("button", { name: "Member", exact: true })).toBeVisible();
  await capture("login");

  for (const role of roles) {
    await selectRole(page, role);
    await capture(role[0]);
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/en\/members\/login$/);
  }
  expect(errors).toEqual([]);
});
