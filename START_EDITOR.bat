@echo off
title Video Editor - Iniciando...
color 0B

echo.
echo ========================================================
echo              VIDEO EDITOR CON WHISPER
echo               Iniciando servidores...
echo ========================================================
echo.

REM Verificar si los modulos estan instalados
if not exist "backend\node_modules" (
    echo [ERROR] Backend no instalado
    echo Ejecuta primero: INSTALAR_FACIL.bat
    pause
    exit /b 1
)

if not exist "frontend\node_modules" (
    echo [ERROR] Frontend no instalado
    echo Ejecuta primero: INSTALAR_FACIL.bat
    pause
    exit /b 1
)

REM Iniciar backend en una nueva ventana
echo [1/2] Iniciando backend...
start "Video Editor - Backend" cmd /k "cd backend && npm start"

REM Esperar 3 segundos
timeout /t 3 /nobreak >nul

REM Iniciar frontend en otra ventana
echo [2/2] Iniciando frontend...
start "Video Editor - Frontend" cmd /k "cd frontend && npm run dev"

REM Esperar 5 segundos
timeout /t 5 /nobreak >nul

echo.
echo ========================================================
echo              EDITOR INICIADO CORRECTAMENTE
echo ========================================================
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo Editor:   http://localhost:3000/editor
echo.
echo Abriendo navegador...
timeout /t 2 /nobreak >nul

REM Abrir el navegador
start http://localhost:3000/editor

echo.
echo El editor esta listo para usar!
echo.
echo Para detener:
echo   - Cierra las ventanas de Backend y Frontend
echo   - O presiona Ctrl+C en cada ventana
echo.
echo Esta ventana se cerrara en 10 segundos...
timeout /t 10 /nobreak >nul

