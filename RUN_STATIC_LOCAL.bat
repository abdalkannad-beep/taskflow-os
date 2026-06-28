@echo off
title TaskFlow OS - Static Server
cd /d "%~dp0GO_SERVER_READY"
echo Starting TaskFlow OS static server on http://127.0.0.1:5500
echo If Python is not installed, use VS Code Go Server on GO_SERVER_READY folder.
python -m http.server 5500
pause
