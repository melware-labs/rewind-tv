@echo off
cd /d "%~dp0"
if not exist .retrozap.pid (echo Rewind TV no esta en marcha & exit /b 0)
for /f %%p in (.retrozap.pid) do taskkill /PID %%p /F >nul 2>&1
del .retrozap.pid
echo Rewind TV parado.
