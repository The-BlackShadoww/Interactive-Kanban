import { defineConfig, devices } from "@playwright/test";

const PORT = 3200;

/** Tests run against a production build, because that is what people get. */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: [["list"]],
  use: {
    ...devices["Desktop Chrome"],
    baseURL: `http://localhost:${PORT}`,
    viewport: { width: 1440, height: 900 },
    trace: "retain-on-failure",
  },
  projects: [
    { name: "chromium", testIgnore: "scroll-speed.spec.ts" },
    {
      // Frame rates only mean something in a visible window, so this opens the installed Chrome.
      name: "speed",
      testMatch: "scroll-speed.spec.ts",
      use: { channel: "chrome", headless: false },
    },
  ],
  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
