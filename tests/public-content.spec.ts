import { mkdir } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { localizedPath, sectionOrder } from "../src/i18n/routes";

const capture = process.env.COBRANOVA_PUBLIC_SCREENSHOTS;

for (const locale of ["en", "nl"] as const) {
  for (const section of [undefined, ...sectionOrder]) {
    const route = localizedPath(locale, section);
    test(`reviews public route ${route}`, async ({ page }, info) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
      const response = await page.goto(section ? route : route + "#hub");
      expect(response?.ok()).toBe(true);
      await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page).toHaveURL(new RegExp(route + "$"));
      await page.getByRole("main").locator("img").evaluateAll(async (images) => {
        await Promise.all(images.map(async (element) => {
          const image = element as HTMLImageElement;
          image.loading = "eager";
          await image.decode();
        }));
      });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
      expect(errors).toEqual([]);

      if (capture) {
        await mkdir(`${capture}/${info.project.name}`, { recursive: true });
        await page.screenshot({ path: `${capture}/${info.project.name}/${locale}-${section ?? "home"}.png`, fullPage: true, animations: "disabled" });
      }
      if (!section) return;
      await page.getByRole("link", { name: locale === "en" ? "Back to the hub" : "Terug naar het overzicht" }).click();
      await expect(page).toHaveURL(new RegExp(`/${locale}$`));
      await expect(page.locator("main.hub")).toBeVisible();
      await expect(page.locator(".cinematic-stage:visible, .cinematic-pending:visible")).toHaveCount(0);
    });
  }
}

test("captures the public language chooser", async ({ page }, info) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "English" })).toBeVisible();
  if (!capture) return;
  await mkdir(`${capture}/${info.project.name}`, { recursive: true });
  await page.screenshot({ path: `${capture}/${info.project.name}/entry.png`, fullPage: true, animations: "disabled" });
});

test("shows current fees, official forms, training courts and the confirmed V14-1 coach", async ({ page }) => {
  await page.goto("/en#hub");
  await page.getByRole("main").getByRole("link", { name: "Join CobraNova", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/membership$/);
  await expect(page.getByRole("heading", { name: "2026–2027 membership fees" })).toBeVisible();
  const fees = page.getByRole("table");
  await expect(fees.getByRole("row")).toHaveCount(13);
  await expect(fees.getByRole("row", { name: /U14/ })).toContainText("434.00");
  await expect(fees).not.toContainText("420.00");
  await expect(page.getByRole("link", { name: /Request a trial/ })).toHaveAttribute("href", "https://cobranova.nl/proeftraining/");
  await expect(page.getByRole("link", { name: /^Register/ })).toHaveAttribute("href", "https://cobranova.nl/inschrijven/");
  await expect(page.locator("main form")).toHaveCount(0);
  await page.getByRole("link", { name: "Nederlands" }).click();
  await expect(page).toHaveURL(/\/nl\/lidmaatschap$/);
  await page.goto("/en/teams");
  await expect(page.getByRole("region", { name: "Monday" }).getByText("Court 3 · V14-1", { exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: "Thursday" }).getByText("Court 1 · M18-1 · starts 18:00")).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: /V14-1.*Giuseppe Tempone/ })).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: /X12-1.*Giuseppe Tempone/ })).toHaveCount(0);
  await page.goto("/en/matches");
  await expect(page.getByRole("link", { name: "Home games on the club website" }))
    .toHaveAttribute("href", "https://cobranova.nl/wedstrijden/");
});
