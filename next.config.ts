import type { NextConfig } from "next";
import { buildFrameAncestorsCsp } from "./src/lib/bridge-guard";

const vercelEnv = process.env.VERCEL_ENV || process.env.NEXT_PUBLIC_VERCEL_ENV || "";
const frameAncestorsCsp = buildFrameAncestorsCsp({
  extraOriginsRaw: process.env.NEXT_PUBLIC_BRIDGE_EXTRA_ORIGINS,
  vercelEnv,
});

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  {
    key: "Content-Security-Policy",
    value: frameAncestorsCsp,
  },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_DA_VERCEL_ENV: vercelEnv,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
