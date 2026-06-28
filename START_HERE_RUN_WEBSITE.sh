#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
echo "[1/3] Installing web dependencies..."
npm install
echo "[2/3] Preparing Python API..."
(cd apps/api && python -m pip install -q -r requirements.txt)
echo "[3/3] Starting API and web app..."
(cd apps/api && python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000) &
API_PID=$!
(cd apps/web && npm install && npm run dev) &
WEB_PID=$!
echo "Open http://127.0.0.1:5173"
wait $API_PID $WEB_PID
