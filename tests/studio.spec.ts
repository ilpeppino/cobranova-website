import { readFile } from "node:fs/promises";
import { expect, test, type Locator, type Page } from "@playwright/test";

const studio = (page: Page) => page.getByRole("complementary", { name: "CobraNova Studio" });
const stage = (page: Page) => page.locator("main.cinematic-stage");

async function section(panel: Locator, name: string) {
  const summary = panel.locator("summary").filter({ hasText: new RegExp(`^${name}$`) });
  await summary.click();
}

async function changeRange(range: Locator, value: string) {
  await range.fill(value);
  await expect(range).toHaveValue(value);
}

test("opens and closes with the launcher, escape and keyboard shortcut", async ({ page }) => {
  await page.goto("/nl");
  const launch = page.getByRole("button", { name: "CobraNova Studio openen" });
  await expect(launch).toHaveAttribute("aria-expanded", "false");
  await launch.click();
  await expect(studio(page)).toBeVisible();
  await expect(studio(page).getByRole("heading")).toBeFocused();
  const panelBox = await studio(page).boundingBox();
  const viewport = page.viewportSize()!;
  expect(panelBox).not.toBeNull();
  expect(panelBox!.x + panelBox!.width).toBeLessThanOrEqual(viewport.width);
  expect(panelBox!.height).toBeLessThan(viewport.height * 0.8);
  await page.keyboard.press("Escape");
  await expect(studio(page)).toHaveCount(0);
  await expect(launch).toBeFocused();
  await page.keyboard.press("Alt+Shift+KeyS");
  await expect(studio(page)).toBeVisible();
  await studio(page).getByRole("button", { name: "CobraNova Studio sluiten" }).click();
  await expect(studio(page)).toHaveCount(0);
});

test("changes scene, player and renderer quality through the active runtime", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("button", { name: "Open CobraNova Studio" }).click();
  const panel = studio(page);
  await section(panel, "Player selection");
  await panel.getByLabel("Player variant").selectOption("adult-female");
  await section(panel, "Timeline");
  await changeRange(panel.getByLabel("Transition duration"), "0.15");
  await panel.getByLabel("Scene", { exact: true }).selectOption("shot");
  await expect(stage(page)).toHaveAttribute("data-scene", "shot");
  await expect(stage(page)).toHaveAttribute("data-player", "adult-female");
  await panel.getByRole("button", { name: "Replay introduction" }).click();
  await expect(stage(page)).toHaveAttribute("data-asset-status", "ready", { timeout: 20_000 });
  await expect(stage(page).locator("canvas")).toBeVisible();
  await section(panel, "Lighting and environment");
  await changeRange(panel.getByLabel("Lighting intensity"), "35");
  await section(panel, "Assets and diagnostics");
  await expect(panel.locator("dd").filter({ hasText: /^Available$/ })).toBeVisible();
  await expect(panel.locator("dd").filter({ hasText: /^Adult female$/ })).toBeVisible();
  const fps = panel.locator("dl > div").filter({ has: page.getByText("Frame-rate estimate", { exact: true }) });
  await expect(fps.locator("dd")).toHaveText(/^\d+$/);
  await section(panel, "The Shot");
  const shot = panel.locator("li").filter({ hasText: "/videos/03-shot-adult-female-mobile.mp4" });
  await expect(shot.locator('[data-status="missing"]')).toBeVisible();
  const storyboard = panel.locator("li").filter({ hasText: "/images/court/shot-study.webp" });
  await expect(storyboard.locator('[data-status="placeholder"]')).toBeVisible();
  await section(panel, "Performance");
  await panel.getByLabel("Rendering quality", { exact: true }).selectOption("static");
  await expect(stage(page).locator("canvas")).toHaveCount(0);
  await expect(stage(page).getByText("Static ball study")).toBeVisible();
  await panel.getByLabel("Rendering quality", { exact: true }).selectOption("lite");
  await expect(stage(page)).toHaveAttribute("data-asset-status", "ready");
  await expect(panel.locator("dd").filter({ hasText: /^Lite$/ })).toBeVisible();
  await panel.getByRole("button", { name: "Skip introduction" }).click();
  await expect(page.getByRole("heading", { name: "More than a game." })).toBeVisible();
});

