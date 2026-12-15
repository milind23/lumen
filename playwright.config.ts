import { defineConfig } from "@playwright/test";

// Opt in against the running local Compose pair. Never start or rebuild the app here.
export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.pw.ts",
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:3000",
    browserName: "chromium",
    screenshot: "only-on-failure",
    viewport: { width: 1440, height: 970 },
  },
});
