@echo off
REM STREAKLY - One-Click APK Build for Windows
REM Shaun David Studios
REM
REM Usage:
REM   build-apk.bat           -> builds a debug APK (installable on any phone)
REM   build-apk.bat release   -> builds a release APK (needs signing configured)
setlocal
set MODE=debug
if /I "%~1"=="release" set MODE=release

echo ===================================================
echo   STREAKLY - Build APK (%MODE%)
echo   Shaun David Studios
echo ===================================================
echo.

REM Check Node
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
  echo [ERROR] Node.js not found. Install from https://nodejs.org
  pause
  exit /b 1
)
echo [OK] Node detected

echo [1/6] Installing dependencies...
call npm install
if %ERRORLEVEL% NEQ 0 ( echo Install failed & pause & exit /b 1)

echo [2/6] Building static web app for APK (output: out\)...
call npm run build:apk
if %ERRORLEVEL% NEQ 0 ( echo Build failed & pause & exit /b 1)
if not exist "out\index.html" ( echo No static export produced in out\ & pause & exit /b 1)

echo [3/6] Adding Android platform (first run only)...
if not exist "android" (
  call npx cap add android
  if %ERRORLEVEL% NEQ 0 ( echo Capacitor add android failed & pause & exit /b 1)
)

echo [4/6] Copying web assets and Android branding...
call npx cap copy android
if %ERRORLEVEL% NEQ 0 ( echo Capacitor copy failed & pause & exit /b 1)
call npx cap sync android
if %ERRORLEVEL% NEQ 0 ( echo Capacitor sync failed & pause & exit /b 1)
node scripts\android-branding.mjs
if %ERRORLEVEL% NEQ 0 ( echo Android branding failed & pause & exit /b 1)

echo [5/6] Building the APK with Gradle...
node scripts\build-android.mjs --mode %MODE%
if %ERRORLEVEL% NEQ 0 ( echo Gradle build failed & pause & exit /b 1)
if exist "dist\STREAKLY-%MODE%.apk" (
  echo [OK] APK ready: dist\STREAKLY-%MODE%.apk
  echo.
  echo Done. Copy that file to your phone to install it.
  pause
  exit /b 0
)

echo [6/6] Gradle was skipped - opening Android Studio instead...
call npx cap open android
if %ERRORLEVEL% NEQ 0 (
  echo.
  echo Android Studio was not found. You can still build the APK:
  echo   1^) Install JDK 17  ^(https://adoptium.net^) and the Android SDK ^(via Android Studio^)
  echo   2^) Set JAVA_HOME and ANDROID_HOME
  echo   3^) Re-run build-apk.bat
  echo The Android project is ready at: android\
)
pause
