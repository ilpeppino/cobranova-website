import { defineConfig } from "@playwright/test";
import production from "./playwright.config";

const baseURL = "http://127.0.0.1:3102";

export default defineConfig({
  ...production,
  testIgnore: [],
  outputDir: "test-results/studio",
  testMatch: "**/studio.spec.ts",
  use: { ...production.use, baseURL },
  webServer: {
    command: "node node_modules/next/dist/bin/next dev --hostname 127.0.0.1 --port 3102",
    url: baseURL,
    env: { COBRANOVA_STUDIO_E2E: "1" },
    timeout: 120_000,
  },
});
