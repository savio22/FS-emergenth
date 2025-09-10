@echo off
title Sistema de Fiado - Iniciando...
color 0A

echo.
echo Sistema de Fiado - Iniciando...
echo.

echo Verificando Node.js...
cmd /c "node --version" >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo ❌ Node.js nao encontrado!
    echo.
    echo Para instalar:
    echo 1. Acesse: https://nodejs.org/
    echo 2. Baixe a versao LTS
    echo 3. Instale e reinicie o computador
    echo.
    echo Depois execute este arquivo novamente.
    echo.
    pause
    exit /b 1
)

echo ✅ Node.js encontrado!
echo.

echo Instalando dependencias...
if exist "pnpm-lock.yaml" (
    echo Usando pnpm...
    cmd /c "pnpm install"
) else (
    echo Usando npm...
    cmd /c "npm install"
)

echo.
echo Iniciando servidor...
echo.
echo 🌐 Sistema sera aberto em: http://localhost:3000
echo 🔑 PINs: Caixa: 1234 | Admin: 9999
echo.

if exist "pnpm-lock.yaml" (
    start http://localhost:3000
    cmd /c "pnpm dev"
) else (
    start http://localhost:3000
    cmd /c "npm run dev"
)

