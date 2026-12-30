#!/usr/bin/env bash
# STREAKLY - One-Click APK Build for macOS / Linux
# Shaun David Studios
set -euo pipefail
export STREAKLY_STATIC_EXPORT=1

echo "==================================================="
echo "  STREAKLY - Build APK"
echo "  Shaun David Studios"
echo "==================================================="

if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js not found. Install from https://nodejs.org"
  exit 1
fi

echo "[1/5] Installing dependencies..."
npm install

echo "[2/5] Building static web app for APK (output: out/)..."
npm run build:apk
test -f out/index.html || { echo "No static export produced in out/"; exit 1; }

echo "[3/5] Adding Android platform (first run only)..."
if [ ! -d android ]; then
  npx cap add android
fi

echo "[4/5] Copying web assets and Android branding..."
npx cap copy android
npx cap sync android
node scripts/android-branding.mjs

echo "[5/5] Opening Android Studio..."
echo "In Android Studio: Build > Generate Signed APK / Bundle"
echo "APK will be at android/app/build/outputs/apk/"
npx cap open android
