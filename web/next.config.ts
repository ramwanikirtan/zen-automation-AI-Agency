import type { NextConfig } from "next";

const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  // The design comparison builds its own copy, so it never disturbs a running site.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // The older site above this folder has its own lockfile.
  turbopack: { root: __dirname },
  images: { remotePatterns: supabase ? [new URL(`${supabase}/storage/v1/object/public/media/**`)] : [] },
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
      ],
    },
    // Login links carry a one-time code, which must not reach other websites.
    { source: "/admin/:path*", headers: [{ key: "Referrer-Policy", value: "same-origin" }] },
  ],
};

export default nextConfig;
