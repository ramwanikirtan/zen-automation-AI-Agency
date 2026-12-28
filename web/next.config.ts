import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The older site above this folder has its own lockfile.
  turbopack: { root: __dirname },
};

export default nextConfig;
