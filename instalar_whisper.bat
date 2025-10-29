@echo off
echo ========================================
echo  INSTALADOR AUTOMATICO DE WHISPER
echo  100%% Gratis - Sin API - Offline
echo ========================================
echo.

REM Verificar si Python esta instalado
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python no esta instalado
    echo.
    echo Por favor instala Python 3.8+ desde:
    echo https://www.python.org/downloads/
    echo.
    echo IMPORTANTE: Marca la casilla "Add Python to PATH" durante la instalacion
    pause
    exit /b 1
)

echo [OK] Python instalado correctamente
echo.

REM Verificar si FFmpeg esta instalado
ffmpeg -version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ADVERTENCIA] FFmpeg no detectado
    echo.
    echo Instalando FFmpeg con Chocolatey...
    echo Si no tienes Chocolatey, descarga FFmpeg de: https://ffmpeg.org/download.html
    echo.
    choco install ffmpeg -y
    if %errorlevel% neq 0 (
        echo.
        echo [INFO] Chocolatey no disponible
        echo Por favor instala FFmpeg manualmente desde:
        echo https://ffmpeg.org/download.html
        echo.
    )
) else (
    echo [OK] FFmpeg instalado correctamente
    echo.
)

REM Instalar Whisper
echo ========================================
echo Instalando OpenAI Whisper...
echo ========================================
echo.

cd backend
pip install openai-whisper

if %errorlevel% neq 0 (
    echo.
    echo [ERROR] No se pudo instalar Whisper
    echo Intenta manualmente: pip install openai-whisper
    pause
    exit /b 1
)

echo.
echo ========================================
echo  INSTALACION COMPLETADA EXITOSAMENTE
echo ========================================
echo.
echo Whisper local esta listo para usar
echo.
echo Proximos pasos:
echo 1. Inicia el backend: npm start (en la carpeta backend)
echo 2. Inicia el frontend: npm run dev (en la carpeta frontend)
echo 3. Abre http://localhost:3000/editor
echo 4. Click en "Generar Subtitulos IA"
echo 5. Selecciona "Whisper Local"
echo.
echo Modelos disponibles:
echo - tiny:   ~39 MB  (rapido, basico)
echo - base:   ~74 MB  (RECOMENDADO)
echo - small:  ~244 MB (alta calidad)
echo - medium: ~769 MB (excelente)
echo - large:  ~1550 MB (maxima calidad)
echo.
echo La primera vez que uses cada modelo, se descargara automaticamente.
echo.
pause

