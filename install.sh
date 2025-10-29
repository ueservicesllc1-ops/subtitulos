#!/bin/bash

echo "========================================"
echo " Video Copilot - Instalación Automática"
echo "========================================"
echo ""

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "[1/4] Verificando Node.js..."
if ! command -v node &> /dev/null; then
    echo -e "${RED}ERROR: Node.js no está instalado${NC}"
    echo "Por favor instala Node.js desde https://nodejs.org/"
    exit 1
fi
node --version
echo ""

echo "[2/4] Verificando FFmpeg..."
if ! command -v ffmpeg &> /dev/null; then
    echo -e "${YELLOW}ADVERTENCIA: FFmpeg no está instalado${NC}"
    echo "Intentando instalar FFmpeg..."
    
    # Detectar OS
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        if command -v brew &> /dev/null; then
            brew install ffmpeg
        else
            echo -e "${RED}ERROR: Homebrew no está instalado${NC}"
            echo "Instala Homebrew desde https://brew.sh/"
            echo "Luego ejecuta: brew install ffmpeg"
            exit 1
        fi
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        # Linux
        if command -v apt-get &> /dev/null; then
            sudo apt-get update
            sudo apt-get install -y ffmpeg
        elif command -v yum &> /dev/null; then
            sudo yum install -y ffmpeg
        else
            echo -e "${RED}ERROR: No se pudo detectar el gestor de paquetes${NC}"
            echo "Por favor instala FFmpeg manualmente"
            exit 1
        fi
    fi
else
    echo -e "${GREEN}FFmpeg ya está instalado${NC}"
    ffmpeg -version | head -n 1
fi
echo ""

echo "[3/4] Instalando dependencias del Backend..."
cd backend
npm install
if [ $? -ne 0 ]; then
    echo -e "${RED}ERROR: Falló la instalación del backend${NC}"
    exit 1
fi
cd ..
echo ""

echo "[4/4] Instalando dependencias del Frontend..."
cd frontend
npm install
if [ $? -ne 0 ]; then
    echo -e "${RED}ERROR: Falló la instalación del frontend${NC}"
    exit 1
fi
cd ..
echo ""

echo "========================================"
echo -e "${GREEN}  Instalación completada exitosamente!${NC}"
echo "========================================"
echo ""
echo "Para iniciar la aplicación:"
echo "  1. Backend:  cd backend && npm run dev"
echo "  2. Frontend: cd frontend && npm run dev"
echo ""
echo "Luego abre http://localhost:3000 en tu navegador"
echo ""

