import { defineConfig, devices } from "@playwright/test";

// PW_BASE=<live url> runs the same tests against the deployed site (Task 18).
const live = process.env.PW_BASE?.replace(/\/?$/, "/");

export default defineConfig({
  testDir: "tests/e2e",
  outputDir: "test-results",
  use: { baseURL: live ?? "http://localhost:4173", ...devices["iPhone 13"], browserName: "chromium" },
  webServer: live ? undefined : { command: "python3 -m http.server 4173 --bind 127.0.0.1", url: "http://localhost:4173", reuseExistingServer: true },
});
