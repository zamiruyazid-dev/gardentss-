@echo off
echo ========================================
echo Starting Backend Server...
echo ========================================

cd backend
echo Current directory: %CD%

echo.
echo Starting server on port 5000...
node server.js

pause
