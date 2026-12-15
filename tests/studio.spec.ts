import { mkdir, readFile, writeFile } from "node:fs/promises";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { catchMotionDefaults } from "../src/config/cinematic";
import { catchEntryBall, catchFrameAt, catchHandoffDefaults } from "../src/config/catch-handoff";

const studio = (page: Page) => page.getByRole("complementary", { name: "CobraNova Studio" });
const stage = (page: Page) => page.locator("main.cinematic-stage");

const appearanceReview = process.env.COBRANOVA_APPEARANCE_REVIEW;
if (appearanceReview === "before" || appearanceReview === "after") {
  test("captures comparable ball appearance references", async ({ page }, info) => {
    await page.goto("/en#hub");
    await page.getByRole("button", { name: "Open CobraNova Studio" }).click();
    const panel = studio(page);
    await section(panel, "Ball-to-catch transition");
    const canvas = stage(page).locator("canvas");
    for (const percent of [0, 50]) {
      await panel.getByRole("group", { name: "Frame shortcuts" }).getByRole("button", { name: `${percent}%`, exact: true }).click();
      await expect(canvas).toHaveAttribute("data-catch-pose", new RegExp(`"progress":${percent / 100},`), { timeout: 15_000 });
      await panel.getByRole("button", { name: "Clean preview" }).click();
      await stage(page).screenshot({ path: `/tmp/cobranova-0.5A.2-${appearanceReview}-${info.project.name}-${percent}.png` });
      await page.keyboard.press("Escape");
    }
  });
}

async function section(panel: Locator, name: string) {
  const summary = panel.locator("summary").filter({ hasText: new RegExp(`^${name}$`) });
  await summary.click();
}

async function changeRange(range: Locator, value: string) {
  await range.fill(value);
  await expect(range).toHaveValue(value);
}

test("opens and closes with the launcher, escape and keyboard shortcut", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  const response = await page.goto("/nl#hub");
  expect(await response?.text()).not.toContain('data-cobranova-studio=""');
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
  expect(errors).toEqual([]);
});

test("changes scene, player and renderer quality through the active runtime", async ({ page }) => {
  await page.goto("/en#hub");
  await page.getByRole("button", { name: "Open CobraNova Studio" }).click();
  const panel = studio(page);
  await section(panel, "Player selection");
  await expect(panel.getByText("Adult female · Cinematic media missing", { exact: true })).toBeVisible();
  await expect(panel.getByText("Adult male · Available", { exact: true })).toBeVisible();
  await expect(panel.locator('img[src*="/images/players/"]')).toHaveCount(4);
  await panel.getByLabel("Player variant").selectOption("adult-female");
  await section(panel, "Timeline");
  await changeRange(panel.getByLabel("Transition duration"), "0.15");
  await panel.getByLabel("Scene", { exact: true }).selectOption("shot");
  await expect(stage(page)).toHaveAttribute("data-scene", "shot");
  await expect(stage(page)).toHaveAttribute("data-player", "adult-female");
  await expect(stage(page).getByText("Storyboard placeholder")).toBeVisible();
  await expect(stage(page).locator("video")).toHaveCount(0);
  await panel.getByRole("button", { name: "Replay introduction" }).click();
  await expect(stage(page)).toHaveAttribute("data-asset-status", "ready", { timeout: 20_000 });
  const canvas = stage(page).locator("canvas");
  await expect(canvas).toBeVisible();
  await canvas.evaluate((element) => { element.dataset.testContinuity = "original"; });
  await panel.getByLabel("Scene", { exact: true }).selectOption("player");
  await expect(stage(page).getByText("Storyboard placeholder")).toBeVisible();
  await expect(canvas).toBeHidden();
  await expect(canvas).toHaveAttribute("data-test-continuity", "original");
  await panel.getByLabel("Scene", { exact: true }).selectOption("ball");
  await expect(canvas).toBeVisible();
  await expect(canvas).toHaveAttribute("data-test-continuity", "original");
  await expect(stage(page).locator(".ball-still")).toHaveCount(0);
  await section(panel, "Lighting and environment");
  await changeRange(panel.getByLabel("Lighting intensity", { exact: true }), "35");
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
  await panel.getByLabel("Scene", { exact: true }).selectOption("score");
  await expect(stage(page)).toHaveAttribute("data-scene", "score");
  await expect(panel.locator("dd").filter({ hasText: /\/videos\/04-score-.*\.mp4/ })).toBeVisible();
  const duration = panel.locator("dl > div").filter({ has: page.getByText("Video duration", { exact: true }) });
  await expect(duration.locator("dd")).toHaveText(/^\d+\.\d+ s$/);
  await panel.getByRole("button", { name: "Skip introduction" }).click();
  await expect(page.getByRole("heading", { name: "More than a game." })).toBeVisible();
});

