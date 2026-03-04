@echo off
echo ========================================
echo WHITE SCREEN FIX VERIFICATION
echo ========================================
echo.

echo [1/5] Running diagnostic...
node diagnose-white-screen-deep.js
echo.

echo [2/5] Checking if servers are running...
echo.
echo Checking backend (port 5000)...
curl -s http://localhost:5000/api/health >nul 2>&1
if %errorlevel% equ 0 (
    echo   ✅ Backend is running
) else (
    echo   ❌ Backend is NOT running
    echo   Run: cd backend ^&^& npm start
)

echo.
echo Checking frontend (port 5173)...
curl -s http://localhost:5173 >nul 2>&1
if %errorlevel% equ 0 (
    echo   ✅ Frontend is running
) else (
    echo   ❌ Frontend is NOT running
    echo   Run: npm run dev
)

echo.
echo [3/5] Checking critical files...
if exist "src\app\App.tsx" (
    echo   ✅ App.tsx exists
) else (
    echo   ❌ App.tsx missing
)

if exist "src\app\contexts\AuthContext.tsx" (
    echo   ✅ AuthContext.tsx exists
) else (
    echo   ❌ AuthContext.tsx missing
)

if exist "src\app\components\ErrorBoundary.tsx" (
    echo   ✅ ErrorBoundary.tsx exists
) else (
    echo   ❌ ErrorBoundary.tsx missing
)

echo.
echo [4/5] Checking for React duplicates...
if exist "node_modules\react" (
    echo   ✅ React installed
    if exist "node_modules\.pnpm\react" (
        echo   ⚠️  Multiple React installations detected
        echo   Run: npm dedupe react react-dom
    ) else (
        echo   ✅ Single React installation
    )
) else (
    echo   ❌ React not installed
    echo   Run: npm install
)

echo.
echo [5/5] Checking Vite cache...
if exist "node_modules\.vite" (
    echo   ⚠️  Vite cache exists (may cause issues)
    echo   Consider clearing: rmdir /s /q node_modules\.vite
) else (
    echo   ✅ Vite cache is clean
)

echo.
echo ========================================
echo VERIFICATION COMPLETE
echo ========================================
echo.
echo Next steps:
echo 1. If servers not running, start them
echo 2. Open http://localhost:5173
echo 3. Clear browser cache (Ctrl+Shift+Delete)
echo 4. Hard refresh (Ctrl+Shift+R)
echo.
echo If white screen persists:
echo - Check diagnostic-report.json
echo - Run: FIX_WHITE_SCREEN_DEEP.bat
echo ========================================
pause
