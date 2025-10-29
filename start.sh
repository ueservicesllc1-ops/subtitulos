#!/bin/bash

echo "========================================"
echo " Video Copilot - Iniciando Servidores"
echo "========================================"
echo ""

# Colores
GREEN='\033[0;32m'
CYAN='\033[0;36m'
NC='\033[0m'

# Función para manejar Ctrl+C
cleanup() {
    echo ""
    echo "Cerrando servidores..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 0
}

trap cleanup INT TERM

echo "Iniciando Backend en puerto 5000..."
cd backend
npm run dev &
BACKEND_PID=$!
cd ..

sleep 3

echo ""
echo "Iniciando Frontend en puerto 3000..."
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

sleep 2

echo ""
echo "========================================"
echo -e "${GREEN}  Servidores iniciados!${NC}"
echo "========================================"
echo ""
echo -e "${CYAN}Backend:${NC}  http://localhost:5000"
echo -e "${CYAN}Frontend:${NC} http://localhost:3000"
echo ""
echo "Presiona Ctrl+C para detener los servidores"
echo ""

# Esperar indefinidamente
wait

