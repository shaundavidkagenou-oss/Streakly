// Static-export build for Capacitor / Android APK.
// Produces ./out with the offline app (no server, no API routes).
import { spawnSync } from "node:child_process";

const result = spawnSync(
  process.platform === "win32" ? "npx.cmd" : "npx",
  ["next", "build"],
  {
    stdio: "inherit",
    env: { ...process.env, STREAKLY_STATIC_EXPORT: "1" },
  },
);

if (result.status !== 0) {
  console.error("\nStatic export failed. Check the output above.");
  process.exit(result.status ?? 1);
}

// The exported bundle runs inside Capacitor's WebView where absolute ("/…")
// URLs are unreliable; use the relative-path manifest/copy instead.
const { copyFileSync, existsSync, rmSync } = await import("node:fs");
if (existsSync("manifest.json") && existsSync("out")) {
  copyFileSync("manifest.json", "out/manifest.webmanifest");
  rmSync("out/manifest.json", { force: true });
}

console.log("\nStatic export ready in ./out — run `npx cap copy android` next.");
