@echo off
echo ========================================
echo   Sistema de Gestao de Logistica
echo ========================================
echo.
echo Iniciando servidor...
echo.

REM Verificar se o Node.js está instalado
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERRO: Node.js nao encontrado!
    echo Por favor, instale o Node.js em: https://nodejs.org/
    pause
    exit /b 1
)

REM Verificar se as dependências estão instaladas
if not exist "node_modules" (
    echo Instalando dependencias...
    npm install
    echo.
)

REM Iniciar o servidor
echo Iniciando servidor na porta 3000...
echo.
echo Acesse: http://192.168.2.15:3000
echo.
echo Para parar o servidor, pressione Ctrl+C
echo.
npm start
