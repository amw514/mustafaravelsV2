import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  reactCompiler: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      // Photos uploaded in the admin live in Convex file storage.
      { protocol: "https", hostname: "*.convex.cloud" },
      { protocol: "http", hostname: "127.0.0.1", port: "3210" },
    ],
    qualities: [75, 85],
    // Only the local Convex dev backend runs on 127.0.0.1.
    dangerouslyAllowLocalIP: process.env.NODE_ENV === "development",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
