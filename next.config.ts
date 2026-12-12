import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  ...(process.env.COBRANOVA_STUDIO_E2E === "1" && { distDir: ".next/studio-e2e" }),
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
