@echo off
cd /d "%~dp0"
set GAME=../app
node qa/testar.mjs
pause
