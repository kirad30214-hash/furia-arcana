@echo off
rem Abre sempre a versao mais nova do jogo, com o seu save normal.
set ELECTRON_RUN_AS_NODE=
start "" "%~dp0app\node_modules\electron\dist\electron.exe" "%~dp0app"
