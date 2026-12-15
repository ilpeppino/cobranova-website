import { expect, test } from "@playwright/test";
import { catchMotionDefaults, catchMotionStart } from "../src/config/cinematic";
import { easeInOut, sampleCatchMotion } from "../src/cinematic/catch-motion";

test("samples a reversible path between rest and the configured handoff", () => {
  const settings = { ...catchMotionDefaults, targetX: 1.6, targetY: 0.4, targetZ: -1.8 };
  const earlier = sampleCatchMotion(settings, 0.32);
  const later = sampleCatchMotion(settings, 0.68);
  const rest = sampleCatchMotion(settings, catchMotionStart).position;
  expect(Math.hypot(rest.x, rest.y, rest.z)).toBe(0);
  expect(sampleCatchMotion(settings, catchMotionStart + 0.001).travel).toBeCloseTo(0, 4);
  expect(earlier.position.x).toBeLessThan(later.position.x);
  expect(earlier.position.z).toBeGreaterThan(later.position.z);
  expect(earlier.angle).toBeLessThan(later.angle);
  expect(sampleCatchMotion(settings, settings.handoff).position).toEqual({ x: 1.6, y: 0.4, z: -1.8 });
  expect(sampleCatchMotion(settings, 1).travel).toBe(1);
  expect(sampleCatchMotion(settings, 0.32)).toEqual(earlier);

  const edited = { ...settings, startX: -0.5, bend: 1, control2X: 2, targetX: 2.5 };
  expect(sampleCatchMotion(edited, 0).position.x).toBe(-0.5);
  expect(sampleCatchMotion(edited, (catchMotionStart + edited.handoff) / 2).position.x).toBeCloseTo(1.375, 8);
  expect(sampleCatchMotion(edited, edited.handoff).position.x).toBe(2.5);
});

test("preserves the approved spatial easing and camera coupling through the effective cut", () => {
  const settings = { ...catchMotionDefaults, bend: 0.18, lift: 0.30, control2Y: 0.40, targetY: 0.35,
    turns: 0.65, cameraTracking: 0.14, handoff: 0.85 };
  const before = sampleCatchMotion(settings, 0.65, 0.78);
  const later = sampleCatchMotion(settings, 0.77, 0.78);
  const normalized = (0.65 - catchMotionStart) / (0.78 - catchMotionStart);
  expect(before.travel).toBeCloseTo(easeInOut(normalized), 8);
  expect(later.travel).toBeGreaterThan(before.travel);
  expect(later.position).not.toEqual(before.position);
  expect(sampleCatchMotion(settings, 0.77, 0.78)).toEqual(later);
  const cameraFit = (position: number) => easeInOut((sampleCatchMotion(settings, position, 0.78).travel - 0.35) / 0.65);
  expect(cameraFit(0.65)).toBeCloseTo(0.9956, 3);
  expect(cameraFit(0.78)).toBe(1);
  expect(sampleCatchMotion(settings, 0.78, 0.78).position)
    .toEqual({ x: settings.targetX, y: settings.targetY, z: settings.targetZ });
  expect(sampleCatchMotion({ ...settings, handoff: 0.65 }, 0.65, 0.65).position)
    .toEqual({ x: settings.targetX, y: settings.targetY, z: settings.targetZ });
});

