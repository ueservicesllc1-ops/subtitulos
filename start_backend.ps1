# Script para iniciar el backend del Video Editor
Write-Host "🚀 Iniciando Backend del Video Editor..." -ForegroundColor Green
Write-Host ""

$backendPath = "e:\videoeditor\video-copilot-node\backend"

# Cambiar al directorio del backend
Set-Location $backendPath

# Verificar si node_modules existe
if (-not (Test-Path "node_modules")) {
    Write-Host "❌ node_modules no encontrado. Instalando dependencias..." -ForegroundColor Red
    npm install
}

# Verificar si existe el archivo .env
if (-not (Test-Path ".env")) {
    Write-Host "⚠️ Archivo .env no encontrado. Creando uno por defecto..." -ForegroundColor Yellow
    @"
# Configuración del Backend
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# OpenAI API Key (opcional)
OPENAI_API_KEY=

# Upload Configuration
UPLOAD_DIR=./uploads
OUTPUT_DIR=./outputs
TEMP_DIR=./temp
PROJECTS_DIR=./projects
MAX_FILE_SIZE=524288000

# FFmpeg Configuration (dejar vacío para usar PATH del sistema)
FFMPEG_PATH=
FFPROBE_PATH=
"@ | Out-File -FilePath ".env" -Encoding utf8
    Write-Host "✅ Archivo .env creado" -ForegroundColor Green
}

Write-Host "📦 Iniciando servidor en puerto 5000..." -ForegroundColor Cyan
Write-Host ""

# Iniciar el servidor
npm run dev

