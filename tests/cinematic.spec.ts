import { expect, test, type Page } from "@playwright/test";

const intro = (page: Page) => page.getByRole("main").filter({ has: page.getByRole("navigation", { name: /introduction scenes|introductiescènes/i }) });

async function disableWebGL(page: Page) {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
      return type === "webgl2" ? null : Reflect.apply(getContext, this, [type, ...args]);
    } as typeof getContext;
  });
}

test("opens the first visit, preserves preferences, skips, replays and returns from a section", async ({ page }) => {
  await disableWebGL(page);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });

  await page.goto("/");
  await page.getByRole("link", { name: "Nederlands" }).click();
  await expect(intro(page).getByRole("heading")).toHaveText("Hier begint het allemaal.");
  await expect(intro(page)).toHaveAttribute("data-asset-status", "fallback");
  await expect(intro(page).getByText("Statisch beeld van de bal")).toBeVisible();

  await page.getByRole("button", { name: "Geluidsvoorkeur" }).click();
  await page.getByRole("button", { name: "Introductie overslaan" }).click();
  await expect(page.getByRole("heading", { name: "Meer dan een spel." })).toBeVisible();

  await page.goto("/");
  await expect(page).toHaveURL(/\/nl$/);
  await expect(page.getByRole("button", { name: "Geluidsvoorkeur" })).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "Introductie opnieuw afspelen" }).click();
  await expect(intro(page)).toHaveAttribute("data-scene", "ball");
  await page.getByRole("button", { name: "Navigatie openen" }).click();
  await page.getByRole("link", { name: "Trainers", exact: true }).click();
  await page.getByRole("link", { name: "Terug naar het overzicht" }).click();
  await expect(page).toHaveURL(/\/nl$/);
  await expect(page.getByRole("heading", { name: "Meer dan een spel." })).toBeVisible();
  await expect(intro(page)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("finishes a direct first visit and never mounts intro frames on history, reload or language change", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  const stage = intro(page);
  await expect(stage).toHaveAttribute("data-scene", "ball");
  await stage.press("End");
  const hub = page.getByRole("heading", { name: "More than a game." });
  await expect(hub).toBeVisible();

  function watchForIntro() {
    const selector = ".cinematic-stage, .cinematic-ball-layer, .cinematic-pending";
    const observer = new MutationObserver((mutations) => {
      if (mutations.some(({ addedNodes }) => Array.from(addedNodes).some(
        (node) => node instanceof Element && (node.matches(selector) || node.querySelector(selector)),
      ))) {
        document.documentElement.dataset.introMounted = "true";
      }
    });
    observer.observe(document, { childList: true, subtree: true });
  }
  await page.evaluate(watchForIntro);
  await page.addInitScript(watchForIntro);
  const noIntroFlash = async () => {
    // Let navigation effects and their scheduled animation frame run.
    await page.evaluate(() => new Promise(requestAnimationFrame).then(() => new Promise(requestAnimationFrame)));
    await expect(page.locator("html")).not.toHaveAttribute("data-intro-mounted", "true");
  };

  await page.getByRole("navigation", { name: "Explore CobraNova" }).getByRole("link", { name: "Teams" }).click();
  await expect(page).toHaveURL(/\/en\/teams$/);
  await page.reload();
  await expect(page).toHaveURL(/\/en\/teams$/);
  await page.goBack();
  await expect(hub).toBeVisible();
  await noIntroFlash();
  await page.goForward();
  await expect(page).toHaveURL(/\/en\/teams$/);
  await page.getByRole("banner").getByRole("link", { name: "CobraNova", exact: true }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(hub).toBeVisible();
  await noIntroFlash();
  await page.reload();
  await expect(hub).toBeVisible();
  await noIntroFlash();
  await page.getByRole("link", { name: "Nederlands" }).click();
  await expect(page).toHaveURL(/\/nl$/);
  await expect(page.getByRole("heading", { name: "Meer dan een spel." })).toBeVisible();
  await noIntroFlash();
  await page.reload();
  await noIntroFlash();

  const replay = page.getByRole("button", { name: "Introductie opnieuw afspelen" });
  await replay.click();
  await expect(stage).toHaveAttribute("data-scene", "ball");
  await page.reload();
  await expect(replay).toBeVisible();
  await noIntroFlash();

  await replay.click();
  await expect(stage).toHaveAttribute("data-scene", "ball");
  await page.getByRole("button", { name: "Introductie overslaan" }).click();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Meer dan een spel." })).toBeVisible();
  await noIntroFlash();
});

test("snaps after native scroll and reverses with one active transition", async ({ page, isMobile }) => {
  await disableWebGL(page);
  await page.goto("/en#hub");
  await page.getByRole("button", { name: "Replay introduction" }).click();
  const stage = intro(page);
  await expect(stage).toHaveAttribute("data-scene", "ball");
  const player = await stage.getAttribute("data-player");
  expect(player).toMatch(/^(youth|adult)-(male|female)$/);

  if (isMobile) {
    const cdp = await page.context().newCDPSession(page);
    // Exercise native touch scrolling without CDP fling velocity varying with test-runner timing.
    await cdp.send("Input.synthesizeScrollGesture", { x: 170, y: 565, yDistance: -315, gestureSourceType: "touch", preventFling: true });
    await cdp.detach();
  } else {
    await page.mouse.move(400, 400);
    await page.mouse.wheel(0, 130);
    await page.mouse.wheel(0, 160);
  }

  await expect(stage).toHaveAttribute("data-scene", "player");
  await expect(stage.locator("video")).toHaveCount(1);
  const sceneStep = await stage.evaluate((element) => {
    const track = element.parentElement!;
    return (track.clientHeight - element.clientHeight) / 5;
  });
  await expect.poll(() => page.evaluate((step) => Math.abs(window.scrollY - step), sceneStep)).toBeLessThan(2);

  await stage.getByRole("button", { name: "The Shot" }).click();
  await expect(stage).toHaveAttribute("data-scene", "shot");
  await expect(stage).toHaveAttribute("data-player", player!);
  await stage.getByRole("button", { name: "The Score" }).click();
  await stage.getByRole("button", { name: "The Player" }).click();
  await expect(stage).toHaveAttribute("data-scene", "player");
  await stage.press("ArrowUp");
  await expect(stage).toHaveAttribute("data-scene", "ball");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(2);
  await stage.press("End");
  await expect(page.getByRole("heading", { name: "More than a game." })).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test("uses static scenes and immediate keyboard navigation for reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en#hub");
  await page.getByRole("button", { name: "Replay introduction" }).click();
  const stage = intro(page);
  await expect(stage).toHaveAttribute("data-asset-status", "fallback");
  await expect(stage.locator("canvas")).toHaveCount(0);
  await expect(stage).toHaveCSS("position", "relative");
  await expect(stage.getByRole("button", { name: "The Ball" })).toHaveAttribute("aria-current", "step");
  await stage.press("ArrowDown");
  await expect(stage.getByRole("heading")).toHaveText("Believe in yourself.");
  await stage.press("ArrowDown");
  await expect(stage.getByRole("heading")).toHaveText("Aim higher.");
  await stage.press("ArrowDown");
  await expect(stage.getByRole("heading")).toHaveText("Make it count.");
  await stage.press("ArrowDown");
  await expect(stage.getByRole("heading")).toHaveText("We rise together.");
  await stage.press("Escape");
  await expect(page.getByRole("main")).toBeFocused();
});

test("renders the real-time basketball and recovers after context loss", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("/en#hub");
  const decal = page.waitForResponse((response) =>
    new URL(response.url()).pathname === "/textures/ball-brand-decal.png" && response.ok());
  await page.getByRole("button", { name: "Replay introduction" }).click();
  const stage = intro(page);
  await expect(stage).toHaveAttribute("data-asset-status", "ready", { timeout: 12_000 });
  await decal;
  await stage.getByRole("button", { name: "Pause ball animation" }).click();
  await expect(stage.getByRole("button", { name: "Resume ball animation" })).toBeVisible();
  const canvas = stage.locator("canvas");
  await expect(canvas).toBeVisible();
  if (process.env.COBRANOVA_VISUAL_REVIEW) {
    await stage.screenshot({ path: `/tmp/cobranova-intro-${test.info().project.name}.png` });
  }
  await canvas.dispatchEvent("webglcontextlost", { cancelable: true });
  await expect(stage).toHaveAttribute("data-asset-status", "fallback");
  await expect(stage.getByText("Static ball study")).toBeVisible();
  await expect(stage.locator("canvas")).toHaveCount(0);
  expect(errors).toEqual([]);
});
