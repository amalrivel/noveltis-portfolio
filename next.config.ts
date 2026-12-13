import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";

const nextConfig: NextConfig = {
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  reactCompiler: true,
  // Opt in only for local hosts that block Turbopack's loopback sockets.
  experimental: process.env.NEXT_LOCAL_WORKERS === "1"
    ? { turbopackPluginRuntimeStrategy: "forceWorkerThreads", cpus: 1 }
    : {},
  turbopack: {
    rules: {
      "*.css": {
        condition: { not: "foreign" },
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withPayload(nextConfig);
