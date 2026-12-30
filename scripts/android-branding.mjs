// Applies the STREAKLY brand assets to the generated Capacitor Android project.
// Runs automatically from build-apk.bat / build-apk.sh (safe to re-run).
//
// Usage: node scripts/android-branding.mjs
import sharp from "sharp";
import { access, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { BRAND_BG, foregroundSvg, iconSvg } from "./generate-assets.mjs";

const RES = path.resolve("android/app/src/main/res");

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

async function writePng(file, buffer, resizeTo) {
  await mkdir(path.dirname(file), { recursive: true });
  let img = sharp(buffer);
  if (resizeTo) img = img.resize(resizeTo, resizeTo);
  await img.png({ compressionLevel: 9 }).toFile(file);
}

async function main() {
  if (!(await exists(RES))) {
    console.error(`Android project not found at ${RES}. Run "npx cap add android" first.`);
    process.exit(1);
  }

  // Launcher icons for every density (legacy + adaptive foreground/background).
  const densities = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
  };

  for (const [dir, size] of Object.entries(densities)) {
    const target = path.join(RES, dir);
    const legacy = Buffer.from(iconSvg({ size }));
    await writePng(path.join(target, "ic_launcher.png"), legacy);
    await writePng(path.join(target, "ic_launcher_round.png"), legacy);
    // Adaptive foreground: 108dp canvas, emblem inside the 66% safe zone.
    await writePng(
      path.join(target, "ic_launcher_foreground.png"),
      Buffer.from(foregroundSvg(Math.round(size * 2.25))),
    );
  }

  // Adaptive icon definition (API 26+): solid brand colour behind the emblem so
  // the launcher never shows a white/letterboxed tile.
  await writeFile(
    path.join(RES, "values", "ic_launcher_background.xml"),
    `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">${BRAND_BG}</color>
</resources>
`,
  );

  const adaptive = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
`;
  const mipmapAny = path.join(RES, "mipmap-anydpi-v26");
  await mkdir(mipmapAny, { recursive: true });
  await writeFile(path.join(mipmapAny, "ic_launcher.xml"), adaptive);
  await writeFile(path.join(mipmapAny, "ic_launcher_round.xml"), adaptive);

  // Splash artwork: dark brand canvas, centred emblem.
  for (const [dir, size] of Object.entries({
    "drawable-mdpi": 320,
    "drawable-hdpi": 480,
    "drawable-xhdpi": 640,
    "drawable-xxhdpi": 960,
    "drawable-xxxhdpi": 1280,
  })) {
    const emblemSize = Math.round(size * 0.38);
    const tile = await sharp(Buffer.from(iconSvg({ size: emblemSize * 2, background: false })))
      .resize(emblemSize, emblemSize)
      .png()
      .toBuffer();
    await mkdir(path.join(RES, dir), { recursive: true });
    await sharp({ create: { width: size, height: size, channels: 4, background: BRAND_BG } })
      .composite([{ input: tile, gravity: "center" }])
      .png({ compressionLevel: 9 })
      .toFile(path.join(RES, dir, "splash.png"));
  }

  // Dark theme everywhere in the native shell: eliminates the white flash and
  // the light status bar that would otherwise clash with the app's dark UI.
  // Landscape/portrait splash drawables get the same brand artwork, so rotating
  // or resuming the app never flashes a mismatched splash.
  const { readdir } = await import("node:fs/promises");
  const dirs = await readdir(RES);
  const splashDirs = dirs.filter((dir) => /^drawable-(port|land)-/.test(dir));
  for (const dir of splashDirs) {
    await writePng(
      path.join(RES, dir, "splash.png"),
      await sharp(path.join(RES, "drawable-xxhdpi", "splash.png"))
        .resize(dir.includes("xxxhdpi") ? 1280 : dir.includes("xxhdpi") ? 960 : dir.includes("xhdpi") ? 640 : dir.includes("hdpi") ? 480 : 320)
        .png()
        .toBuffer(),
    );
  }

  await writeFile(
    path.join(RES, "values", "streakly_theme.xml"),
    `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="colorPrimary">${BRAND_BG}</color>
    <color name="colorPrimaryDark">${BRAND_BG}</color>
    <color name="colorAccent">#22d3a6</color>
    <color name="splashBackground">${BRAND_BG}</color>
</resources>
`,
  );

  await writeFile(
    path.join(RES, "values", "styles.xml"),
    `<?xml version="1.0" encoding="utf-8"?>
<resources>

    <style name="AppTheme" parent="Theme.AppCompat.NoActionBar">
        <item name="colorPrimary">@color/colorPrimary</item>
        <item name="colorPrimaryDark">@color/colorPrimaryDark</item>
        <item name="colorAccent">@color/colorAccent</item>
        <item name="android:windowBackground">@color/splashBackground</item>
        <item name="android:statusBarColor">@color/splashBackground</item>
        <item name="android:navigationBarColor">@color/splashBackground</item>
        <item name="android:windowLightStatusBar">false</item>
    </style>

    <style name="AppTheme.NoActionBar" parent="Theme.AppCompat.NoActionBar">
        <item name="windowActionBar">false</item>
        <item name="windowNoTitle">true</item>
        <item name="android:windowBackground">@color/splashBackground</item>
        <item name="android:statusBarColor">@color/splashBackground</item>
        <item name="android:navigationBarColor">@color/splashBackground</item>
        <item name="android:windowLightStatusBar">false</item>
    </style>

    <style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">
        <item name="windowSplashScreenBackground">@color/splashBackground</item>
        <item name="windowSplashScreenAnimatedIcon">@mipmap/ic_launcher_foreground</item>
        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>
        <item name="android:windowBackground">@color/splashBackground</item>
        <item name="android:statusBarColor">@color/splashBackground</item>
        <item name="android:navigationBarColor">@color/splashBackground</item>
    </style>
</resources>
`,
  );

  console.log("Android launcher icons, splash screen and dark theme updated.");
  console.log("Note: android/ is generated — re-run this script after `npx cap add android`.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
