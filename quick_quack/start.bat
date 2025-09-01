@echo off
echo Starting QuickQuack Chat Application...
echo.

echo Starting MongoDB (make sure MongoDB is installed and running)
echo.

echo Starting Server...
start "QuickQuack Server" cmd /k "cd server && npm start"

timeout /t 3 /nobreak >nul

echo Starting Client...
start "QuickQuack Client" cmd /k "cd client && npm start"

echo.
echo Both server and client are starting...
echo Server will run on http://localhost:5000
echo Client will run on http://localhost:3000
echo.
pause
