@echo off
echo ========================================
echo FIXING WHITE SCREEN ERROR
echo ========================================
echo.

cd backend
node fix-white-screen.js

echo.
echo ========================================
echo ✅ FIX COMPLETE!
echo ========================================
echo.
echo Next: Restart frontend with: npm run dev
echo.
pause
