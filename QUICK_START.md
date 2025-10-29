# 🚀 Guía de Inicio Rápido - Video Copilot

## ⚡ Instalación Rápida (5 minutos)

### Windows

```bash
# 1. Ejecutar instalador automático
install.bat

# 2. Iniciar aplicación
start.bat

# 3. Abrir navegador
# http://localhost:3000
```

### macOS / Linux

```bash
# 1. Dar permisos de ejecución
chmod +x install.sh start.sh

# 2. Ejecutar instalador
./install.sh

# 3. Iniciar aplicación
./start.sh

# 4. Abrir navegador
# http://localhost:3000
```

## 📝 Configuración de API Key

**IMPORTANTE:** Ya se ha configurado tu API key de OpenAI en el archivo `backend/.env`

⚠️ **NOTA DE SEGURIDAD**: 
- La API key que compartiste está ahora expuesta públicamente
- **DEBES revocarla inmediatamente** en https://platform.openai.com/api-keys
- Genera una nueva key y reemplázala en `backend/.env`

Para cambiar la API key:

```bash
# Editar archivo backend/.env
# Línea 2: OPENAI_API_KEY=tu_nueva_key_aqui
```

## 🎬 Cómo Usar

1. **Subir Video**
   - Arrastra un archivo de video a la zona de carga
   - O haz clic para seleccionar un archivo
   - Formatos: MP4, AVI, MOV, MKV, WebM (máx. 500MB)

2. **Configurar Opciones**
   - ✅ Subtítulos Automáticos (Whisper API)
   - ✅ Cortes Inteligentes (GPT-4)
   - ✅ Corrección de Color
   - ✅ Transiciones

3. **Procesar**
   - Clic en "Procesar Video"
   - Espera 2-5 minutos (depende del tamaño)

4. **Descargar**
   - Una vez completado, descarga tu video editado

## 🔧 Verificar Instalación

### Backend (Puerto 5000)
```bash
curl http://localhost:5000/health
```

Respuesta esperada:
```json
{
  "status": "healthy",
  "services": {
    "openai": true,
    "ffmpeg": true
  }
}
```

### Frontend (Puerto 3000)
Abre http://localhost:3000 en tu navegador

## 🐛 Solución de Problemas

### Error: "Puerto 5000 ya en uso"
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:5000 | xargs kill -9
```

### Error: "FFmpeg no encontrado"
```bash
# Windows (con Chocolatey)
choco install ffmpeg

# macOS
brew install ffmpeg

# Linux
sudo apt install ffmpeg
```

### Error: "OpenAI API inválida"
- Verifica que la API key en `backend/.env` sea correcta
- Asegúrate de tener créditos en tu cuenta OpenAI
- Revoca y regenera la key si es necesario

## 📊 Estructura de Archivos

```
video-copilot-node/
├── backend/          # API Node.js/Express
│   ├── uploads/      # Videos subidos
│   ├── outputs/      # Videos procesados
│   └── .env          # Configuración (API keys)
├── frontend/         # Next.js UI
└── README.md         # Documentación completa
```

## 🎥 Video de Prueba

Puedes usar cualquier video corto (< 2 minutos) para probar:
- Videos de YouTube (descargados)
- Videos de tu celular
- Screen recordings
- Cualquier formato compatible

## 📱 Características Destacadas

### 1. Subtítulos Automáticos
- Transcripción precisa con Whisper
- Múltiples idiomas soportados
- Timestamps exactos

### 2. Cortes Inteligentes
- GPT-4 analiza el contenido
- Elimina silencios largos
- Mantiene las partes más importantes

### 3. Mejoras Visuales
- Corrección automática de color
- Transiciones suaves entre clips
- Efectos profesionales

### 4. Procesamiento Rápido
- Backend asíncrono
- No bloquea la UI
- Indicador de progreso en tiempo real

## 📚 Recursos Adicionales

- [README completo](README.md) - Documentación detallada
- [OpenAI API Docs](https://platform.openai.com/docs)
- [FFmpeg Docs](https://ffmpeg.org/documentation.html)
- [Next.js Docs](https://nextjs.org/docs)

## 💡 Tips Profesionales

1. **Videos Cortos**: Empieza con videos de 1-3 minutos para pruebas rápidas
2. **Audio Claro**: Mejor calidad de audio = mejores subtítulos
3. **Formato MP4**: El más rápido de procesar
4. **Resolución**: 1080p es el sweet spot entre calidad y velocidad

## 🚀 Próximos Pasos

Una vez que tengas la aplicación funcionando:

1. Sube un video de prueba
2. Experimenta con diferentes opciones
3. Revisa los logs del backend para ver el proceso
4. Descarga y compara el resultado

## 📞 Soporte

Si algo no funciona:
1. Revisa los logs del backend (ventana de consola)
2. Verifica la consola del navegador (F12)
3. Consulta la sección "Troubleshooting" en README.md

---

**¡Listo para empezar! 🎬✨**

