اء Script para iniciar el frontend del Video Editor
Write-Host "🎨 Iniciando Frontend del Video Editor..." -ForegroundColor Green
Write-Host ""

$frontendPath = "e:\videoeditor\video-copilot-node\frontend"

# Cambiar al directorio del frontend
Set-Location $frontendPath

# Verificar si node_modules existe
if (-not (Test-Path "node_modules")) {
    Write-Host "❌ node_modules no encontrado. Instalando dependencias..." -ForegroundColor Red
    npm install
}

Write-Host "📦 Iniciando servidor de desarrollo en puerto 3000..." -ForegroundColor Cyan
Write-Host "🌐 La aplicación estará disponible en: http://localhost:3000" -ForegroundColor Yellow
Write-Host "📝 Editor disponible en: http://localhost:3000/editor" -ForegroundColor Yellow
Write-Host ""

# Iniciar el servidor
npm run dev

