@echo off
cd /d "%~dp0"
start "RetroZap" /min node scripts\serve.mjs
timeout /t 1 /nobreak >nul
start "" http://localhost:5173
echo RetroZap en http://localhost:5173  (usa stop.cmd para parar)
