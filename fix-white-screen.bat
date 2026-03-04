@echo off
echo ========================================
echo Quick Fix: White Screen Issue
echo ========================================
echo.

echo [Step 1/4] Clearing Vite cache...
if exist node_modules\.vite (
    rmdir /s /q node_modules\.vite
    echo OK: Vite cache cleared
) else (
    echo INFO: No Vite cache found
)
echo.

echo [Step 2/4] Clearing dist folder...
if exist dist (
    rmdir /s /q dist
    echo OK: Dist folder cleared
) else (
    echo INFO: No dist folder found
)
echo.

echo [Step 3/4] Reinstalling dependencies...
echo This may take a few minutes...
call npm install
if %errorlevel% neq 0 (
    echo ERROR: npm install failed!
    pause
    exit /b 1
)
echo OK: Dependencies installed
echo.

echo [Step 4/4] Starting development server...
echo.
echo ========================================
echo Server starting...
echo ========================================
echo.
echo IMPORTANT:
echo 1. Clear your browser cache (Ctrl+Shift+Delete)
echo 2. Open http://localhost:5173
echo 3. Press F12 to check console for errors
echo 4. If still white screen, check console errors
echo.
echo Starting server now...
echo.

call npm run dev
