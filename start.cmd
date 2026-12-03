@echo off
cd /d "%~dp0"
start "Rewind TV" /min node scripts\serve.mjs
timeout /t 1 /nobreak >nul
start "" http://localhost:5173
echo Rewind TV en http://localhost:5173  (usa stop.cmd para parar)
