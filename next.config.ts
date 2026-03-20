import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the Turbopack root to this app to avoid multi-lockfile workspace warnings.
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
