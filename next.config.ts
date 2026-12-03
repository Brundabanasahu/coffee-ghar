import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // argon2 is a native module: keep it out of the bundle.
  serverExternalPackages: ["argon2"],
  images: { remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }] },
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
