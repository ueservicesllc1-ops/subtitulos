@echo off
echo ========================================
echo  Video Copilot - Iniciando Servidores
echo ========================================
echo.

echo Iniciando Backend en puerto 5000...
start "Video Copilot Backend" cmd /k "cd backend && npm run dev"

timeout /t 3 /nobreak >nul

echo Iniciando Frontend en puerto 3000...
start "Video Copilot Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ========================================
echo  Servidores iniciados!
echo ========================================
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Presiona cualquier tecla para cerrar esta ventana...
pause >nul

