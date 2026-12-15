import { expect, test } from "@playwright/test";
import { catchFrameAt, catchHandoffDefaults } from "../src/config/catch-handoff";

test("loads one responsive rendition and scrubs to actual duration in both directions", async ({ page, isMobile }) => {
  const sources = new Set<string>();
  const errors: string[] = [];
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (path.endsWith(".mp4")) sources.add(path);
  });
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/en#hub");
  await page.getByRole("button", { name: "Replay introduction" }).click();
  const stage = page.locator("main.cinematic-stage");
  await expect(stage).toHaveAttribute("data-player", "adult-male");
  await stage.getByRole("button", { name: "The Player" }).click();
  const video = stage.locator("video");
  const rendition = isMobile ? "mobile" : "desktop";
  await expect(video).toHaveAttribute("src", `/videos/02-catch-adult-male-${rendition}.mp4`);
  await expect(stage.locator("[data-presenting=true]")).toHaveCount(1, { timeout: 15_000 });

  const step = await stage.evaluate((element) => (element.parentElement!.clientHeight - element.clientHeight) / 5);
  await expect.poll(() => page.evaluate((distance) => Math.abs(scrollY - distance), step)).toBeLessThan(2);

  const duration = await video.evaluate((element) => (element as HTMLVideoElement).duration);
  expect(duration).toBeGreaterThan(0);
  // Hold a touch interaction so automatic snapping does not move the test positions.
  await page.evaluate(() => window.dispatchEvent(new Event("touchstart")));
  for (const offset of [0.27, -0.28, 0.495]) {
    await page.evaluate((y) => window.scrollTo(0, y), (1 + offset) * step);
    const expected = catchFrameAt(1 + offset, 0.8, catchHandoffDefaults) / 24;
    await expect.poll(() => video.evaluate((element, time) => {
      const media = element as HTMLVideoElement;
      return media.seeking ? 99 : Math.abs(media.currentTime - time);
    }, expected)).toBeLessThan(0.05);
  }
  expect(await video.evaluate((element) => (element as HTMLVideoElement).paused && (element as HTMLVideoElement).muted)).toBe(true);
  await page.evaluate(() => window.dispatchEvent(new Event("touchend")));
  await stage.getByRole("button", { name: "The Shot" }).click();
  await expect(stage).toHaveAttribute("data-scene", "shot");
  await expect(video).toHaveAttribute("src", `/videos/03-shot-adult-male-${rendition}.mp4`);

  for (const [label, stem] of [["The Score", "04-score"], ["The Team", "05-team"]]) {
    await stage.getByRole("button", { name: label }).click();
    await expect(video).toHaveAttribute("src", `/videos/${stem}-${rendition}.mp4`);
    await expect(stage.locator("[data-presenting=true]")).toHaveCount(1, { timeout: 15_000 });
  }
  if (process.env.COBRANOVA_VISUAL_REVIEW) {
    await stage.screenshot({ path: `/tmp/cobranova-pilot-${test.info().project.name}.png` });
  }
  expect([...sources]).toEqual(expect.arrayContaining([
    `/videos/02-catch-adult-male-${rendition}.mp4`,
    `/videos/03-shot-adult-male-${rendition}.mp4`,
    `/videos/04-score-${rendition}.mp4`,
    `/videos/05-team-${rendition}.mp4`,
  ]));
  expect([...sources].every((source) => source.endsWith(`-${rendition}.mp4`))).toBe(true);
  expect(errors).toEqual([]);
});

test("holds the anticipation plate and one ball when the catch video fails", async ({ page }) => {
  await page.route("**/videos/02-catch-adult-male-*.mp4", (route) =>
    route.fulfill({ contentType: "video/mp4", body: "undecodable test response" }));
  await page.goto("/en#hub");
  await page.getByRole("button", { name: "Replay introduction" }).click();
  const stage = page.locator("main.cinematic-stage");
  const ball = stage.locator(".cinematic-ball-layer");
  const finalPoster = stage.locator('img[src$="/02-catch-adult-male-poster.webp"]');
  await expect(stage).toHaveAttribute("data-asset-status", "ready", { timeout: 15_000 });
  const step = await stage.evaluate((element) => (element.parentElement!.clientHeight - element.clientHeight) / 5);
  await page.evaluate(() => window.dispatchEvent(new Event("touchstart")));
  const seek = (progress: number) => page.evaluate((offset) => window.scrollTo(0, offset), step * progress);
  await seek(0.67);
  await expect(stage.locator('img[src$="/02-catch-adult-male-anticipation.webp"]')).toBeVisible();
  await expect(finalPoster).toBeHidden();
  await expect(ball).toBeVisible();
  await seek(1);
  await expect(stage).toHaveAttribute("data-catch-renderer", "possession-poster");
  await expect(finalPoster).toBeVisible();
  await expect(ball).toBeHidden();
  await seek(0.67);
  await expect(finalPoster).toBeHidden();
  await expect(ball).toBeVisible();
});

test("shows the installed poster when its video cannot decode", async ({ page }) => {
  await page.route("**/videos/04-score-*.mp4", (route) =>
    route.fulfill({ contentType: "video/mp4", body: "undecodable test response" }));
  await page.goto("/en#hub");
  await page.getByRole("button", { name: "Replay introduction" }).click();
  const stage = page.locator("main.cinematic-stage");
  await stage.getByRole("button", { name: "The Score" }).click();
  await expect(stage.getByText("Video unavailable · scene still")).toBeVisible();
  const poster = stage.locator('img[src$="/images/court/04-score-poster.webp"]');
  await expect(poster).toBeVisible();
  await expect.poll(() => poster.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
});

test("uses branded, poster-only scenes for reduced motion with no MP4 downloads", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const videoRequests: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.endsWith(".mp4")) videoRequests.push(request.url());
  });
  await page.goto("/nl#hub");
  const logo = page.getByRole("banner").getByRole("img", { name: "CobraNova" });
  await expect(logo).toHaveAttribute("src", "/images/brand/cobranova-logo.svg");
  await expect.poll(() => logo.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Introductie opnieuw afspelen" }).click();
  const stage = page.locator("main.cinematic-stage");
  await expect(stage.locator('img[src$="/images/court/court-lighting-reference.webp"]')).toBeVisible();
  await stage.press("ArrowDown");
  await expect(stage.locator('img[src$="/images/court/02-catch-adult-male-poster.webp"]')).toBeVisible();
  await expect(stage.locator("video")).toHaveCount(0);
  await expect(stage).toHaveAttribute("data-player", "adult-male");
  expect(videoRequests).toEqual([]);
  await expect(page.locator("[data-cobranova-studio]")).toHaveCount(0);
});
