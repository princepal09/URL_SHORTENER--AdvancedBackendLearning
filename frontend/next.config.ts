import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    // Keep browser requests on the frontend origin so its Proxy can read
    // the HTTP-only cookies returned by Express. No app/api handlers needed.
    const backendUrl =
      process.env.BACKEND_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      (process.env.NODE_ENV === "development" ? "http://localhost:4000" : "");

    if (!backendUrl) {
      throw new Error("Set BACKEND_URL to your deployed Express backend URL.");
    }

    const backend = new URL(backendUrl);
    if (!["http:", "https:"].includes(backend.protocol)) {
      throw new Error("BACKEND_URL must use http:// or https://.");
    }

    return [
      {
        source: "/api/v1/:path*",
        destination: `${backend.origin}/api/v1/:path*`,
      },
    ];
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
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
