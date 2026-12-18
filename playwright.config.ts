import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:3101";

export default defineConfig({
  testDir: "./tests",
  testIgnore: ["**/studio.spec.ts", "**/members.spec.ts", "**/competition-portal.spec.ts", "**/board-review.spec.ts"],
  use: { baseURL },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"], defaultBrowserType: "chromium" } },
  ],
  webServer: {
    command: "pnpm start --hostname 127.0.0.1 --port 3101",
    url: baseURL,
    env: { COBRANOVA_PUBLIC_NBB_MODE: process.env.COBRANOVA_PUBLIC_NBB_MODE ?? "snapshot" },
  },
});
