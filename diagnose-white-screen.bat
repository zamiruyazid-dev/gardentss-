@echo off
echo ========================================
echo White Screen Diagnostic Tool
echo ========================================
echo.

echo [1/5] Checking Node.js...
node --version
if %errorlevel% neq 0 (
    echo ERROR: Node.js not found!
    pause
    exit /b 1
)
echo OK: Node.js installed
echo.

echo [2/5] Checking package.json...
if exist package.json (
    echo OK: package.json found
) else (
    echo ERROR: package.json not found!
    pause
    exit /b 1
)
echo.

echo [3/5] Checking node_modules...
if exist node_modules (
    echo OK: node_modules found
) else (
    echo WARNING: node_modules not found. Run 'npm install'
)
echo.

echo [4/5] Checking critical files...
if exist src\main.tsx (
    echo OK: main.tsx found
) else (
    echo ERROR: main.tsx not found!
)

if exist src\app\App.tsx (
    echo OK: App.tsx found
) else (
    echo ERROR: App.tsx not found!
)

if exist index.html (
    echo OK: index.html found
) else (
    echo ERROR: index.html not found!
)
echo.

echo [5/5] Checking for common issues...
echo Checking for port conflicts...
netstat -ano | findstr :5173 >nul
if %errorlevel% equ 0 (
    echo WARNING: Port 5173 is in use. Kill the process or use a different port.
) else (
    echo OK: Port 5173 is available
)
echo.

echo ========================================
echo Diagnostic Complete!
echo ========================================
echo.
echo Next steps:
echo 1. If node_modules missing: npm install
echo 2. Clear browser cache (Ctrl+Shift+Delete)
echo 3. Run: npm run dev
echo 4. Open: http://localhost:5173
echo 5. Check browser console (F12) for errors
echo.
pause
