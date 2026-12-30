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
// Android Studio bundles a JDK (JetBrains Runtime) and the Android SDK, but it
// does not usually add `java` to PATH or set JAVA_HOME — so look for Studio's
// bundled JDK directly instead of telling the user to install another JDK.
function studioDirs() {
  const dirs = [];
  const { LOCALAPPDATA, ProgramFiles, ProgramFilesX86, HOME } = process.env;
  if (process.platform === "win32") {
    if (LOCALAPPDATA) dirs.push(path.join(LOCALAPPDATA, "Programs", "Android Studio"));
    if (ProgramFiles) {
      dirs.push(path.join(ProgramFiles, "Android", "Android Studio"));
      dirs.push(path.join(ProgramFiles, "Android Studio"));
    }
    if (ProgramFilesX86) dirs.push(path.join(ProgramFilesX86, "Android", "Android Studio"));
  } else if (process.platform === "darwin") {
    dirs.push("/Applications/Android Studio.app/Contents");
    if (HOME) dirs.push(path.join(HOME, "Applications", "Android Studio.app", "Contents"));
  } else {
    if (HOME) dirs.push(path.join(HOME, "android-studio"));
    dirs.push("/opt/android-studio");
    dirs.push("/usr/local/android-studio");
    dirs.push("/snap/android-studio/current/android-studio");
  }
  return dirs.filter(Boolean).map((dir) => path.normalize(dir));
}

function jdkHomeFrom(bin) {
  // <jdk>/bin/java -> <jdk>
  return path.dirname(path.dirname(bin));
}

function probeJava(bin) {
  const probe = spawnSync(bin, ["-version"], { encoding: "utf8" });
  if (probe.error || probe.status !== 0) return null;
  const text = `${probe.stderr ?? ""}${probe.stdout ?? ""}`;
  const match = text.match(/version "(\d+)(?:\.(\d+))?/);
  return {
    bin,
    home: jdkHomeFrom(bin),
    major: match ? Number(match[1]) : NaN,
    raw: text.split("\n")[0].trim(),
  };
}

function findJava() {
  const exe = process.platform === "win32" ? "java.exe" : "java";
  const candidates = [];

  if (process.env.JAVA_HOME) candidates.push(path.join(process.env.JAVA_HOME, "bin", exe));
  candidates.push("java");

  for (const studio of studioDirs()) {
    candidates.push(path.join(studio, "jbr", "bin", exe)); // Android Studio bundled JDK
  }

  if (process.platform === "win32") {
    const { ProgramFiles, ProgramFilesX86 } = process.env;
    for (const root of [ProgramFiles, ProgramFilesX86].filter(Boolean)) {
      candidates.push(path.join(root, "Java", "jdk-17", "bin", exe));
      candidates.push(path.join(root, "Eclipse Adoptium", "jdk-17", "bin", exe));
    }
  } else if (process.platform === "darwin") {
    candidates.push("/Library/Java/JavaVirtualMachines/temurin-17.jdk/Contents/Home/bin/java");
    candidates.push("/usr/bin/java");
  } else {
    candidates.push("/usr/lib/jvm/java-17-openjdk/bin/java");
    candidates.push("/usr/lib/jvm/java-17-openjdk-amd64/bin/java");
    candidates.push("/usr/bin/java");
  }

  for (const candidate of candidates) {
    const result = probeJava(candidate);
    if (!result) continue;
    // Prefer the first usable JDK 17+; otherwise keep the first one we saw.
    if (result.major >= 17) return result;
  }
  for (const candidate of candidates) {
    const result = probeJava(candidate);
    if (result) return result;
  }
  return null;
}

const java = findJava();
if (!java) {
  skip("Java (JDK) was not found", [
    "Install Android Studio (it bundles a JDK): https://developer.android.com/studio",
    "Or install JDK 17: https://adoptium.net/temurin/releases/?version=17",
    "If Android Studio is installed in a custom folder, set JAVA_HOME to that folder's `jbr` subfolder.",
    "Then re-run build-apk.bat.",
  ]);
}
if (java.major < 17) {
  skip(`Java ${java.major} is too old (Android Gradle Plugin 8.7 needs JDK 17 or newer)`, [
    `Found: ${java.raw}`,
    "Install Android Studio (bundles JDK 21) or JDK 17: https://adoptium.net/temurin/releases/?version=17",
    "Point JAVA_HOME at the newer JDK, then re-run build-apk.bat.",
  ]);
}
console.log(`[OK] Java ${java.major} detected (${java.bin})`);

/* ---------------- 3. Android SDK ---------------- */
function findAndroidSdk() {
  const candidates = [process.env.ANDROID_HOME, process.env.ANDROID_SDK_ROOT].filter(Boolean);
  if (process.platform === "win32") {
    if (process.env.LOCALAPPDATA) candidates.push(path.join(process.env.LOCALAPPDATA, "Android", "Sdk"));
  } else if (process.platform === "darwin") {
    candidates.push(path.join(process.env.HOME ?? "", "Library", "Android", "sdk"));
  } else {
    candidates.push(path.join(process.env.HOME ?? "", "Android", "Sdk"));
    candidates.push(path.join(process.env.HOME ?? "", "Android", "sdk"));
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

let sdk = findAndroidSdk();
if (!sdk) {
  skip("Android SDK was not found", [
    "Install Android Studio (it bundles the SDK): https://developer.android.com/studio",
    "Open Android Studio once and let the setup wizard finish (it installs the SDK to %LOCALAPPDATA%\\Android\\Sdk on Windows).",
    "In Android Studio: Settings → Languages & Frameworks → Android SDK → install \"Android 15.0 (API 35)\" + Build-Tools.",
    "If your SDK lives elsewhere, set ANDROID_HOME to that folder, then re-run build-apk.bat.",
  ]);
}
console.log(`[OK] Android SDK detected at ${sdk}`);

// Concrete check: Gradle needs the exact platform + build-tools versions that
// android/variables.gradle asks for.
try {
  const variables = readFileSync(path.join(androidDir, "variables.gradle"), "utf8");
  const compileSdk = variables.match(/compileSdkVersion\s*=\s*(\d+)/)?.[1];
  if (compileSdk) {
    const platformDir = path.join(sdk, "platforms", `android-${compileSdk}`);
    if (!existsSync(platformDir)) {
      skip(`Android SDK Platform ${compileSdk} is not installed`, [
        `Easiest: open Android Studio → Settings → Languages & Frameworks → Android SDK → check "Android ${Number(compileSdk) - 1}.0 (API ${compileSdk})" → Apply.`,
        `Or, with the SDK command-line tools: sdkmanager "platforms;android-${compileSdk}" "build-tools;${compileSdk}.0.0"`,
        "Then re-run build-apk.bat.",
      ]);
    }
  }
} catch {
  /* variables.gradle is optional — Gradle will report a missing platform itself */
}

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
    JAVA_HOME: process.env.JAVA_HOME || java.home,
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
