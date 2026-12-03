import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // argon2 is a native module: keep it out of the bundle.
  serverExternalPackages: ["argon2"],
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