test("persists presets and settings, round-trips JSON, rejects invalid imports and resets", async ({ page }) => {
  await page.goto("/en#hub");
  await page.getByRole("button", { name: "Open CobraNova Studio" }).click();
  let panel = studio(page);
  await section(panel, "Basketball");
  await changeRange(panel.getByLabel("Rotation speed"), "73");
  await section(panel, "Presets");
  await panel.getByLabel("Preset name", { exact: true }).fill("Board review");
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
  await page.getByRole("button", { name: "Skip introduction" }).click();
  await expect(page.getByRole("button", { name: "Replay introduction" })).toBeVisible();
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

test("exposes the opening transition controls and preview toggle in Studio", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("/en#hub");
  await page.getByRole("button", { name: "Open CobraNova Studio" }).click();
  const panel = studio(page);
  await section(panel, "Ball-to-catch transition");
  await changeRange(panel.getByLabel("Arc lift"), "1.25");
  await changeRange(panel.getByLabel("Catch target X"), "1.8");
  await changeRange(panel.getByLabel("Camera tracking"), "0.55");
  await section(panel, "Video Handoff");
  await changeRange(panel.getByLabel("Handoff progress"), "0.7");
  await panel.getByLabel("Show trajectory and catch target").check();
  await expect(panel.getByLabel("Show trajectory and catch target")).toBeChecked();
  await panel.getByRole("button", { name: "Reset catch transition" }).click();
  await expect(panel.getByLabel("Handoff progress")).toHaveValue("0.8");
  await panel.getByRole("button", { name: "Close CobraNova Studio" }).click();
  await page.getByRole("button", { name: "Replay introduction" }).click();
  await expect(stage(page)).toHaveAttribute("data-asset-status", "ready", { timeout: 15_000 });
  await expect(stage(page).locator("canvas")).toBeVisible();
  expect(errors).toEqual([]);
});

test("scrubs, plays and edits the physical catch without moving the page", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("/en#hub");
  await page.getByRole("button", { name: "Open CobraNova Studio" }).click();
  const panel = studio(page);
  await section(panel, "Ball-to-catch transition");
  const scrub = panel.getByLabel("Transition progress");
  const canvas = stage(page).locator("canvas");
  type Pose = { progress: number; ball: number[]; camera: number[]; screen: number[]; rotation: number };
  const pose = async (): Promise<Pose> => JSON.parse(await canvas.getAttribute("data-catch-pose") ?? "{}");
  async function inspect(progress: number) {
    await changeRange(scrub, String(progress));
    await expect.poll(async () => (await pose()).progress).toBe(progress);
    return pose();
  }

  await inspect(0.5);
  await expect(stage(page).getByText("Catch composition study")).toBeVisible({ timeout: 15_000 });
  await expect(scrub).toBeFocused();
  await canvas.evaluate((element) => { element.dataset.testContinuity = "original"; });
  const start = await inspect(0);
  expect(start.ball).toEqual([0, 0, 0]);
  await changeRange(panel.getByLabel("Start X", { exact: true }), "0.24");
  await expect.poll(async () => (await pose()).ball[0]).toBe(0.24);
  const midpoint = await inspect(0.45);
  expect(midpoint.ball[2]).toBeLessThan(0);
  expect(midpoint.rotation).toBeGreaterThan(start.rotation);
  await changeRange(panel.getByLabel("Camera tracking"), "0.8");
  await expect.poll(async () => (await pose()).camera[0]).not.toBe(midpoint.camera[0]);
  await changeRange(panel.getByLabel("Camera tracking"), String(catchMotionDefaults.cameraTracking));

  const end = await inspect(catchMotionDefaults.handoff);
  expect(end.ball).toEqual([catchMotionDefaults.targetX, catchMotionDefaults.targetY, catchMotionDefaults.targetZ]);
  const crop = await stage(page).locator(".catch-reference-frame").boundingBox();
  const viewport = await canvas.boundingBox();
  const catchPosterBall = catchEntryBall(catchHandoffDefaults.entryFrame);
  expect(crop!.x + crop!.width * catchPosterBall.x).toBeCloseTo(viewport!.x + viewport!.width * (end.screen[0] + 1) / 2, 0);
  expect(crop!.y + crop!.height * catchPosterBall.y).toBeCloseTo(viewport!.y + viewport!.height * (1 - end.screen[1]) / 2, 0);
  await expect(stage(page)).toHaveAttribute("data-catch-renderer", "video");
  await inspect(0.79);
  await expect(stage(page).locator(".catch-shared-media")).toHaveAttribute("data-presenting", "false");
  await expect(stage(page).locator(".catch-plate-image")).toHaveAttribute("src", /-anticipation\.webp$/);

  await inspect(1);
  await expect(stage(page).locator(".cinematic-ball-layer")).toBeHidden();
  await expect(stage(page).locator(".catch-shared-media")).toBeVisible();
  expect(await inspect(0.45)).toEqual(midpoint);
  await panel.getByRole("button", { name: "Preview forward" }).click();
  await panel.getByRole("button", { name: "Pause preview" }).click();
  const stopped = await scrub.inputValue();
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await expect(scrub).toHaveValue(stopped);
  await panel.getByRole("button", { name: "Preview reverse" }).click();
  await expect(scrub).toHaveValue("0");
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await expect(canvas).toHaveAttribute("data-test-continuity", "original");

  const downloadEvent = page.waitForEvent("download");
  await panel.getByRole("button", { name: "Export transition JSON" }).click();
  const exported = JSON.parse(await readFile((await (await downloadEvent).path())!, "utf8"));
  expect(exported.settings.startX).toBe(0.24);
  const file = panel.getByLabel("Import transition JSON");
  async function upload(value: object) {
    await file.setInputFiles({ name: "transition.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(value)) });
  }
  await upload({ ...exported, settings: { ...exported.settings, handoff: 2 } });
  await expect(panel.getByText("Invalid or incompatible transition configuration.")).toBeVisible();
  await expect(panel.getByLabel("Handoff progress")).toHaveValue("0.8");
  await upload({ ...exported, settings: { ...exported.settings, startX: -0.3, duration: 0.4 } });
  await expect(panel.getByText("Transition configuration imported.")).toBeVisible();
  await expect(panel.getByLabel("Start X", { exact: true })).toHaveValue("-0.3");
  await expect(panel.getByLabel("Catch duration")).toHaveValue("0.4");
  await panel.getByRole("button", { name: "Reset catch transition" }).click();
  await expect(panel.getByLabel("Start X", { exact: true })).toHaveValue("0");
  await panel.getByRole("button", { name: "Return to scroll" }).click();
  await expect(panel.getByRole("button", { name: "Pause preview" })).toBeDisabled();
  expect(errors).toEqual([]);
});

test("applies Final Pilot 04 and preserves the approved ball composition through handoff", async ({ page }) => {
  await page.goto("/en#hub");
  await page.getByRole("button", { name: "Replay introduction" }).click();
  await page.getByRole("button", { name: "Open CobraNova Studio" }).click();
  const panel = studio(page);
  await section(panel, "Ball-to-catch transition");
  await panel.getByRole("button", { name: "Cinematic Catch — Final Pilot 04" }).click();
  await expect(panel.getByRole("button", { name: "Cinematic Catch — Final Pilot 03" })).toBeVisible();
  await expect(panel.getByLabel("Handoff progress", { exact: true })).toHaveValue("0.85");
  await expect(panel.getByLabel("Catch duration")).toHaveValue("3");
  await expect(panel.getByLabel("Catch title begins appearing")).toHaveValue("0.86");
  await expect(panel.getByLabel("Ball release and video reveal offset")).toHaveValue("-0.07");
  const expected = JSON.parse(await readFile("docs/catch-handoff.final-pilot-04.json", "utf8"));
  const download = page.waitForEvent("download");
  await panel.getByRole("button", { name: "Export transition JSON" }).click();
  expect(JSON.parse(await readFile((await (await download).path())!, "utf8"))).toEqual(expected);
  await section(panel, "Video Handoff");
  await expect(panel.getByLabel("Video entry time")).toHaveValue("26");
  await expect(panel.getByLabel("Video exit time")).toHaveValue("96");
  await expect(panel.getByLabel("Media alignment X")).toHaveValue("0");
  await expect(panel.getByLabel("Media alignment Y")).toHaveValue("0");
  await expect(panel.getByLabel("Media scale")).toHaveValue("1");

  const canvas = stage(page).locator("canvas");
  const progress = panel.getByLabel("Transition progress");
  type Pose = { progress: number; ball: number[]; camera: number[]; screen: number[] };
  async function inspect(value: number) {
    await changeRange(progress, String(value));
    await expect.poll(async () => JSON.parse(await canvas.getAttribute("data-catch-pose") ?? "{}").progress).toBe(value);
    return JSON.parse(await canvas.getAttribute("data-catch-pose") ?? "{}") as Pose;
  }

  const early = await inspect(0.65);
  const approach = await inspect(0.77);
  expect(Math.hypot(...early.ball.map((coordinate, index) => coordinate - approach.ball[index]))).toBeGreaterThan(0.05);
  expect(Math.hypot(early.screen[0] - approach.screen[0], early.screen[1] - approach.screen[1])).toBeLessThan(0.02);
  const apparentScale = (pose: Pose) => {
    const distance = Math.hypot(...pose.camera.map((coordinate, index) => coordinate - pose.ball[index]));
    return 1 / (distance * Math.tan(37 * Math.PI / 360));
  };
  expect(apparentScale(early)).toBeCloseTo(apparentScale(approach), 2);
  await expect(stage(page).locator(".catch-shared-media")).toHaveAttribute("data-presenting", "false");
  await expect(stage(page).locator(".cinematic-ball-layer")).toBeVisible();

  await inspect(0.78);
  await expect(stage(page).locator(".catch-shared-media")).toHaveAttribute("data-presenting", "true");
  await expect(stage(page).locator(".cinematic-ball-layer")).toBeHidden();
  await inspect(0.77);
  await expect(stage(page).locator(".catch-shared-media")).toHaveAttribute("data-presenting", "false");
  await expect(stage(page).locator(".cinematic-ball-layer")).toBeVisible();
  expect(await inspect(0.65)).toEqual(early);
  await expect(panel.getByLabel("Video entry time")).toHaveValue("26");
  await expect(panel.getByLabel("Video exit time")).toHaveValue("96");
  if (process.env.COBRANOVA_FINAL_CATCH_REVIEW) {
    const dir = "/tmp/cobranova-0.5A.7-corrective";
    await mkdir(dir, { recursive: true });
    for (const point of [0.65, 0.77, 0.779, 0.78]) {
      await inspect(point);
      await panel.getByRole("button", { name: "Clean preview" }).click();
      await stage(page).screenshot({ path: `${dir}/${page.viewportSize()?.width === 412 ? "mobile" : "desktop"}-${point.toFixed(3)}.png` });
      await page.keyboard.press("Escape");
    }
  }
});

test("calibrates a single catch handoff and inspects exact video frames", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("/en#hub");
  await page.getByRole("button", { name: "Open CobraNova Studio" }).click();
  const panel = studio(page);
  await section(panel, "Ball-to-catch transition");
  await section(panel, "Video Handoff");
  const upload = panel.getByLabel("Import transition JSON");
  const recommended = JSON.parse(await readFile("docs/catch-handoff.experimental.json", "utf8"));
  const legacy = { ...recommended.settings };
  delete legacy.video;
  delete legacy.titles;
  await upload.setInputFiles({ name: "legacy.json", mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ ...recommended, version: 1, settings: legacy })) });
  await expect(panel.getByText("Transition configuration imported.")).toBeVisible();
  await expect(panel.getByLabel("Handoff progress", { exact: true })).toHaveValue("0.85");
  await expect(panel.getByLabel("Ball release and video reveal offset")).toHaveValue("0");
  await upload.setInputFiles("docs/catch-handoff.experimental.json");
  await expect(panel.getByLabel("Ball release and video reveal offset")).toHaveValue("-0.07");

  const scene = stage(page);
  const slider = panel.getByLabel("Transition progress");
  const ball = scene.locator(".cinematic-ball-layer");
  const movie = scene.locator("video");
  const plate = scene.locator(".catch-reference");
  const canvas = scene.locator("canvas");
  const frame = () => movie.evaluate((element: HTMLVideoElement) => element.seeking ? -1 : Math.floor(element.currentTime * 24));
  async function capture(label: string) {
    if (!process.env.COBRANOVA_CATCH_REVIEW) return;
    await panel.getByRole("button", { name: "Clean preview" }).click();
    await scene.screenshot({ path: `/tmp/cobranova-0.5A.5/${info.project.name}-${label}.png` });
    await page.keyboard.press("Escape");
  }
  await changeRange(slider, "0.778");
  await expect(ball).toBeVisible();
  await expect(plate).toBeVisible();
  await expect(movie).toHaveCSS("opacity", "0");
  await expect.poll(frame).toBe(26);
  await canvas.evaluate((element) => { element.dataset.testContinuity = "retained"; });
  await capture("before");

  await changeRange(slider, "0.78");
  await expect(scene).toHaveAttribute("data-catch-renderer", "video");
  await expect(ball).toBeHidden();
  await expect(plate).toHaveAttribute("data-presenting", "true");
  await expect(scene.locator(".catch-plate-image")).toHaveCSS("opacity", "0");
  await expect(movie).toBeVisible();
  await expect.poll(frame).toBe(26);
  await capture("handoff");
  await panel.getByRole("button", { name: "Next catch frame" }).click();
  await expect.poll(frame).toBe(27);
  await capture("after");
  await panel.getByRole("button", { name: "Previous catch frame" }).click();
  await expect.poll(frame).toBe(26);

  await changeRange(slider, "0.94");
  await changeRange(slider, "0.645");
  await changeRange(slider, "0.869");
  await expect.poll(frame).toBe(catchFrameAt(0.869, 0.78, catchHandoffDefaults));
  await expect(movie).toBeVisible();
  expect(await movie.evaluate((element: HTMLVideoElement) => element.paused)).toBe(true);
  await changeRange(slider, "1");
  await expect.poll(frame).toBe(96);
  await capture("possession");
  await changeRange(slider, "0.74");
  await expect(ball).toBeVisible();
  await expect(movie).toHaveCSS("opacity", "0");
  await expect(canvas).toHaveAttribute("data-test-continuity", "retained");
  expect(await page.evaluate(() => window.scrollY)).toBe(0);

  const share = page.waitForEvent("download");
  await panel.getByRole("button", { name: "Export transition JSON" }).click();
  expect(JSON.parse(await readFile((await (await share).path())!, "utf8"))).toEqual(recommended);
  const invalid = { ...recommended, settings: { ...recommended.settings, video: { ...recommended.settings.video, entryFrame: 26.5 } } };
  await upload.setInputFiles({ name: "invalid.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(invalid)) });
  await expect(panel.getByText("Invalid or incompatible transition configuration.")).toBeVisible();
  await expect(panel.getByLabel("Video entry time")).toHaveValue("26");
  expect(errors).toEqual([]);
});

