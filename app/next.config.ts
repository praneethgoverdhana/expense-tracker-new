import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable standalone output for Docker deployment
  output: "standalone",

  // Disable telemetry in production
  // (already disabled via ENV var in Dockerfile)
};

export default nextConfig;
