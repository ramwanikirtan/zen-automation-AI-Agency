import { defineConfig } from "@playwright/test";

const screen = (width: number, height: number) => ({ name: String(width), use: { viewport: { width, height } } });

export default defineConfig({
  testDir: "tests/browser",
  fullyParallel: true,
  workers: 5,
  timeout: 60_000,
  reporter: "list",
  use: { baseURL: "http://localhost:3200", channel: "chrome" },
  projects: [screen(1440, 900), screen(768, 1024), screen(390, 844)],
  // Needs "npm run build" first. Without keys, no test can reach the real database or send email.
  webServer: {
    command: "npx next start -p 3200",
    url: "http://localhost:3200",
    reuseExistingServer: false,
    env: { NEXT_PUBLIC_SUPABASE_URL: "", SUPABASE_SECRET_KEY: "", RESEND_API_KEY: "" },
  },
});