test("holds the same court behind the still and the first textured frame", async ({ page }) => {
  let releaseRelief = () => {};
  const relief = new Promise<void>((resolve) => { releaseRelief = resolve; });
  await page.route("**/textures/ball-relief.webp", async (route) => {
    await relief;
    await route.continue();
  });
  await page.goto("/en#hub");
  await page.getByRole("button", { name: "Replay introduction" }).click();
  const stage = page.locator("main.cinematic-stage");
  const court = stage.locator(".ball-court-reference img");
  const still = stage.locator(".ball-still");

  try {
    await expect.poll(() => court.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    await court.evaluate((image) => { image.dataset.testContinuity = "original"; });
    await expect(stage.locator("canvas")).toBeAttached();
    await expect(stage.locator("canvas")).toBeHidden();
    await expect(still).toBeVisible();
    await expect(stage).toHaveAttribute("data-asset-status", "loading");
  } finally {
    releaseRelief();
  }

  await expect(stage).toHaveAttribute("data-asset-status", "ready");
  await expect(court).toHaveAttribute("data-test-continuity", "original");
  await expect(court).toBeVisible();
  await expect(stage.locator("canvas")).toBeVisible();
  await expect(still).toHaveCount(0);
});

test("keeps the same 3D canvas across the catch boundary and restores it on reversal", async ({ page }, info) => {
  const errors: string[] = [];
  const reliefRequests: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === "/textures/ball-relief.webp") reliefRequests.push(request.url());
  });
  await page.goto("/en#hub");
  await page.getByRole("button", { name: "Replay introduction" }).click();
  const stage = page.locator("main.cinematic-stage");
  const layer = stage.locator(".cinematic-ball-layer");
  const canvas = layer.locator("canvas");
  const court = stage.locator(".ball-court-reference img");
  const still = stage.locator(".ball-still");
  await expect(stage).toHaveAttribute("data-asset-status", "ready", { timeout: 15_000 });
  await canvas.evaluate((element) => { element.dataset.testContinuity = "original"; });
  await expect(court).toBeVisible();
  await expect.poll(() => court.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  expect(await canvas.evaluate((element: HTMLCanvasElement) => {
    const gl = element.getContext("webgl2")!;
    return [gl.getContextAttributes()?.alpha, gl.getParameter(gl.COLOR_CLEAR_VALUE)[3]];
  })).toEqual([true, 0]);
  const step = await stage.evaluate((element) => (element.parentElement!.clientHeight - element.clientHeight) / 5);

  await page.evaluate(() => window.dispatchEvent(new Event("touchstart")));
  const scroll = async (position: number) => page.evaluate((offset) => window.scrollTo(0, offset), step * position);
  await scroll(0.62);
  await expect(stage).toHaveAttribute("data-scene", "player");
  await expect(stage.getByText("Catch composition study")).toBeVisible();
  await expect(canvas).toHaveAttribute("data-test-continuity", "original");
  await expect(layer).toHaveCSS("opacity", "1");
  await expect(stage.locator(".catch-reference")).toHaveCSS("opacity", "1");
  await expect(stage.locator(".cinematic-art")).toBeHidden();
  if (process.env.COBRANOVA_VISUAL_REVIEW) {
    await stage.screenshot({ path: `/tmp/cobranova-catch-${info.project.name}.png` });
  }

  for (let pass = 0; pass < 3; pass++) {
    await scroll(0.99);
    await expect(layer).toBeHidden();
    await expect(stage.locator(".catch-shared-media")).toBeVisible();
    await expect(court).toBeVisible();
    await scroll(0);
    await expect(stage).toHaveAttribute("data-scene", "ball");
    await expect(layer).toHaveCSS("opacity", "1");
    await expect(canvas).toBeVisible();
    await expect(canvas).toHaveAttribute("data-test-continuity", "original");
    await expect(court).toBeVisible();
    await expect(still).toHaveCount(0);
  }
  if (process.env.COBRANOVA_VISUAL_REVIEW) {
    await stage.screenshot({ path: `/tmp/cobranova-continuity-${info.project.name}.png` });
  }
  await page.evaluate(() => window.dispatchEvent(new Event("touchend")));
  await stage.getByRole("button", { name: "The Shot" }).click();
  await expect(stage).toHaveAttribute("data-scene", "shot");
  await expect(layer).toBeHidden();
  await stage.getByRole("button", { name: "The Player" }).click();
  await expect(stage).toHaveAttribute("data-scene", "player");
  await expect(canvas).toHaveAttribute("data-test-continuity", "original");
  await stage.getByRole("button", { name: "The Ball" }).click();
  await expect(canvas).toBeVisible();
  await expect(court).toBeVisible();
  await expect(still).toHaveCount(0);
  expect(reliefRequests).toHaveLength(1);
  await stage.getByRole("button", { name: "Skip introduction" }).click();
  await expect(canvas).toHaveCount(0);
  expect(errors).toEqual([]);
});
