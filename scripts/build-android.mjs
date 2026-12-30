// Builds the Android APK from the generated Capacitor project (android/).
//
// Requires a JDK 17+ and the Android SDK (command-line tools + platform 35).
// If either is missing, prints exactly what to install and exits cleanly (0)
// so build-apk.bat can still fall back to opening Android Studio.
//
// Usage: node scripts/build-android.mjs [--mode debug|release]
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const modeIdx = args.indexOf("--mode");
const mode = modeIdx >= 0 ? args[modeIdx + 1] : "debug";
if (!["debug", "release"].includes(mode)) {
  console.error(`Unknown mode "${mode}". Use --mode debug or --mode release.`);
  process.exit(1);
}

const androidDir = path.resolve("android");
const gradleDir = path.join(androidDir, "app", "build", "outputs", "apk");

function skip(reason, hints) {
  console.log("\n---------------------------------------------------");
  console.log(`[SKIPPED] Cannot run the Gradle build: ${reason}`);
  for (const hint of hints) console.log(`  • ${hint}`);
  console.log("---------------------------------------------------\n");
  process.exit(0);
}

/* ---------------- 1. Android project present? ---------------- */
if (!existsSync(path.join(androidDir, "gradlew")) && !existsSync(path.join(androidDir, "gradlew.bat"))) {
  console.error("\nandroid/ project not found. Run `npm run build:apk && npx cap add android` first.");
  process.exit(1);
}

/* ---------------- 2. Java ---------------- */
function findJava() {
  const candidates = [];
  if (process.env.JAVA_HOME) {
    candidates.push(path.join(process.env.JAVA_HOME, "bin", process.platform === "win32" ? "java.exe" : "java"));
  }
  candidates.push("java");
  for (const candidate of candidates) {
    const probe = spawnSync(candidate, ["-version"], { encoding: "utf8" });
    if (probe.error || probe.status !== 0) continue;
    const text = `${probe.stderr ?? ""}${probe.stdout ?? ""}`;
    const match = text.match(/version "(\d+)(?:\.(\d+))?/);
    const major = match ? Number(match[1]) : NaN;
    return { bin: candidate, major, raw: text.split("\n")[0].trim() };
  }
  return null;
}

const java = findJava();
if (!java) {
  skip("Java (JDK) was not found", [
    "Install JDK 17 (recommended for Android Gradle Plugin 8.7): https://adoptium.net/temurin/releases/?version=17",
    "Make sure `java -version` works in a new terminal, or set JAVA_HOME to the JDK folder.",
    "Then re-run build-apk.bat.",
  ]);
}
if (java.major < 17) {
  skip(`Java ${java.major} is too old (Android Gradle Plugin 8.7 needs JDK 17 or newer)`, [
    `Found: ${java.raw}`,
    "Install JDK 17: https://adoptium.net/temurin/releases/?version=17",
    "Point JAVA_HOME at the new JDK, then re-run build-apk.bat.",
  ]);
}
console.log(`[OK] Java ${java.major} detected`);

/* ---------------- 3. Android SDK ---------------- */
function findAndroidSdk() {
  const candidates = [process.env.ANDROID_HOME, process.env.ANDROID_SDK_ROOT].filter(Boolean);
  if (process.platform === "win32") {
    if (process.env.LOCALAPPDATA) candidates.push(path.join(process.env.LOCALAPPDATA, "Android", "Sdk"));
  } else if (process.platform === "darwin") {
    candidates.push(path.join(process.env.HOME ?? "", "Library", "Android", "sdk"));
  } else {
    candidates.push(path.join(process.env.HOME ?? "", "Android", "Sdk"));
  }
  for (const candidate of candidates) {
    const platforms = path.join(candidate, "platforms");
    const buildTools = path.join(candidate, "build-tools");
    if (existsSync(platforms) && readdirSync(platforms).length > 0 && existsSync(buildTools)) {
      return candidate;
    }
  }
  return null;
}

const sdk = findAndroidSdk();
if (!sdk) {
  skip("Android SDK was not found", [
    "Install Android Studio (bundles the SDK): https://developer.android.com/studio",
    "Open it once, then install SDK Platform 35 + Build-Tools (Settings → Languages & Frameworks → Android SDK).",
    "Or install only the command-line tools and set ANDROID_HOME to the SDK folder.",
    "Then re-run build-apk.bat, or open the project with `npx cap open android` and build from Android Studio.",
  ]);
}
console.log(`[OK] Android SDK detected at ${sdk}`);

/* ---------------- 4. Gradle build ---------------- */
const gradleArgs = [mode === "release" ? "assembleRelease" : "assembleDebug"];
console.log(`\nRunning Gradle: ${gradleArgs.join(" ")} (first run downloads Gradle + dependencies, this can take a few minutes)...\n`);

const gradleCmd = process.platform === "win32" ? "gradlew.bat" : "./gradlew";
const result = spawnSync(gradleCmd, gradleArgs, {
  cwd: androidDir,
  stdio: "inherit",
  shell: process.platform === "win32",
  env: {
    ...process.env,
    ANDROID_HOME: sdk,
    ANDROID_SDK_ROOT: sdk,
    ...(process.env.JAVA_HOME ? { JAVA_HOME: process.env.JAVA_HOME } : {}),
  },
});

if (result.error) {
  console.error("\nFailed to start Gradle:");
  console.error(result.error);
  process.exit(1);
}
if (result.status !== 0) {
  console.error(`\nGradle failed (exit code ${result.status}).`);
  console.error("Fix the error above, or build the APK from Android Studio: npx cap open android");
  process.exit(result.status ?? 1);
}

/* ---------------- 5. Collect the APK ---------------- */
function findApk(dir) {
  if (!existsSync(dir)) return null;
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (entry.endsWith(".apk")) return full;
  }
  // Gradle may nest output in a flavour/abi subfolder.
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const nested = findApk(path.join(dir, entry.name));
    if (nested) return nested;
  }
  return null;
}

const apk = findApk(gradleDir);
if (!apk) {
  console.error(`\nGradle reported success but no .apk was found in ${gradleDir}`);
  process.exit(1);
}

let versionName = "1.0";
try {
  const gradleFile = readFileSync(path.join(androidDir, "app", "build.gradle"), "utf8");
  versionName = gradleFile.match(/versionName\s+"([^"]+)"/)?.[1] ?? versionName;
} catch {
  /* keep default */
}

const distDir = path.resolve("dist");
mkdirSync(distDir, { recursive: true });
const target = path.join(distDir, `STREAKLY-${versionName}-${mode}.apk`);
copyFileSync(apk, target);
// Stable alias so the batch/shell wrappers and your phone downloads don't
// depend on the version number.
copyFileSync(apk, path.join(distDir, `STREAKLY-${mode}.apk`));

console.log("\n===================================================");
console.log(` APK built successfully (${mode})`);
console.log(` ${target}`);
console.log("===================================================");
if (mode === "debug") {
  console.log("Debug APKs are installable on any phone (enable \"Install unknown apps\").");
  console.log("For the Play Store, run: build-apk.bat release (configure signing in Android Studio first).");
}
