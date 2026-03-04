@echo off
echo Restarting backend server to fix API errors...
cd backend
taskkill /f /im node.exe 2>nul
timeout /t 2 /nobreak >nul
echo Starting backend server...
start "Backend Server" cmd /k "npm start"
echo Backend server restarted!
echo Wait 10 seconds then refresh your browser
pause