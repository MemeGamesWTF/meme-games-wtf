import type { NextConfig } from "next";

// GitHub Pages serves plain files, so the whole site is exported at build time.
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  agentRules: false,
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
