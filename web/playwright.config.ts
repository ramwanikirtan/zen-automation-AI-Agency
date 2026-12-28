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
  // Builds its own copy of the site without keys: it shows the design's own text, and no
  // test can reach the real database or send email.
  webServer: {
    command: "npx next build && npx next start -p 3200",
    timeout: 120_000,
    url: "http://localhost:3200",
    reuseExistingServer: false,
    env: { NEXT_DIST_DIR: ".next-test", NEXT_PUBLIC_SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "", SUPABASE_SECRET_KEY: "", RESEND_API_KEY: "", CHAT_MODEL: "groq", GROQ_API_KEY: "", ANTHROPIC_API_KEY: "" },
  },
});
