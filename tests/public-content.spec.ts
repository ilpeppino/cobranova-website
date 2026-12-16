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
      if (section === "matches") {
        await expect(page.locator("#schedule [role=status]").first()).toHaveText(
          locale === "en" ? /Live NBB|Cached NBB|temporarily unavailable/ : /Live NBB|Opgeslagen NBB|tijdelijk niet beschikbaar/,
        );
      }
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
  await page.getByRole("link", { name: "View home fixtures" }).click();
  await expect(page).toHaveURL(/\/en\/matches\?side=home#schedule$/);
  await expect(page.getByRole("combobox", { name: "Home or away" })).toHaveValue("home");
});

for (const locale of ["en", "nl"] as const) {
  test(`connects ${locale} visitors to membership, safeguarding and club resources`, async ({ page }) => {
    const nl = locale === "nl";
    await page.goto(localizedPath(locale, "membership"));
    const main = page.getByRole("main");
    await expect(main.getByRole("link", { name: /Special Balls/ })).toHaveAttribute("href", "https://specialballs.com/cobranova-uniform");
    await expect(main.getByRole("link", { name: /registration agreement|inschrijfovereenkomst/i }))
      .toHaveAttribute("href", "https://cobranova.nl/algemene-voorwaarden/");
    await main.getByText(nl ? "Herinschrijven na opzegging" : "Re-registering after cancellation", { exact: true }).click();
    await expect(main.getByText(nl ? /vóór 1 september/ : /before 1 September/)).toBeVisible();
    await page.getByRole("contentinfo").getByRole("link", { name: nl ? "Documenten en downloads" : "Documents and downloads" }).click();
    await expect(page).toHaveURL(new RegExp(localizedPath(locale, "club") + "#documents$"));
    await expect(main.locator('#documents a[href$="Huishoudelijk-reglement-CobraNova.docx.pdf"]')).toBeVisible();
    await expect(main.locator('#safe-sport a[href$="Regeling-ongewenst-gedrag-CobraNova.pdf"]')).toBeVisible();
    await expect(main.locator('#privacy a[href="mailto:privacy@cobranova.nl"]')).toBeVisible();
    await expect(main.locator('#match-duties a[href="mailto:taken@cobranova.nl"]')).toBeVisible();
    for (const fine of ["€20", "€30", "€50"]) await expect(main.locator("#match-duties")).toContainText(fine);
    await page.goto(localizedPath(locale, "contact"));
    await expect(main.getByText("27376410", { exact: true })).toBeVisible();
    await expect(main.getByText("NL33 INGB 0003 5407 99")).toBeVisible();
    await page.goto(localizedPath(locale) + "#hub");
    for (const path of ["mascha-coach", "bart-du-chatenier"]) {
      await expect(main.locator(`a[href="https://cobranova.nl/onze-vereniging/${path}/"]`)).toBeVisible();
    }
  });
}
