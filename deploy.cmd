@echo off
setlocal EnableExtensions EnableDelayedExpansion
chcp 65001 >nul 2>&1
title BIANTIE LA - NFC Chat Kit - Deploy

echo ============================================================
echo   BIANTIE LA  /  NFC One-Tap Chat Kit
echo   Build and publish your own private chat node
echo ============================================================
echo.

cd /d "%~dp0"
set "DEPLOY_LOG=%TEMP%\ntagio-deploy.log"

rem ---- 1. locate node --------------------------------------------------
set "NODE_EXE="
if exist "node\node.exe" set "NODE_EXE=%CD%\node\node.exe"
if not defined NODE_EXE for %%P in (node.exe) do if not "%%~$PATH:P"=="" set "NODE_EXE=%%~$PATH:P"
if not defined NODE_EXE if exist "%ProgramFiles%\nodejs\node.exe" set "NODE_EXE=%ProgramFiles%\nodejs\node.exe"
if not defined NODE_EXE if exist "%ProgramFiles(x86)%\nodejs\node.exe" set "NODE_EXE=%ProgramFiles(x86)%\nodejs\node.exe"
if not defined NODE_EXE if exist "%LOCALAPPDATA%\Programs\nodejs\node.exe" set "NODE_EXE=%LOCALAPPDATA%\Programs\nodejs\node.exe"
if not defined NODE_EXE goto no_node

for %%I in ("%NODE_EXE%") do set "NODEDIR=%%~dpI"
set "PATH=%NODEDIR%;%PATH%"
echo [1/4] Node found
"%NODE_EXE%" --version
echo.

echo [2/4] Installing dependencies
if exist "node_modules\.package-lock.json" (
  echo       already installed - skipping
) else (
  call npm install --no-audit --no-fund
  if errorlevel 1 goto fail_deps
)
echo.

echo [3/4] Preparing the web app
if exist "dist\index.html" (
  echo       using the prebuilt app - skipping build
) else (
  call npm run build
  if errorlevel 1 goto fail_build
  if not exist "dist\index.html" goto fail_build
  echo       dist\index.html created
)
echo.

echo [4/4] Publishing to Cloudflare

rem -- Step 4a: make sure we are logged in. Checked explicitly instead of
rem -- guessing from error text, so a cancelled login is always caught.
call npx --yes wrangler whoami > "%DEPLOY_LOG%" 2>&1
findstr /I /C:"You are logged in" "%DEPLOY_LOG%" >nul
if errorlevel 1 (
  echo       Not logged in yet. A browser window will open next -
  echo       sign in to Cloudflare and click "Allow".
  echo.
  call npx --yes wrangler login
  if errorlevel 1 goto fail_login
  echo.
)

rem -- Step 4b: deploy. CI=1 makes wrangler fail with a readable message
rem -- instead of waiting on a prompt we cannot see (first-run subdomain).
set "CI=1"
call npx --yes wrangler deploy --keep-vars > "%DEPLOY_LOG%" 2>&1
set "RC=%ERRORLEVEL%"
set "CI="
if not "%RC%"=="0" (
  findstr /I /C:"subdomain" "%DEPLOY_LOG%" >nul
  if not errorlevel 1 goto need_subdomain
  type "%DEPLOY_LOG%"
  goto fail
)

set "LIVE_URL="
for /f "tokens=*" %%L in ('findstr /R /C:"https://.*\.workers\.dev" "%DEPLOY_LOG%"') do (
  set "LINE=%%L"
  for /f "tokens=* delims= " %%U in ("!LINE!") do set "LIVE_URL=%%U"
)
if not defined LIVE_URL (
  echo       Deployed, but the address could not be read. Open:
  echo       https://dash.cloudflare.com  ^>  Workers and Pages
  type "%DEPLOY_LOG%"
  goto done_nourl
)

> "deployed-url.txt" echo !LIVE_URL!

echo.
echo ============================================================
echo   YOUR NODE IS LIVE
echo.
echo   !LIVE_URL!
echo ============================================================
echo.
echo   IMPORTANT - do this NOW: open that link and create your first
echo   room. The first person to create a room becomes the owner of
echo   this node, and from then on strangers cannot create rooms.
echo   Then open Settings - the app shows the exact NFC link to
echo   write onto your tag, and your private Owner link to save.
echo.
echo   Tag link shape:
echo   !LIVE_URL!/#room=YOURROOM^&pwd=YOURPASSWORD
echo.
echo   Saved to: deployed-url.txt
echo.
start "" "!LIVE_URL!"
echo Press any key to close this window.
pause >nul
exit /b 0

:need_subdomain
echo.
echo ============================================================
echo   ONE MORE STEP - one time only, free
echo ============================================================
echo.
echo   Your Cloudflare account has no workers.dev subdomain yet.
echo   Cloudflare must create that address once before anything
echo   can be published to it.
echo.
echo   1. Open  https://dash.cloudflare.com
echo   2. Go to  Workers and Pages
echo   3. Click  "Set up a subdomain" and choose any name
echo   4. Come back and double-click deploy.cmd again
echo.
echo   Full log: %DEPLOY_LOG%
echo.
echo Press any key to close this window.
pause >nul
exit /b 1

:done_nourl
echo.
echo Press any key to close this window.
pause >nul
exit /b 0

:no_node
echo [1/4] Node.js was not found on this computer.
echo.
echo   Node.js is required once, to build and publish the app.
echo   1. Go to  https://nodejs.org  and download the LTS version.
echo   2. Install it with all default options.
echo   3. Close this window and double-click deploy.cmd again.
echo.
echo   No Node.js is needed after deployment - and none is needed
echo   on the phones that tap your tag.
echo.
echo Press any key to close this window.
pause >nul
exit /b 1

:fail_deps
echo.
echo Dependencies could not be installed - the computer is probably
echo offline, or a firewall is blocking npm.
echo.
echo   Log (if created): %DEPLOY_LOG%
echo   Nothing was published. Fix the connection and run deploy.cmd
echo   again.
echo.
echo Press any key to close this window.
pause >nul
exit /b 1

:fail_build
echo.
echo The build step failed, so nothing was published.
echo.
echo   Log: %DEPLOY_LOG%
echo   Run deploy.cmd again after fixing it - nothing is half-written.
echo.
echo Press any key to close this window.
pause >nul
exit /b 1

:fail_login
echo.
echo Cloudflare login did not complete.
echo.
echo   Run deploy.cmd again and click "Allow" in the browser window
echo   that opens. Nothing was published.
echo.
echo Press any key to close this window.
pause >nul
exit /b 1

:fail
echo.
echo Deployment stopped. The reason is printed above.
echo Common causes:
echo   - no internet connection
echo   - Cloudflare login was cancelled
echo   - the chosen account is not allowed to run Workers
echo Run deploy.cmd again after fixing it - nothing is half-written.
echo.
echo Full log: %DEPLOY_LOG%
echo.
echo Press any key to close this window.
pause >nul
exit /b 1
