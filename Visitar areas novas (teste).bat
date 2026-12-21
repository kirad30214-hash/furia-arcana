@echo off
rem Abre o jogo num perfil separado (Nv 82, todas as regioes). Nao mexe no seu save.
set ELECTRON_RUN_AS_NODE=
set "FURIA_DADOS=%~dp0app\perfil-visita"
start "" "%~dp0app\node_modules\electron\dist\electron.exe" "%~dp0app"
