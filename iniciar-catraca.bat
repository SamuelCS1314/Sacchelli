@echo off
title Sacchelli Acesso - Sistema e Catraca
echo Iniciando integracao com a catraca Intelbras CT 3000...
start "Ponte Catraca CT 3000" cmd /k "cd /d "%~dp0integracao-catraca" && python ponte_intelbras.py"

echo Iniciando o site local...
start "Site Sacchelli" cmd /k "cd /d "%~dp0" && npm run dev"

timeout /t 3 >nul
start http://localhost:5173