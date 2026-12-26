import { randomBytes } from "node:crypto";
import { defineConfig, devices } from "@playwright/test";

const port = 3210;
const e2eRunIdEnv = "NOVELTIS_E2E_RUN_ID";
// Share one trusted identity across the runner, web server and mutation processes.
const runId = process.env[e2eRunIdEnv] ?? randomBytes(16).toString("hex");
process.env[e2eRunIdEnv] = runId;

export default defineConfig({
  testDir: "./tests",
  forbidOnly: !!process.env.CI,
  workers: 1,
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "chromium", use: devices["Desktop Chrome"] },
    {
      name: "mobile-no-js",
      use: { ...devices["Pixel 5"], javaScriptEnabled: false },
    },
  ],
  webServer: {
    command: `bun scripts/e2e-server.ts ${port}`,
    env: { [e2eRunIdEnv]: runId },
    // Check TCP readiness so a broken homepage reaches the HTTP assertions.
    port,
    reuseExistingServer: false,
    gracefulShutdown: { signal: "SIGTERM", timeout: 10_000 },
  },
});