test("keeps one shared media aperture aligned at both handoffs on desktop and mobile", async ({ page }, info) => {
  await page.goto("/en#hub");
  await page.getByRole("button", { name: "Replay introduction" }).click();
  await page.getByRole("button", { name: "Open CobraNova Studio" }).click();
  const panel = studio(page);
  await section(panel, "Ball-to-catch transition");
  await section(panel, "Video Handoff");
  const progress = panel.getByLabel("Transition progress");
  const handoff = panel.getByLabel("Handoff progress", { exact: true });
  const offset = panel.getByLabel("Ball release and video reveal offset");
  const scale = panel.getByLabel("Media scale");
  const alignX = panel.getByLabel("Media alignment X");
  const alignY = panel.getByLabel("Media alignment Y");
  const scene = stage(page);
  const media = scene.locator(".catch-shared-media");
  const ball = scene.locator(".cinematic-ball-layer");
  const movie = scene.locator(".catch-video-image");
  const canvas = scene.locator("canvas");
  const apertureOutline = panel.getByLabel("Show media aperture outline");
  await apertureOutline.check();
  await expect(scene).toHaveAttribute("data-catch-aperture-debug", "true");
  await expect(scene.locator(".catch-shared-frame")).toHaveCSS("outline-style", "solid");
  await apertureOutline.uncheck();
  await expect(canvas).toBeVisible({ timeout: 15_000 });
  await canvas.evaluate((element) => { element.dataset.testContinuity = "persistent"; });
  const pointValue = (point: number) => String(Number(point.toFixed(3)));

  async function measure() {
    return scene.evaluate((element) => {
      const read = (selector: string) => {
        const node = element.querySelector<HTMLElement>(selector)!;
        const rect = node.getBoundingClientRect();
        const style = getComputedStyle(node);
        return { x: rect.x, y: rect.y, width: rect.width, height: rect.height,
          objectFit: style.objectFit, objectPosition: style.objectPosition, transform: style.transform,
          transformOrigin: style.transformOrigin };
      };
      return { plate: read(".catch-plate-image"), video: read(".catch-video-image"), frame: read(".catch-shared-frame"),
        container: read(".catch-shared-media") };
    });
  }
  async function measurePreviousVideoFrame() {
    return scene.evaluate((element) => {
      const style = document.createElement("style");
      style.textContent = `.legacy-catch-video-frame { --catch-frame-width: calc(min(100cqw, calc(100cqh * 16 / 9)) * var(--catch-media-scale, 1)); position:absolute; inset:auto; left:calc((100cqw - var(--catch-frame-width)) * var(--catch-media-x, .5)); top:calc((100cqh - var(--catch-frame-width) * 9 / 16) * var(--catch-media-y, .5)); width:var(--catch-frame-width); aspect-ratio:16/9; visibility:hidden } @media (max-aspect-ratio:4/3) { .legacy-catch-video-frame { bottom:12% } }`;
      document.head.append(style);
      const host = element.querySelector<HTMLElement>(".catch-shared-media")!;
      const oldFrame = document.createElement("div");
      oldFrame.className = "cinematic-video legacy-catch-video-frame";
      host.append(oldFrame);
      const bounds = oldFrame.getBoundingClientRect();
      const rect = { x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height };
      oldFrame.remove();
      style.remove();
      return rect;
    });
  }

  const records: unknown[] = [];
  for (const cut of [0.63, 0.78]) {
    await changeRange(handoff, cut === 0.63 ? "0.63" : "0.85");
    await changeRange(offset, cut === 0.63 ? "0" : "-0.07");
    for (const value of ["0.8", "0.9", "1"]) {
      await changeRange(scale, value);
      await changeRange(alignX, "0.24");
      await changeRange(alignY, "-0.18");
      const before = cut - 0.001;
      await changeRange(progress, pointValue(before));
      await expect(media).toHaveAttribute("data-presenting", "false");
      await expect(ball).toBeVisible();
      const beforeGeometry = await measure();
      const previousFrame = value === "0.9" ? await measurePreviousVideoFrame() : null;
      await changeRange(progress, pointValue(cut));
      await expect(media).toHaveAttribute("data-presenting", "true", { timeout: 15_000 });
      await expect(ball).toBeHidden();
      await expect(movie).toHaveCSS("opacity", "1");
      const atGeometry = await measure();
      await changeRange(progress, pointValue(cut + 0.001));
      const afterGeometry = await measure();
      expect(atGeometry.plate).toEqual(atGeometry.video);
      expect(beforeGeometry.plate).toEqual(beforeGeometry.video);
      expect(afterGeometry.plate).toEqual(afterGeometry.video);
      expect(atGeometry.frame).toEqual(beforeGeometry.frame);
      expect(afterGeometry.frame).toEqual(beforeGeometry.frame);
      expect(atGeometry.frame.width).toBeCloseTo(beforeGeometry.frame.width, 4);
      expect(atGeometry.frame.height).toBeCloseTo(beforeGeometry.frame.height, 4);
      expect(atGeometry.frame.width / Math.min(atGeometry.container.width, atGeometry.container.height * 16 / 9))
        .toBeCloseTo(Number(value), 3);
      expect(atGeometry.plate.objectFit).toBe("cover");
      expect(atGeometry.video.objectFit).toBe("cover");
      records.push({ cut, scale: value, previousVideoFrame: previousFrame, before: beforeGeometry, at: atGeometry, after: afterGeometry });

      if (value === "0.9" && process.env.COBRANOVA_FRAMING_REVIEW) {
        const dir = "/tmp/cobranova-0.5A.6";
        await mkdir(dir, { recursive: true });
        for (const [label, point] of [["before", before], ["handoff", cut], ["after", cut + 0.001]] as const) {
          await changeRange(progress, pointValue(point));
          await expect(media).toHaveAttribute("data-presenting", point < cut ? "false" : "true", { timeout: 15_000 });
          await panel.getByRole("button", { name: "Clean preview" }).click();
          await scene.screenshot({ path: `${dir}/${info.project.name}-${cut.toFixed(3)}-${label}.png` });
          await page.keyboard.press("Escape");
        }
      }
      await changeRange(progress, pointValue(cut - 0.001));
      await expect(media).toHaveAttribute("data-presenting", "false");
      await expect(ball).toBeVisible();
      await expect(canvas).toHaveAttribute("data-test-continuity", "persistent");
    }
  }
  if (process.env.COBRANOVA_FRAMING_REVIEW) {
    await mkdir("/tmp/cobranova-0.5A.6", { recursive: true });
    await writeFile(`/tmp/cobranova-0.5A.6/${info.project.name}-geometry.json`, JSON.stringify(records, null, 2));
  }
});

