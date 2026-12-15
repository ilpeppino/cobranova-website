import { randomBytes } from "node:crypto";
import { defineConfig, devices } from "@playwright/test";

const secret = randomBytes(32).toString("hex");
const server = (port: number, env: Record<string, string>) => ({
  command: `node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port ${port}`,
  url: `http://127.0.0.1:${port}/en`,
  env: {
    COBRANOVA_MEMBERS_DEMO: "1",
    COBRANOVA_DEMO_SESSION_SECRET: secret,
    COBRANOVA_DEMO_SESSION_SECONDS: "7200",
    COBRANOVA_DEMO_HTTP_LOOPBACK: "1",
    COBRANOVA_NBB_MODE: "synthetic",
    ...env,
  },
});

export default defineConfig({
  testDir: "./tests",
  testMatch: ["**/members.spec.ts", "**/competition-portal.spec.ts"],
  outputDir: "test-results/members",
  use: { baseURL: "http://127.0.0.1:3103" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 1000 } } },
    { name: "mobile", use: { ...devices["Pixel 7"], defaultBrowserType: "chromium" } },
  ],
  webServer: [
    server(3103, {}),
    server(3104, { COBRANOVA_MEMBERS_DEMO: "0" }),
    server(3105, { COBRANOVA_DEMO_SESSION_SECRET: "" }),
    server(3106, { COBRANOVA_DEMO_SESSION_SECONDS: "7", COBRANOVA_DEMO_HTTP_LOOPBACK: "0" }),
    server(3107, { COBRANOVA_NBB_MODE: "unavailable" }),
  ],
});
