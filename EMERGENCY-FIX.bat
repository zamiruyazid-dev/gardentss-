@echo off
echo ========================================
echo EMERGENCY WHITE SCREEN FIX
echo ========================================
echo.

echo [1/4] Killing processes...
taskkill /F /IM node.exe 2>nul
timeout /t 2 >nul

echo [2/4] Clearing caches...
if exist node_modules\.vite rmdir /s /q node_modules\.vite
if exist dist rmdir /s /q dist

echo [3/4] Starting backend...
start cmd /k "cd backend && npm start"
timeout /t 5 >nul

echo [4/4] Starting frontend...
start cmd /k "npm run dev"

echo.
echo ========================================
echo DONE! Check browser console (F12)
echo ========================================
echo.
echo Open: http://localhost:5173
echo.
pause
