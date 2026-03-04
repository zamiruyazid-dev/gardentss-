@echo off
echo ========================================
echo   DOD & Parent Login Redirect Test
echo ========================================
echo.

echo [1/5] Checking if backend is running...
curl -s http://localhost:5000/api/health >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Backend is not running!
    echo Please start backend: cd backend && npm start
    pause
    exit /b 1
)
echo [OK] Backend is running

echo.
echo [2/5] Checking if frontend is running...
curl -s http://localhost:5173 >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Frontend is not running!
    echo Please start frontend: npm run dev
    pause
    exit /b 1
)
echo [OK] Frontend is running

echo.
echo [3/5] Testing Parent Login API...
curl -s -X POST http://localhost:5000/api/auth/login/parent ^
  -H "Content-Type: application/json" ^
  -d "{\"phone\":\"0788123456\",\"password\":\"parent123\"}" >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARNING] Parent login API test failed
    echo This might be normal if test credentials don't exist
) else (
    echo [OK] Parent login API responding
)

echo.
echo [4/5] Testing DOD Login API...
curl -s -X POST http://localhost:5000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"username\":\"dod@garden.rw\",\"password\":\"dod123\"}" >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARNING] DOD login API test failed
    echo This might be normal if test credentials don't exist
) else (
    echo [OK] DOD login API responding
)

echo.
echo [5/5] Opening test pages...
start http://localhost:5173/login
timeout /t 2 /nobreak >nul

echo.
echo ========================================
echo   Test Instructions
echo ========================================
echo.
echo PARENT LOGIN TEST:
echo 1. Select "Parent" role
echo 2. Enter phone: 0788123456
echo 3. Enter password: parent123
echo 4. Click Login
echo 5. Verify: Redirects to /dashboard-parent
echo 6. Verify: EnhancedParentDashboard loads
echo.
echo DOD LOGIN TEST:
echo 1. Select "Director of Discipline" role
echo 2. Enter email: dod@garden.rw
echo 3. Enter password: dod123
echo 4. Click Login
echo 5. Verify: Redirects to /dashboard-director-discipline
echo 6. Verify: DODDashboardAdvanced loads
echo.
echo ========================================
echo   Expected Results
echo ========================================
echo.
echo [OK] Success message: "Mwakiriye neza!"
echo [OK] Smooth redirect (500ms)
echo [OK] Dashboard loads with all features
echo [OK] Real-time updates working
echo [OK] SMS integration active
echo [OK] No console errors
echo.
echo ========================================
echo   Documentation
echo ========================================
echo.
echo Full Guide: DOD_PARENT_LOGIN_REDIRECT_FIX.md
echo Quick Ref: QUICK_REF_LOGIN_REDIRECT.md
echo Visual: VISUAL_SUMMARY_LOGIN_REDIRECT.md
echo.
echo ========================================
echo   Status: READY FOR TESTING
echo ========================================
echo.
pause
