@echo off
setlocal
cd /d "%~dp0"

echo ==========================================
echo   HireSaathi - Apna Job ^& Resume Saathi
echo ==========================================

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is required ^(v22.5+ or v24 recommended^). Download from https://nodejs.org
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installing frontend packages...
  call npm install
  if errorlevel 1 exit /b 1
)

if not exist "backend\node_modules" (
  echo Installing local server packages...
  call npm --prefix backend install
  if errorlevel 1 exit /b 1
)

if not exist "dist\index.html" (
  echo Building HireSaathi interface...
  call npm run build
  if errorlevel 1 exit /b 1
)

if not exist "backend\dist\server.js" (
  echo Building HireSaathi local server...
  call npm --prefix backend run build
  if errorlevel 1 exit /b 1
)

echo.
echo Starting HireSaathi on http://localhost:4000
echo Keep this window open while using HireSaathi.
start "" http://localhost:4000
node backend\dist\server.js
