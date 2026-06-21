@echo off
echo ================================
echo   Odoo Cafe POS - Windows Start
echo ================================
echo.

echo [1/2] Starting Backend (port 3001)...
cd backend
npm install --omit=dev
if %errorlevel% neq 0 (
    echo ERROR: npm install failed
    pause
    exit /b 1
)
start "Cafe POS Backend" cmd /k "node dist/index.js"
cd ..

echo.
echo [2/2] Starting Frontend (port 3000)...
cd frontend
npm install
if %errorlevel% neq 0 (
    echo ERROR: npm install failed
    pause
    exit /b 1
)
start "Cafe POS Frontend" cmd /k "npm run dev"
cd ..

echo.
echo ================================
echo   Both servers started!
echo   Frontend: http://localhost:3000
echo   Backend:  http://localhost:3001
echo   Login: admin@cafe.com / admin123
echo ================================
pause
