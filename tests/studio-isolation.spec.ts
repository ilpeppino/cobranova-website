import { expect, test } from "@playwright/test";

test("keeps Studio inaccessible in the production hub and introduction", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en#hub");
  await expect(page.getByRole("heading", { name: "More than a game." })).toBeVisible();
  await page.keyboard.press("Alt+Shift+KeyS");
  await expect(page.locator("[data-cobranova-studio]")).toHaveCount(0);

  await page.getByRole("button", { name: "Replay introduction" }).click();
  await expect(page.getByRole("heading", { name: "It all starts here." })).toBeVisible();
  await page.keyboard.press("Alt+Shift+KeyS");
  await expect(page.getByRole("button", { name: /cobranova studio/i })).toHaveCount(0);
  await expect(page.locator("[data-cobranova-studio]")).toHaveCount(0);
  await expect(page.getByRole("slider", { name: "Transition progress" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Preview forward" })).toHaveCount(0);
  await expect(page.getByText("Basketball appearance", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Export appearance JSON" })).toHaveCount(0);
  await expect(page.getByText("Video Handoff", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Next catch frame" })).toHaveCount(0);
  await expect(page.locator("main.cinematic-stage[data-catch-aperture-debug]")).toHaveCount(0);
});
