@echo off
echo ========================================
echo  Video Copilot - Instalacion Automatica
echo ========================================
echo.

echo [1/4] Verificando Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js no esta instalado
    echo Por favor instala Node.js desde https://nodejs.org/
    pause
    exit /b 1
)
node --version
echo.

echo [2/4] Verificando FFmpeg...
ffmpeg -version >nul 2>&1
if %errorlevel% neq 0 (
    echo ADVERTENCIA: FFmpeg no esta instalado
    echo Instalando FFmpeg con Chocolatey...
    choco install ffmpeg -y
    if %errorlevel% neq 0 (
        echo ERROR: No se pudo instalar FFmpeg automaticamente
        echo Por favor instala FFmpeg manualmente desde https://ffmpeg.org/
        echo O usa Chocolatey: choco install ffmpeg
        pause
        exit /b 1
    )
) else (
    echo FFmpeg ya esta instalado
)
echo.

echo [3/4] Instalando dependencias del Backend...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Fallo la instalacion del backend
    pause
    exit /b 1
)
cd ..
echo.

echo [4/4] Instalando dependencias del Frontend...
cd frontend
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Fallo la instalacion del frontend
    pause
    exit /b 1
)
cd ..
echo.

echo ========================================
echo  Instalacion completada exitosamente!
echo ========================================
echo.
echo Para iniciar la aplicacion:
echo   1. Backend:  cd backend ^&^& npm run dev
echo   2. Frontend: cd frontend ^&^& npm run dev
echo.
echo Luego abre http://localhost:3000 en tu navegador
echo.
pause

