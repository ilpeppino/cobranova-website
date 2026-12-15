import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import snapshot from "../src/data/sponsors.json";
import { validateSponsors } from "../src/data/sponsor-schema.mjs";

const names = [
  "Special Balls", "ASC Lamet BV", "DynaFlow Research Group", "McDonald’s Voorburg", "Happy Critters",
  "Sassy Creations", "Zwinq", "monoquo", "TS|FacilityManagement", "Palmette",
  "K&S Personeelsdiensten", "IJM", "Helpside Audit & Risk", "GirlPower radio",
];

const marquee = (page: Page) => page.getByRole("region", { name: "Our Sponsors" });
const rail = (page: Page) => marquee(page).getByRole("group", { name: "Browse sponsor logos" });
const position = (page: Page) => rail(page).evaluate((element) => element.scrollLeft);

async function assertNoOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
}

test("validates the complete ordered catalogue and rejects duplicate logos and unsafe links", () => {
  const validated = validateSponsors(snapshot);
  expect(validated.coverage).toEqual({ slideCount: 28, repeatedSlides: 14, listingOnlyNames: [] });
  expect(validated.sponsors.map(({ name }) => name)).toEqual(names);
  expect(validated.sponsors.filter(({ category }) => category === "main").map(({ name }) => name)).toEqual([
    "Zwinq", "IJM", "Helpside Audit & Risk", "GirlPower radio",
  ]);
  expect(validated.sponsors.filter(({ websiteUrl }) => websiteUrl)).toHaveLength(10);

  const repeatedId = structuredClone(snapshot);
  repeatedId.sponsors[1].id = repeatedId.sponsors[0].id;
  expect(() => validateSponsors(repeatedId)).toThrow(/duplicate sponsor identifier/);
  const repeatedPhoto = structuredClone(snapshot);
  repeatedPhoto.sponsors[1].originalLogoUrl = repeatedPhoto.sponsors[0].originalLogoUrl;
  expect(() => validateSponsors(repeatedPhoto)).toThrow(/duplicate sponsor logo/);
  const unsafe = structuredClone(snapshot);
  unsafe.sponsors[0].websiteUrl = "javascript:alert(1)";
  expect(() => validateSponsors(unsafe)).toThrow(/invalid external sponsor link/i);
});

test("shows one accessible sponsor pass after skipping and routes to the Dutch directory", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/nl#intro");
  const skip = page.getByRole("button", { name: "Introductie overslaan" });
  await expect(skip).toBeVisible();
  await expect(page.getByRole("heading", { name: "Onze Sponsors" })).toHaveCount(0);
  await skip.click();
  const region = page.getByRole("region", { name: "Onze Sponsors" });
  await expect(region.getByRole("listitem")).toHaveCount(14);
  await expect(region.getByRole("img", { name: "Helpside Audit & Risk" })).toHaveCount(1);
  await expect(region.getByRole("button")).toHaveCount(0);
  await region.getByRole("link", { name: "Bekijk alle sponsoren" }).click();
  await expect(page).toHaveURL(/\/nl\/sponsoren$/);
  await expect(page.getByRole("heading", { level: 1, name: "Sponsoren" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Word sponsor" })).toBeVisible();
  await expect(page.getByText("Hoofdsponsor", { exact: true })).toHaveCount(4);
  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/en\/sponsors$/);
  await expect(page.getByRole("heading", { name: "Become a Sponsor" })).toBeVisible();
});

test("loops continuously and pauses for the control, keyboard focus and desktop hover", async ({ page, isMobile }) => {
  await page.goto("/en#hub");
  const region = marquee(page);
  const scroller = rail(page);
  await scroller.scrollIntoViewIfNeeded();
  await expect(region.getByRole("listitem")).toHaveCount(14);
  await expect(region.locator('ul[aria-hidden="true"] li')).toHaveCount(14);
  await expect(region.getByRole("link", { name: "Visit Special Balls website" }))
    .toHaveAttribute("href", "https://specialballs.com/");
  const start = await position(page);
  await expect.poll(() => position(page)).toBeGreaterThan(start);

  const pause = region.getByRole("button", { name: "Pause sponsor marquee" });
  const play = region.getByRole("button", { name: "Play sponsor marquee" });
  await pause.click();
  await expect(play).toBeVisible();
  let stopped = await position(page);
  await expect.poll(() => position(page)).toBe(stopped);
  await page.waitForTimeout(140);
  expect(await position(page)).toBe(stopped);

  await scroller.evaluate((element) => {
    element.scrollLeft = element.querySelector("ul")!.offsetWidth - 8;
  });
  await play.click();
  await expect.poll(() => position(page)).toBeLessThan(150);

  if (!isMobile) {
    await scroller.hover();
    stopped = await position(page);
    await page.waitForTimeout(160);
    expect(await position(page)).toBe(stopped);
    await page.mouse.move(0, 0);
  }
  await region.getByRole("link", { name: "Visit Special Balls website" }).focus();
  stopped = await position(page);
  await page.waitForTimeout(160);
  expect(await position(page)).toBe(stopped);
  await assertNoOverflow(page);
});

test("supports manual browsing with the keyboard and mobile touch", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en#hub");
  await rail(page).scrollIntoViewIfNeeded();
  if (!isMobile) {
    await rail(page).focus();
    for (let index = 0; index < 4; index += 1) await page.keyboard.press("ArrowRight");
    await expect.poll(() => position(page)).toBeGreaterThan(100);
    await assertNoOverflow(page);
    return;
  }
  const box = (await rail(page).boundingBox())!;
  const session = await page.context().newCDPSession(page);
  const start = { x: Math.round(box.x + box.width * .82), y: Math.round(box.y + box.height * .5) };
  await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [start] });
  for (let distance = 25; distance <= 200; distance += 25) {
    await session.send("Input.dispatchTouchEvent", {
      type: "touchMove", touchPoints: [{ x: start.x - distance, y: start.y }],
    });
  }
  await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect.poll(() => position(page)).toBeGreaterThan(100);
  await assertNoOverflow(page);
});

