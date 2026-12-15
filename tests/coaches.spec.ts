import { mkdir } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import snapshot from "../src/content/coaches/directory.json";
import { directoryPeople } from "../src/content/coaches/directory";

test("renders the sourced directory, published contact actions and branded portrait fallback", async ({ page }) => {
  await page.goto("/en/coaches");
  await expect(page.getByRole("heading", { name: "Coaches & Board", level: 1 })).toBeVisible();
  await expect(page.getByRole("status")).toHaveText(`${snapshot.recordCount} people`);
  for (const section of ["Coaching staff", "Board", "Technical committee", "Club organization"]) {
    await expect(page.getByRole("region", { name: section, exact: true })).toBeVisible();
  }
  const coaching = page.getByRole("region", { name: "Coaching staff" });
  const abel = coaching.locator("li").filter({ has: page.getByRole("heading", { name: "Abel Streefland" }) });
  await expect(abel.getByRole("img", { name: "Portrait unavailable" })).toBeVisible();
  await expect(abel.getByRole("link", { name: "Email Abel Streefland at m22-1@cobranova.nl" })).toHaveAttribute("href", "mailto:m22-1@cobranova.nl");
  await expect(abel.getByRole("link", { name: "Official profile for Abel Streefland" })).toHaveAttribute("href", "https://cobranova.nl/coaches/abel-streefland/");
  const peppe = coaching.locator("li").filter({ has: page.getByRole("heading", { name: "Giuseppe Tempone" }) });
  await expect(peppe.getByRole("img", { name: "Giuseppe Tempone" })).toHaveAttribute("src", "/images/coaches/giuseppe-tempone.webp");
  await expect(peppe.getByText("V14-1", { exact: true })).toBeVisible();
  await expect(peppe.getByText("X12-1", { exact: true })).toHaveCount(0);
  await expect(peppe.getByRole("link", { name: /^Email/ })).toHaveCount(0);
});

test("combines name, team and role filters and shows all of a person’s published assignments", async ({ page }) => {
  await page.goto("/en/coaches");
  const search = page.getByRole("searchbox", { name: "Search by name" });
  const team = page.getByRole("combobox", { name: "Team", exact: true });
  const role = page.getByRole("combobox", { name: "Role", exact: true });
  await team.selectOption("V14-1");
  await expect(page.getByRole("status")).toHaveText("2 people");
  await expect(page.getByRole("heading", { name: "Brian Winter" })).toBeVisible();
  await search.fill(" pÉPPe ");
  await expect(page.getByRole("status")).toHaveText("1 person");
  await expect(page.getByRole("heading", { name: "Giuseppe Tempone" })).toBeVisible();
  await role.selectOption({ label: "Assistant coach" });
  await expect(page.getByText("No results.", { exact: false })).toBeVisible();

  await page.getByRole("button", { name: "Clear filters" }).click();
  await team.selectOption("V22-1");
  await search.fill("David");
  const david = page.getByRole("region", { name: "Coaching staff" }).locator("li").filter({ has: page.getByRole("heading", { name: "David Verhage" }) });
  await expect(david.getByText("V18-1 · V22-1")).toBeVisible();

  await page.getByRole("button", { name: "Clear filters" }).click();
  await role.selectOption({ label: "Treasurer" });
  const board = page.getByRole("region", { name: "Board", exact: true });
  await expect(board.getByRole("heading", { name: "Rishi Djairam" })).toBeVisible();
  for (const publishedRole of ["Board member", "Coach", "Treasurer", "Technical committee"]) {
    await expect(board.getByText(publishedRole, { exact: true })).toBeVisible();
  }
  await expect(board.getByRole("link", { name: "Email Rishi Djairam at penningmeester@cobranova.nl" })).toBeVisible();
  await expect(board.getByRole("link", { name: "Email Rishi Djairam at tc@cobranova.nl" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Coaching staff" })).toHaveCount(0);
});

test("keeps the confirmed identity and team when the official snapshot is refreshed", () => {
  const source = snapshot.records.find(({ id }) => id === "giuseppe-tempone")!;
  expect(source.teams).toContain("X12-1");
  expect(source.emails).toContain("x12-1@cobranova.nl");
  expect(source.portrait.sourceUrl).toContain("/Giuseppe-zw-1.jpg");

  const refreshed = {
    ...source, name: "Giuseppe T.", roles: ["Trainer"], teams: ["X12-1", "M16-1"],
    emails: ["x12-1@cobranova.nl"], portrait: { ...source.portrait, localPath: null },
  };
  expect(directoryPeople([refreshed])[0]).toMatchObject({
    name: "Giuseppe Tempone", preferredName: "Peppe", roles: ["Coach"], teams: ["V14-1"], emails: [],
    portrait: "/images/coaches/giuseppe-tempone.webp",
  });
  expect(refreshed.teams).toEqual(["X12-1", "M16-1"]);
  expect(directoryPeople([])[0]).toMatchObject({ name: "Giuseppe Tempone", teams: ["V14-1"] });
});

test("localizes the directory and fits the viewport without browser errors", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  const evidence = process.env.COBRANOVA_06B_SCREENSHOTS;
  if (evidence) await mkdir(evidence, { recursive: true });

  await page.goto("/en/coaches");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Coaches & Board");
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth);
  expect(await overflow()).toBeLessThanOrEqual(page.viewportSize()!.width);
  if (evidence) {
    await main.locator("img").first().evaluate((image: HTMLImageElement) => image.decode());
    await main.getByRole("img", { name: "Giuseppe Tempone" }).evaluate((image: HTMLImageElement) => image.decode());
    await page.screenshot({ path: `${evidence}/coaches-board-${info.project.name}.png`, fullPage: true, animations: "disabled", scale: "css" });
  }

  await page.getByRole("link", { name: "Nederlands" }).click();
  await expect(page).toHaveURL(/\/nl\/trainers$/);
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Trainers & Bestuur");
  await expect(main.getByRole("region", { name: "Technische commissie" })).toBeVisible();
  await expect(main.getByRole("region", { name: "Cluborganisatie" })).toBeVisible();
  await main.getByRole("searchbox", { name: "Zoeken op naam" }).fill("Abel");
  await expect(main.getByRole("status")).toHaveText("1 persoon");
  await expect(main.getByRole("region", { name: "Trainersstaf" }).getByText("Assistent coach", { exact: true })).toBeVisible();
  await expect(main.getByRole("img", { name: "Geen portret beschikbaar" })).toBeVisible();
  expect(await overflow()).toBeLessThanOrEqual(page.viewportSize()!.width);
  expect(errors).toEqual([]);
});
