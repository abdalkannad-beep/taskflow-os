@echo off
setlocal
cd /d "%~dp0"
title TaskFlow OS Launcher
echo ===============================================
echo  TaskFlow OS - Full Website Launcher
echo ===============================================
echo.
echo [1/3] Installing web dependencies...
call npm install

echo.
echo [2/3] Starting API server on http://127.0.0.1:8000 ...
start "TaskFlow API" cmd /k "cd /d "%~dp0apps\api" && if not exist .venv python -m venv .venv && call .venv\Scripts\activate && python -m pip install --upgrade pip && pip install -r requirements.txt && python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000"

echo.
echo [3/3] Starting web app on http://127.0.0.1:5173 ...
start "TaskFlow Web" cmd /k "cd /d "%~dp0apps\web" && npm install && npm run dev"

timeout /t 5 /nobreak > nul
start http://127.0.0.1:5173
echo.
echo If login is not needed, click: Enter Demo Mode / دخول تجريبي
echo Keep both opened terminal windows running.
pause
