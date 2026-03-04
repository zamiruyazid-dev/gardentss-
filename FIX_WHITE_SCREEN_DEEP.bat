@echo off
echo ========================================
echo DEEP WHITE SCREEN FIX - COMPREHENSIVE
echo ========================================
echo.

REM Kill all node processes
echo [1/8] Killing all Node processes...
taskkill /F /IM node.exe 2>nul
timeout /t 2 >nul

REM Clear all caches
echo [2/8] Clearing all caches...
if exist "node_modules\.vite" rmdir /s /q "node_modules\.vite"
if exist "node_modules\.cache" rmdir /s /q "node_modules\.cache"
if exist "dist" rmdir /s /q "dist"
if exist "dev-dist" rmdir /s /q "dev-dist"
if exist ".vite" rmdir /s /q ".vite"

REM Clear browser storage
echo [3/8] Clearing browser storage...
echo Please clear browser cache manually: Ctrl+Shift+Delete

REM Reinstall dependencies
echo [4/8] Reinstalling dependencies...
call npm install

REM Fix React hooks
echo [5/8] Fixing React hooks...
call npm dedupe react react-dom

REM Rebuild Vite
echo [6/8] Rebuilding Vite...
call npm run build 2>nul

REM Start backend
echo [7/8] Starting backend server...
cd backend
start "Backend Server" cmd /k "npm start"
cd ..
timeout /t 5 >nul

REM Start frontend
echo [8/8] Starting frontend server...
start "Frontend Server" cmd /k "npm run dev"

echo.
echo ========================================
echo FIX COMPLETE!
echo ========================================
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5173
echo.
echo If white screen persists:
echo 1. Open browser DevTools (F12)
echo 2. Check Console for errors
echo 3. Clear Application Storage
echo 4. Hard refresh (Ctrl+Shift+R)
echo ========================================
pause
