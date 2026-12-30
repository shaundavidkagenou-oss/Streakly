import type { NextConfig } from "next";

/**
 * STREAKLY ships in two flavours:
 *
 * 1. Normal Next.js build (`npm run build`) -> server build with /api routes
 *    (used for web hosting with the optional Postgres mirror).
 * 2. Static export (`npm run build:apk` -> `STREAKLY_STATIC_EXPORT=1`) ->
 *    writes `out/`, which Capacitor packages into the Android APK.
 *
 * API routes require a server, so in static-export mode we only compile
 * `*.tsx` pages and skip the route handlers entirely.
 */
const isStaticExport = process.env.STREAKLY_STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  // Static assets are served from the app root (works for both the web build and
  // Capacitor's https://localhost WebView, which cannot use root-relative URLs).
  assetPrefix: isStaticExport ? "." : undefined,
  env: { NEXT_PUBLIC_STATIC_EXPORT: isStaticExport ? "1" : "0" },
  images: { unoptimized: true },
  ...(isStaticExport
    ? {
        output: "export" as const,
        trailingSlash: true,
        pageExtensions: ["tsx"],
      }
    : {}),
};

export default nextConfig;
