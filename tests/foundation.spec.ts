import { expect, test } from "@playwright/test";

test("chooses a language, remembers it and persists sound across visits", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { name: /kies je taal/i })).toBeVisible();
  await page.getByRole("link", { name: "English" }).click();
  await page.getByRole("button", { name: "Skip introduction" }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.getByRole("heading", { name: "More than a game." })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");

  const sound = page.getByRole("button", { name: "Sound preference" });
  await expect(sound).toHaveAttribute("aria-pressed", "true");
  await sound.click();
  await expect(sound).toHaveAttribute("aria-pressed", "false");
  await page.goto("/");
  await expect(page).toHaveURL(/\/en$/);
  await expect(sound).toHaveAttribute("aria-pressed", "false");

  await page.getByRole("link", { name: "Nederlands" }).click();
  await expect(page.getByRole("heading", { name: "Meer dan een spel." })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "nl");
  await expect(page.getByRole("button", { name: "Geluidsvoorkeur" })).toHaveAttribute("aria-pressed", "false");
  await page.goto("/");
  await expect(page).toHaveURL(/\/nl$/);
  expect(errors).toEqual([]);
});

const pages = [
  ["teams", "Teams", "teams", "Teams"],
  ["club", "About the Club", "club", "Over de Club"],
  ["coaches", "Coaches", "trainers", "Trainers"],
  ["news", "Club News", "nieuws", "Clubnieuws"],
  ["sponsors", "Sponsors", "sponsoren", "Sponsoren"],
  ["history", "Club History", "geschiedenis", "Clubgeschiedenis"],
  ["contact", "Contact & Facilities", "contact", "Contact & Accommodaties"],
] as const;

test("links to every section and preserves it when switching languages", async ({ page }) => {
  await page.goto("/en#hub");
  const navigation = page.getByRole("navigation", { name: "Explore CobraNova" });
  await expect(navigation.getByRole("link")).toHaveCount(7);

  for (const [enSlug, enTitle, nlSlug, nlTitle] of pages) {
    const directory = enSlug === "coaches";
    const sponsors = enSlug === "sponsors";
    await navigation.getByRole("link", { name: enTitle, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/en/${enSlug}$`));
    await expect(page.getByRole("heading", { level: 1, name: directory ? "Coaches & Board" : enTitle })).toBeVisible();
    await expect(page.getByRole("main").getByText(directory ? "Club directory · Website prototype"
      : sponsors ? "Club partnerships · Website prototype" : "Club information · Website prototype")).toBeVisible();

    await page.getByRole("link", { name: "Nederlands" }).click();
    await expect(page).toHaveURL(new RegExp(`/nl/${nlSlug}$`));
    await expect(page.getByRole("heading", { level: 1, name: directory ? "Trainers & Bestuur" : nlTitle })).toBeVisible();
    await expect(page.getByRole("main").getByText(directory ? "Cluboverzicht · Websiteprototype"
      : sponsors ? "Clubpartners · Websiteprototype" : "Clubinformatie · Websiteprototype")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);

    await page.getByRole("link", { name: "English" }).click();
    await expect(page).toHaveURL(new RegExp(`/en/${enSlug}$`));
    await page.getByRole("link", { name: "Back to the hub" }).click();
    await expect(page).toHaveURL(/\/en$/);
    await expect(navigation).toBeVisible();
  }
});

test("supports deep links, keyboard access and reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/nl/trainers");
  await expect(page.getByRole("heading", { name: "Trainers & Bestuur", level: 1 })).toBeVisible();

  await page.goto("/nl#hub");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Naar de inhoud" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  const court = page.locator(".court-lines");
  const initialTransform = await court.evaluate((element) => getComputedStyle(element).transform);
  await expect(court).toHaveCSS("transition-duration", "0s");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Word lid van CobraNova" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Wedstrijden", exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Teams", exact: true })).toBeFocused();
  await expect(court).toHaveCSS("transform", initialTransform);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/nl\/teams$/);
});
