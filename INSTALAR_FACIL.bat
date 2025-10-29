@echo off
title Instalador Automatico - Video Editor con Whisper
color 0A

echo.
echo ========================================================
echo            VIDEO EDITOR CON WHISPER LOCAL
echo              Instalacion Automatica
echo ========================================================
echo.
echo Este script instalara todo automaticamente:
echo   - Verificara Python
echo   - Instalara Whisper (gratis)
echo   - Instalara dependencias del backend
echo   - Instalara dependencias del frontend
echo.
echo Presiona cualquier tecla para comenzar...
pause >nul

cls
echo.
echo [1/5] Verificando Python...
echo.

python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python no esta instalado
    echo.
    echo SOLUCION:
    echo 1. Descarga Python desde: https://www.python.org/downloads/
    echo 2. Durante la instalacion, marca "Add Python to PATH"
    echo 3. Ejecuta este script nuevamente
    echo.
    start https://www.python.org/downloads/
    pause
    exit /b 1
)

echo [OK] Python instalado correctamente
echo.

echo [2/5] Instalando Whisper...
echo.
cd backend
pip install openai-whisper

if %errorlevel% neq 0 (
    echo [ERROR] No se pudo instalar Whisper
    pause
    exit /b 1
)

echo [OK] Whisper instalado
echo.

echo [3/5] Instalando dependencias del backend...
echo.
call npm install

if %errorlevel% neq 0 (
    echo [ERROR] Error instalando dependencias del backend
    pause
    exit /b 1
)

echo [OK] Backend listo
echo.

echo [4/5] Instalando dependencias del frontend...
echo.
cd ..\frontend
call npm install

if %errorlevel% neq 0 (
    echo [ERROR] Error instalando dependencias del frontend
    pause
    exit /b 1
)

echo [OK] Frontend listo
echo.

echo [5/5] Verificando instalacion...
echo.
cd ..
node verificar_whisper.js

echo.
echo ========================================================
echo            INSTALACION COMPLETADA
echo ========================================================
echo.
echo Todo esta listo para usar!
echo.
echo Para iniciar el editor:
echo   1. Ejecuta: START_EDITOR.bat
echo.
echo O manualmente:
echo   1. Abre una terminal y ejecuta: cd backend ^&^& npm start
echo   2. Abre otra terminal y ejecuta: cd frontend ^&^& npm run dev
echo   3. Abre: http://localhost:3000/editor
echo.
pause

