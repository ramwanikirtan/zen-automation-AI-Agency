import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  test: { include: ["tests/{unit,live}/**/*.test.ts"] },
  resolve: {
    alias: [
      { find: /^@\//, replacement: here("./") },
      // Next.js uses this package to keep server code out of the browser. Tests run on the server side.
      { find: "server-only", replacement: here("./node_modules/server-only/empty.js") },
    ],
  },
});
