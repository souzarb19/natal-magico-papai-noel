@echo off
chcp 65001 >nul
echo ========================================================
echo   NATAL MAGICO 2026 - Videos Personalizados Papai Noel
echo ========================================================
if not exist "node_modules" (
    echo Instalando dependencias pela primeira vez...
    call npm install
)
echo Iniciando servidor local (acessivel em qualquer navegador)...
call npm run dev -- --host --open
pause