test("keeps the catch preview disabled for reduced motion and unavailable WebGL", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await page.getByRole("button", { name: "Skip introduction" }).click();
  await expect(page.getByRole("button", { name: "Replay introduction" })).toBeVisible();
  await page.getByRole("button", { name: "Open CobraNova Studio" }).click();
  await section(studio(page), "Ball-to-catch transition");
  await expect(studio(page).getByLabel("Transition progress")).toBeDisabled();
  await expect(studio(page).getByRole("button", { name: "Preview forward" })).toBeDisabled();

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
      return type === "webgl2" ? null : Reflect.apply(getContext, this, [type, ...args]);
    } as typeof getContext;
  });
  await page.reload();
  await page.getByRole("button", { name: "Open CobraNova Studio" }).click();
  await section(studio(page), "Ball-to-catch transition");
  await studio(page).getByRole("button", { name: "Preview forward" }).click();
  await expect(stage(page)).toHaveAttribute("data-asset-status", "fallback");
  await expect(stage(page).getByText("Static ball study")).toBeVisible();
  await expect(studio(page).getByLabel("Transition progress")).toBeDisabled();
  await expect(stage(page).locator("canvas")).toHaveCount(0);
});

test("inspects and exports an exact reference without changing the composition", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("/en#hub");
  await page.getByRole("button", { name: "Replay introduction" }).click();
  const scene = stage(page);
  const canvas = scene.locator("canvas");
  await expect(scene).toHaveAttribute("data-asset-status", "ready", { timeout: 15_000 });
  await scene.getByRole("button", { name: "The Player" }).click();
  await expect(scene).toHaveAttribute("data-scene", "player");
  const step = await scene.evaluate((element) => (element.parentElement!.clientHeight - element.clientHeight) / 5);
  await expect.poll(() => page.evaluate((offset) => Math.abs(window.scrollY - offset), step)).toBeLessThan(2);
  await page.getByRole("button", { name: "Open CobraNova Studio" }).click();
  const panel = studio(page);
  await section(panel, "Ball-to-catch transition");
  const scrub = panel.getByLabel("Transition progress");
  const exact = panel.getByRole("group", { name: "Frame shortcuts" });
  const title = scene.locator(".cinematic-copy");
  for (const percent of [0, 25, 50, 75, 100]) {
    await exact.getByRole("button", { name: `${percent}%`, exact: true }).click();
    await expect(scrub).toHaveValue(String(percent / 100));
    await expect(title).toHaveCSS("opacity", percent === 0 || percent === 100 ? "1" : "0");
  }
  await exact.getByRole("button", { name: "25%", exact: true }).click();
  await changeRange(panel.getByLabel("Opening title fully faded"), "0.4");
  await expect(title).not.toHaveCSS("opacity", "0");
  await exact.getByRole("button", { name: "75%", exact: true }).click();
  await changeRange(panel.getByLabel("Catch title begins appearing"), "0.65");
  await expect(title).not.toHaveCSS("opacity", "0");

  await changeRange(scrub, "0.643");
  await expect(canvas).toHaveAttribute("data-catch-pose", /"progress":0\.643,/);
  const pose = await canvas.getAttribute("data-catch-pose");
  const bounds = await canvas.boundingBox();
  const scrolled = await page.evaluate(() => window.scrollY);
  await panel.getByRole("button", { name: "Clean preview" }).click();
  await expect(scene).toHaveAttribute("data-catch-clean", /.+/);
  await expect(page.locator("[data-cobranova-studio]")).toBeHidden();
  await expect(page.locator(".site-header")).toBeHidden();
  await expect(scene.locator(".cinematic-content")).toBeHidden();
  await expect(scene.locator(".ball-court-reference")).toBeVisible();
  await expect(scene.locator(".catch-reference")).toBeVisible();
  await expect(canvas).toBeVisible();
  await page.mouse.wheel(0, 1400);
  await page.keyboard.press("End");
  await expect(canvas).toHaveAttribute("data-catch-pose", pose!);
  expect(await canvas.boundingBox()).toEqual(bounds);
  expect(await page.evaluate(() => window.scrollY)).toBe(scrolled);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Return to Studio" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(panel.getByRole("button", { name: "Clean preview" })).toBeFocused();
  await expect(scrub).toHaveValue("0.643");
  await panel.getByRole("button", { name: "Clean preview" }).click();
  await page.keyboard.press("Escape");
  await expect(scrub).toHaveValue("0.643");
  await expect(canvas).toHaveAttribute("data-catch-pose", pose!);

  const download = page.waitForEvent("download");
  await panel.getByRole("button", { name: "Export reference JSON" }).click();
  const reference = JSON.parse(await readFile((await (await download).path())!, "utf8"));
  const rendered = JSON.parse(pose!);
  expect(reference).toMatchObject({
    format: "cobranova-catch-reference",
    progress: 0.643,
    selectedPlayer: "adult-male",
    basketballVisible: true,
    basketballPosition: rendered.ball,
    basketballNdc: rendered.screen,
    cameraPosition: rendered.camera,
    fieldOfViewDegrees: 37,
    viewport: page.viewportSize(),
    transition: { titles: { outgoingEnd: 0.4, incomingStart: 0.65 }, handoff: 0.8 },
  });
  expect(reference.mediaRendering).toMatchObject({ effectiveHandoffProgress: 0.8, requestedScale: 1,
    anticipationPlate: { objectFit: "cover", objectPosition: "50% 30%" },
    video: { objectFit: "cover", objectPosition: "50% 30%" } });
  expect(reference.mediaRendering.anticipationPlate).toMatchObject(reference.mediaRendering.video);
  expect(reference.mediaRendering.effectiveScale).toBeCloseTo(1, 2);
  expect(reference.cameraTarget).toHaveLength(3);
  expect(reference.basketballRotation[1]).toBe(rendered.rotation);
  expect(reference.basketballScreenPixels.x).toBeCloseTo(bounds!.x + bounds!.width * (rendered.screen[0] + 1) / 2);
  expect(errors).toEqual([]);
});

