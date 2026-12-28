import { defineConfig } from "@playwright/test";

// Tests the dashboard on the real database, with temporary accounts and entries.
// Needs the keys in .env.local and "npm run build" first.
export default defineConfig({
  testDir: "tests/dashboard",
  fullyParallel: true,
  workers: 4,
  timeout: 60_000,
  reporter: "list",
  use: { baseURL: "http://localhost:3300", channel: "chrome", actionTimeout: 10_000, viewport: { width: 1280, height: 850 } },
  webServer: {
    command: "npx next start -p 3300",
    url: "http://localhost:3300/admin/login",
    reuseExistingServer: false,
    env: { CHAT_MODEL: "groq", GROQ_API_KEY: "test", CHAT_MONTHLY_CAP_USD: "10", NODE_OPTIONS: "--import=./tests/dashboard/no-outside-services.mjs" },
  },
});
