// Static-export build for Capacitor / Android APK.
// Produces ./out with the offline app (no server, no API routes).
//
// Uses the local Next CLI via `node` instead of `npx` so it works identically on
// Windows (where Node refuses to spawn .cmd/.bat without a shell) and POSIX.
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, rmSync } from "node:fs";
import path from "node:path";

const nextBin = path.resolve("node_modules/next/dist/bin/next");

if (!existsSync(nextBin)) {
  console.error(
    "\nNext.js is not installed (node_modules/next missing).\n" +
      "Run `npm install` first, then run `npm run build:apk` again.",
  );
  process.exit(1);
}

console.log("Building static export for the Android APK...\n");

const result = spawnSync(process.execPath, [nextBin, "build"], {
  stdio: "inherit",
  env: { ...process.env, STREAKLY_STATIC_EXPORT: "1" },
});

if (result.error) {
  console.error("\nFailed to start the Next.js build:");
  console.error(result.error);
  process.exit(1);
}

if (result.status !== 0) {
  console.error(`\nStatic export failed (exit code ${result.status ?? "unknown"}).`);
  process.exit(result.status ?? 1);
}

if (!existsSync("out/index.html")) {
  console.error("\nThe build finished but out/index.html was not produced.");
  process.exit(1);
}

// The exported bundle runs inside Capacitor's WebView where absolute ("/…")
// URLs are unreliable; use the relative-path manifest/copy instead.
if (existsSync("manifest.json")) {
  copyFileSync("manifest.json", "out/manifest.webmanifest");
  rmSync("out/manifest.json", { force: true });
}

console.log("\nStatic export ready in ./out — run `npx cap copy android` next.");