test("renders the verified sponsor grid, contact and public footer strip", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  const evidence = process.env.COBRANOVA_06D_SCREENSHOTS;
  if (evidence) await mkdir(evidence, { recursive: true });

  async function capture(name: string) {
    await assertNoOverflow(page);
    if (evidence) {
      await page.getByRole("main").locator("img").evaluateAll((images) =>
        Promise.all(images.map((image) => {
          const logo = image as HTMLImageElement;
          logo.loading = "eager";
          return logo.decode();
        })));
      await page.screenshot({ path: `${evidence}/${name}-${info.project.name}.png`, fullPage: true, animations: "disabled", scale: "css" });
    }
  }

  await page.goto("/en#hub");
  await expect(marquee(page).getByRole("listitem")).toHaveCount(14);
  if (evidence) {
    await marquee(page).getByRole("button", { name: "Pause sponsor marquee" }).click();
    await rail(page).evaluate((element) => { element.scrollLeft = 0; });
  }
  await capture("navigation-hub");
  await page.goto("/en/sponsors");
  const directory = page.getByRole("region", { name: "Our Sponsors", exact: true });
  await expect(directory.getByRole("heading", { level: 3 })).toHaveText(names);
  await expect(directory.getByRole("link", { name: "Visit IJM website" })).toHaveAttribute("href", "https://www.ijmnl.org/");
  await expect(directory.getByRole("link", { name: "Visit Helpside Audit & Risk website" })).toHaveCount(0);
  const helpside = directory.locator('[data-sponsor="helpside-audit-risk"]');
  await expect(helpside.getByText("Main sponsor", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /Email the sponsorship team/ })).toHaveAttribute("href", "mailto:sponsors@cobranova.nl");
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "Our Sponsors" })).toHaveCount(0);
  await capture("sponsors-page");

  await page.goto("/en/teams");
  const footer = page.getByRole("contentinfo").getByRole("region", { name: "Our Sponsors" });
  await expect(footer.getByRole("img")).toHaveCount(4);
  expect(errors).toEqual([]);
});

test("keeps the sponsor name and verified website action if a local image fails", async ({ page }) => {
  await page.route("**/images/sponsors/special-balls.webp", (request) => request.fulfill({ status: 404, body: "" }));
  await page.goto("/en/sponsors");
  const card = page.locator('[data-sponsor="special-balls"]');
  await expect(card.getByRole("heading", { name: "Special Balls" })).toBeVisible();
  await expect(card.locator('[data-fallback="true"]')).toContainText("Logo unavailable");
  await expect(card.getByRole("link", { name: "Visit Special Balls website" })).toHaveAttribute("href", "https://specialballs.com/");
});