test("calibrates appearance independently of the approved catch and persists local presets", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("/en#hub");
  await page.getByRole("button", { name: "Open CobraNova Studio" }).click();
  const panel = studio(page);
  const canvas = stage(page).locator("canvas");
  const applied = async () => JSON.parse(await canvas.getAttribute("data-ball-appearance") ?? "{}");
  const download = async (label: string) => {
    const pending = page.waitForEvent("download");
    await panel.getByRole("button", { name: label, exact: true }).click();
    return JSON.parse(await readFile((await (await pending).path())!, "utf8"));
  };
  await section(panel, "Ball-to-catch transition");
  await panel.getByRole("group", { name: "Frame shortcuts" }).getByRole("button", { name: "50%", exact: true }).click();
  await expect(stage(page)).toHaveAttribute("data-scene", "player");
  await expect(canvas).toHaveAttribute("data-ball-appearance", /"roughness":0\.67/);
  // Loading an approved calibration is an explicit action.
  const defaults = await download("Export transition JSON");
  expect(defaults.settings).toMatchObject({ bend: 0.36, lift: 0.85, duration: 2 });
  await panel.getByRole("button", { name: "Cinematic Catch — Calibration 01" }).click();
  const approved = await download("Export transition JSON");
  expect(approved.settings).toEqual({
    ...defaults.settings, bend: 0.18, lift: 0.3, control2Y: 0.4,
    targetY: 0.35, turns: 0.65, cameraTracking: 0.14, handoff: 0.85, duration: 3,
  });

  await section(panel, "Basketball appearance");
  const preset = panel.getByRole("combobox", { name: "Appearance preset", exact: true });
  await preset.selectOption("Original");
  await panel.getByRole("button", { name: "Apply appearance preset" }).click();
  await expect.poll(applied).toMatchObject({ roughness: 0.93, bumpStrength: 0.024, orangeIntensity: 0 });
  await section(panel, "Leather and seams");
  await changeRange(panel.getByLabel("Leather roughness", { exact: true }), "0.61");
  await expect.poll(applied).toMatchObject({ roughness: 0.61 });
  await section(panel, "Basketball lighting");
  await changeRange(panel.getByLabel("Overhead key intensity"), "71");
  await changeRange(panel.getByLabel("Key light X", { exact: true }), "-1");
  await expect.poll(applied).toMatchObject({ keyIntensity: 71, keyPosition: [-1, 4, 2.8] });

  await section(panel, "Appearance JSON");
  const edited = await download("Export appearance JSON");
  expect(edited).toMatchObject({
    format: "cobranova-ball-appearance", version: 1,
    settings: { roughness: 0.61, keyIntensity: 71, keyX: -1 },
  });
  const file = panel.getByLabel("Import appearance file");
  await panel.getByRole("button", { name: "Restore appearance defaults" }).click();
  await expect.poll(applied).toMatchObject({ roughness: 0.67 });
  await file.setInputFiles({ name: "roundtrip.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(edited)) });
  await expect(panel.getByText("Appearance imported.", { exact: true })).toBeVisible();
  expect(await download("Export appearance JSON")).toEqual(edited);

  const paste = panel.getByLabel("Paste appearance JSON");
  async function importPartial(settings: object) {
    await paste.fill(JSON.stringify({ ...edited, settings }));
    await panel.getByRole("button", { name: "Apply pasted appearance" }).click();
  }
  await importPartial({ blueColor: "#3287cd", orangeIntensity: 30 });
  await expect.poll(applied).toMatchObject({ roughness: 0.61, keyIntensity: 71, blueColor: "3287cd", orangeIntensity: 30 });
  await importPartial({ keyIntensity: 100, roughness: 1.4 });
  await expect(panel.getByText("roughness must be a finite number in the range 0.3–1.")).toBeVisible();
  await expect.poll(applied).toMatchObject({ roughness: 0.61, keyIntensity: 71, orangeIntensity: 30 });
  await panel.getByRole("button", { name: "Undo appearance import" }).click();
  expect(await download("Export appearance JSON")).toEqual(edited);
  expect(await download("Export transition JSON")).toEqual(approved);

  await panel.getByLabel("Appearance preset name").fill("Board lighting");
  await panel.getByRole("button", { name: "Save appearance preset" }).click();
  await expect(panel.getByText("Appearance preset saved.", { exact: true })).toBeVisible();
  await panel.getByRole("button", { name: "Clean preview" }).click();
  await expect(canvas).toHaveAttribute("data-ball-appearance", /"roughness":0\.61/);
  await expect(canvas).toHaveAttribute("data-catch-pose", /"progress":0\.5,/);
  await expect(canvas).toBeVisible();
  await expect(panel).toBeHidden();
  await page.keyboard.press("Escape");

  await page.reload();
  await page.getByRole("button", { name: "Open CobraNova Studio" }).click();
  await section(panel, "Basketball appearance");
  await section(panel, "Appearance JSON");
  expect(await download("Export appearance JSON")).toEqual(edited);
  await panel.getByRole("button", { name: "Restore appearance defaults" }).click();
  await preset.selectOption("Board lighting");
  await panel.getByRole("button", { name: "Apply appearance preset" }).click();
  expect(await download("Export appearance JSON")).toEqual(edited);
  expect(errors).toEqual([]);
});
