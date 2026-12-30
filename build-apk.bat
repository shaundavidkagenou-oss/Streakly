@echo off
REM STREAKLY - One-Click APK Build for Windows
REM Shaun David Studios
setlocal
set STREAKLY_STATIC_EXPORT=1

echo ===================================================
echo   STREAKLY - Build APK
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

echo [1/5] Installing dependencies...
call npm install
if %ERRORLEVEL% NEQ 0 ( echo Install failed & pause & exit /b 1)

echo [2/5] Building static web app for APK (output: out\)...
call npm run build:apk
if %ERRORLEVEL% NEQ 0 ( echo Build failed & pause & exit /b 1)
if not exist "out\index.html" ( echo No static export produced in out\ & pause & exit /b 1)

echo [3/5] Adding Android platform (first run only)...
if not exist "android" (
  call npx cap add android
  if %ERRORLEVEL% NEQ 0 ( echo Capacitor add android failed & pause & exit /b 1)
)

echo [4/5] Copying web assets and Android branding...
call npx cap copy android
if %ERRORLEVEL% NEQ 0 ( echo Capacitor copy failed & pause & exit /b 1)
call npx cap sync android
if %ERRORLEVEL% NEQ 0 ( echo Capacitor sync failed & pause & exit /b 1)
node scripts\android-branding.mjs
if %ERRORLEVEL% NEQ 0 ( echo Android branding failed & pause & exit /b 1)

echo [5/5] Opening Android Studio...
echo.
echo ===================================================
echo  DONE. In Android Studio: Build ^> Generate Signed APK / Bundle
echo  APK will be at android\app\build\outputs\apk\
echo ===================================================
call npx cap open android
pause