test("persists presets and settings, round-trips JSON, rejects invalid imports and resets", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("button", { name: "Open CobraNova Studio" }).click();
  let panel = studio(page);
  await section(panel, "Basketball");
  await changeRange(panel.getByLabel("Rotation speed"), "73");
  await section(panel, "Presets");
  await panel.getByLabel("Preset name").fill("Board review");
  await panel.getByRole("button", { name: "Save preset" }).click();
  await expect(panel.getByText("Preset saved.")).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: "Open CobraNova Studio" }).click();
  panel = studio(page);
  await section(panel, "Basketball");
  await expect(panel.getByLabel("Rotation speed")).toHaveValue("73");
  await section(panel, "Presets");
  await panel.getByRole("button", { name: "Reset defaults" }).click();
  await expect(panel.getByLabel("Rotation speed")).toHaveValue("30");

  const presets = panel.getByLabel("Choose preset");
  await presets.selectOption("Board review");
  await panel.getByRole("button", { name: "Load preset" }).click();
  await expect(panel.getByLabel("Rotation speed")).toHaveValue("73");

  const downloaded = page.waitForEvent("download");
  await panel.getByRole("button", { name: "Export JSON" }).click();
  const download = await downloaded;
  const bytes = await readFile(await download.path());
  const exported = JSON.parse(bytes.toString());
  expect(download.suggestedFilename()).toBe("cobranova-studio.json");
  expect(exported.settings.rotation).toBe(73);

  await panel.getByRole("button", { name: "Reset defaults" }).click();
  const input = panel.getByLabel("Import JSON");
  await input.setInputFiles({ name: "studio.json", mimeType: "application/json", buffer: bytes });
  await expect(panel.getByText("Configuration imported.")).toBeVisible();
  await expect(panel.getByLabel("Rotation speed")).toHaveValue("73");

  for (const invalid of [
    { ...exported, version: 2 },
    { ...exported, settings: { ...exported.settings, rotation: 101 } },
    { ...exported, settings: { ...exported.settings, fake: true } },
  ]) {
    await input.setInputFiles({ name: "invalid.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(invalid)) });
    await expect(panel.getByText(/Invalid or incompatible configuration/)).toBeVisible();
    await expect(panel.getByLabel("Rotation speed")).toHaveValue("73");
  }

  await panel.getByRole("button", { name: "Delete preset" }).click();
  await expect(presets.locator("option", { hasText: "Board review" })).toHaveCount(0);
  await presets.selectOption("Mobile Performance");
  await panel.getByRole("button", { name: "Load preset" }).click();
  await section(panel, "Performance");
  await expect(panel.getByLabel("Rendering quality")).toHaveValue("lite");
});

test("keeps visitor mute separate and reports missing audio without initializing playback", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const requests: string[] = [];
  const errors: string[] = [];
  page.on("request", (request) => { if (new URL(request.url()).pathname.startsWith("/audio/")) requests.push(request.url()); });
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.addInitScript(() => {
    const Original = window.AudioContext;
    window.AudioContext = class extends Original {
      constructor() {
        super();
        document.documentElement.dataset.audioInitialized = "true";
      }
    };
  });

  await page.goto("/en");
  await page.getByRole("button", { name: "Open CobraNova Studio" }).click();
  const panel = studio(page);
  await section(panel, "Audio");
  await changeRange(panel.getByLabel("Audio volume"), "0.3");
  await section(panel, "Assets and diagnostics");
  const metrics = panel.locator("dl");
  await expect(metrics.locator("div").filter({ has: page.getByText("Audio status", { exact: true }) })).toContainText("Missing");
  const audioInventory = panel.locator("details details").filter({ has: page.locator("summary").filter({ hasText: /^Audio files$/ }) });
  await audioInventory.locator("summary").click();
  await expect(audioInventory.locator('[data-status="missing"]')).toHaveCount(5);
  await expect(audioInventory.getByText("/audio/basketball-bounce.m4a")).toBeVisible();
  await page.getByRole("button", { name: "Sound preference" }).click();
  await expect(page.getByRole("button", { name: "Sound preference" })).toHaveAttribute("aria-pressed", "false");

  await page.reload();
  await expect(page.getByRole("button", { name: "Sound preference" })).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "Open CobraNova Studio" }).click();
  await section(studio(page), "Audio");
  await expect(studio(page).getByLabel("Audio volume")).toHaveValue("0.3");
  await expect(studio(page).getByLabel("Studio audio enabled")).toBeChecked();
  await studio(page).getByRole("button", { name: "Close CobraNova Studio" }).click();
  await page.getByRole("button", { name: "Replay introduction" }).click();
  await expect(stage(page)).toHaveAttribute("data-scene", "ball");
  await expect(page.locator("html")).not.toHaveAttribute("data-audio-initialized");
  expect(requests).toEqual([]);
  expect(errors).toEqual([]);
});
