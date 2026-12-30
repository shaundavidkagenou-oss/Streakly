#!/usr/bin/env bash
# STREAKLY - One-Click APK Build for macOS / Linux
# Shaun David Studios
#
# Usage:
#   ./build-apk.sh            -> builds a debug APK (installable on any phone)
#   ./build-apk.sh release    -> builds a release APK (needs signing configured)
set -euo pipefail
MODE="${1:-debug}"

echo "==================================================="
echo "  STREAKLY - Build APK ($MODE)"
echo "  Shaun David Studios"
echo "==================================================="

if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js not found. Install from https://nodejs.org"
  exit 1
fi

echo "[1/6] Installing dependencies..."
npm install

echo "[2/6] Building static web app for APK (output: out/)..."
npm run build:apk
test -f out/index.html || { echo "No static export produced in out/"; exit 1; }

echo "[3/6] Adding Android platform (first run only)..."
if [ ! -d android ]; then
  npx cap add android
fi

echo "[4/6] Copying web assets and Android branding..."
npx cap copy android
npx cap sync android
node scripts/android-branding.mjs

echo "[5/6] Building the APK with Gradle..."
node scripts/build-android.mjs --mode "$MODE"

if [ -f "dist/STREAKLY-${MODE}.apk" ]; then
  echo "[OK] APK ready: dist/STREAKLY-${MODE}.apk"
  echo "Done. Copy that file to your phone to install it."
  exit 0
fi

echo "[6/6] Gradle was skipped - opening Android Studio instead..."
if ! npx cap open android; then
  echo
  echo "Android Studio was not found. You can still build the APK:"
  echo "  1) Install JDK 17 (https://adoptium.net) and the Android SDK (via Android Studio)"
  echo "  2) Set JAVA_HOME and ANDROID_HOME"
  echo "  3) Re-run ./build-apk.sh"
  echo "The Android project is ready at: android/"
fi
