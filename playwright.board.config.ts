import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig, devices } from "@playwright/test";

const tls = mkdtempSync(join(tmpdir(), "cobranova-test-redis-"));
const cert = join(tls, "redis.crt");
const key = join(tls, "redis.key");
const opensslConfig = join(tls, "cert.cnf");
writeFileSync(opensslConfig, "[req]\ndistinguished_name=dn\nx509_extensions=ext\nprompt=no\n[dn]\nCN=localhost\n[ext]\nsubjectAltName=IP:127.0.0.1\n");
execFileSync("openssl", ["req", "-x509", "-nodes", "-newkey", "rsa:2048", "-days", "1",
  "-config", opensslConfig, "-keyout", key, "-out", cert], { stdio: "ignore" });

const secret = () => randomBytes(32).toString("hex");
const boardStage = process.env.COBRANOVA_TEST_BOARD_STAGE;
const env = {
  COBRANOVA_DEPLOYMENT_MODE: boardStage ? "" : "members-only",
  COBRANOVA_MEMBERS_DEMO: "1",
  COBRANOVA_DEMO_SESSION_SECRET: secret(),
  COBRANOVA_DEMO_SESSION_SECONDS: "7200",
  COBRANOVA_BOARD_COOKIE_SECRET: secret(),
  COBRANOVA_BOARD_PASSWORD: process.env.COBRANOVA_TEST_REVIEW_PASSWORD ?? "",
  COBRANOVA_SESSION_STORE: "redis",
  COBRANOVA_REDIS_NAMESPACE: "board-test-" + randomBytes(5).toString("hex"),
  COBRANOVA_NBB_MODE: "snapshot",
  UPSTASH_REDIS_REST_URL: "https://127.0.0.1:3131",
  UPSTASH_REDIS_REST_TOKEN: secret(),
  NODE_EXTRA_CA_CERTS: cert,
};

const server = (port: number, overrides: Record<string, string> = {}) => ({
  cwd: boardStage,
  command: `node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port ${port}`,
  url: `http://127.0.0.1:${port}/en/members/login`,
  env: { ...env, ...overrides },
});
export default defineConfig({
  testDir: "./tests",
  testMatch: "board-review.spec.ts",
  outputDir: "test-results/board-review",
  use: { baseURL: "http://127.0.0.1:3132" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"], defaultBrowserType: "chromium" } },
  ],
  webServer: [
    { command: "node tests/redis-rest-bridge.mjs", url: env.UPSTASH_REDIS_REST_URL + "/ready",
      ignoreHTTPSErrors: true, env: { TEST_REDIS_TLS_CERT: cert, TEST_REDIS_TLS_KEY: key, UPSTASH_REDIS_REST_TOKEN: env.UPSTASH_REDIS_REST_TOKEN } },
    server(3132),
    server(3133),
    server(3134, { COBRANOVA_BOARD_SESSION_SECONDS: "5", COBRANOVA_REDIS_NAMESPACE: env.COBRANOVA_REDIS_NAMESPACE + "-short" }),
    server(3135, { COBRANOVA_BOARD_COOKIE_SECRET: "" }),
    server(3136, { UPSTASH_REDIS_REST_URL: "https://127.0.0.1:1" }),
    server(3137, { COBRANOVA_REDIS_NAMESPACE: env.COBRANOVA_REDIS_NAMESPACE + "-limit" }),
  ],
});
