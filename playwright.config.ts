import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

/** Throwaway database for end-to-end runs; deleted before the server starts. */
const E2E_DATABASE_PATH = path.join(__dirname, "e2e", ".tmp", "e2e.db");

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `node e2e/reset-database.mjs && npx next dev --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 120_000,
    env: { DATABASE_PATH: E2E_DATABASE_PATH },
  },
});
