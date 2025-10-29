# Solución: Error de Conexión (ERR_CONNECTION_REFUSED)

## Problema
El error `ERR_CONNECTION_REFUSED` significa que el servidor backend no está corriendo.

## Solución

### Opción 1: Usar el script de inicio automático (Recomendado)

Ejecuta desde el directorio `video-copilot-node`:

```bash
# Windows (CMD)
START_EDITOR.bat

# O PowerShell
.\start.bat
```

### Opción 2: Iniciar manualmente

#### Paso 1: Abrir terminal en el directorio backend
```powershell
cd e:\videoeditor\video-copilot-node\backend
```

#### Paso 2: Verificar que las dependencias estén instaladas
```powershell
# Si node_modules no existe, instalar
npm install
```

#### Paso 3: Iniciar el servidor
```powershell
# Modo desarrollo (con auto-reload)
npm run dev

# O modo producción
npm start
```

#### Paso 4: Verificar que el servidor esté corriendo
Deberías ver un mensaje como:
```
🚀 ========================================
🎬 Video Copilot Backend Server
🚀 ========================================
🌐 Server running on: http://localhost:5000
```

### Opción 3: Usar el script PowerShell

Ejecuta:
```powershell
.\start_backend.ps1
```

## Verificar que el servidor está corriendo

Abre tu navegador o usa curl:
```
http://localhost:5000/health
```

Deberías ver una respuesta JSON con el estado del servidor.

## Puertos

- **Backend**: `http://localhost:5000`
- **Frontend**: `http://localhost:3000`

## Configuración

El servidor busca un archivo `.env` en el directorio `backend/`. Si no existe, se creará uno automáticamente con valores por defecto.

## Problemas comunes

### El puerto 5000 está ocupado
1. Busca qué proceso está usando el puerto:
   ```powershell
   netstat -ano | findstr :5000
   ```
2. Termina el proceso o cambia el puerto en el archivo `.env`:
   ```
   PORT=5001
   ```

### Error: "Cannot find module"
Ejecuta:
```powershell
npm install
```

### El servidor se detiene inmediatamente
Revisa los logs de error. Puede ser un problema de configuración o dependencias faltantes.

