# 🎬 Video Copilot - Editor de Video Automático con IA

Editor de video completo y automático que utiliza Inteligencia Artificial (OpenAI Whisper + GPT-4) para generar subtítulos, realizar cortes inteligentes, aplicar efectos visuales y mejorar videos automáticamente.

## ✨ Características

### 🤖 Procesamiento con IA
- **Subtítulos Automáticos**: Transcripción de audio a texto usando OpenAI Whisper API
- **Análisis Inteligente**: GPT-4 analiza el contenido y sugiere cortes y mejoras
- **Cortes Automáticos**: Elimina silencios largos y contenido redundante
- **Transiciones Suaves**: Aplica transiciones profesionales entre clips

### 🎨 Edición Profesional
- **Corrección de Color**: Ajusta automáticamente brillo, contraste y saturación
- **Efectos Visuales**: Zoom, resaltes y efectos dinámicos
- **Subtítulos Integrados**: Agrega subtítulos directamente en el video
- **Detección de Escenas**: Identifica cambios de escena automáticamente

### ⚡ Características Técnicas
- **Backend Node.js/Express**: API REST rápida y escalable
- **Frontend Next.js/React**: Interfaz moderna y responsive
- **FFmpeg**: Procesamiento de video de alto rendimiento
- **Procesamiento Asíncrono**: No bloquea el servidor durante la edición

## 📋 Requisitos Previos

### Software Necesario
- **Node.js** 18+ (Descargar de [nodejs.org](https://nodejs.org/))
- **FFmpeg** (Instalación abajo)
- **npm** o **yarn**

### API Keys
- **OpenAI API Key**: Obtén una en [platform.openai.com](https://platform.openai.com/api-keys)

## 🚀 Instalación

### 1. Instalar FFmpeg

#### Windows
```bash
# Usando Chocolatey
choco install ffmpeg

# O descargar desde https://ffmpeg.org/download.html
# Agregar al PATH del sistema
```

#### macOS
```bash
brew install ffmpeg
```

#### Linux (Ubuntu/Debian)
```bash
sudo apt update
sudo apt install ffmpeg
```

### 2. Clonar el proyecto

```bash
cd video-copilot-node
```

### 3. Configurar Backend

```bash
cd backend

# Instalar dependencias
npm install

# Configurar variables de entorno
cp env.example .env

# Editar .env y agregar tu API key de OpenAI
# OPENAI_API_KEY=tu_api_key_aqui
```

### 4. Configurar Frontend

```bash
cd ../frontend

# Instalar dependencias
npm install

# Configurar variables de entorno (opcional)
# El frontend usará http://localhost:5000 por defecto
```

## ▶️ Uso

### Iniciar el Backend

```bash
cd backend
npm run dev

# El servidor iniciará en http://localhost:5000
```

### Iniciar el Frontend

```bash
cd frontend
npm run dev

# La aplicación web estará en http://localhost:3000
```

## 📝 API Endpoints

### POST `/api/upload`
Sube un video para procesamiento

**Request:**
- `Content-Type: multipart/form-data`
- Body: `video` (archivo)

**Response:**
```json
{
  "success": true,
  "project": {
    "id": "uuid-del-proyecto",
    "filename": "archivo.mp4",
    "uploadedAt": "2024-01-01T00:00:00Z"
  },
  "videoInfo": {
    "duration": 120,
    "resolution": "1920x1080",
    "format": "mp4"
  }
}
```

### POST `/api/process/:projectId`
Inicia el procesamiento de un video

**Request Body:**
```json
{
  "enableSubtitles": true,
  "enableAICuts": true,
  "enableColorCorrection": true,
  "enableTransitions": true
}
```

**Response:**
```json
{
  "success": true,
  "projectId": "uuid-del-proyecto",
  "statusUrl": "/api/process/status/uuid-del-proyecto"
}
```

### GET `/api/process/status/:projectId`
Obtiene el estado del procesamiento

**Response:**
```json
{
  "projectId": "uuid",
  "status": "processing|completed|error",
  "progress": 75,
  "message": "Generando subtítulos...",
  "result": {
    "downloadUrl": "/api/download/uuid/edited_video.mp4",
    "subtitlesCount": 42,
    "cutsApplied": 5
  }
}
```

### GET `/api/download/:projectId/:filename`
Descarga el video procesado

**Response:** Archivo de video

## 🏗️ Arquitectura del Proyecto

```
video-copilot-node/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── config.js           # Configuración centralizada
│   │   ├── routes/
│   │   │   ├── upload.routes.js    # Rutas de subida
│   │   │   ├── process.routes.js   # Rutas de procesamiento
│   │   │   └── download.routes.js  # Rutas de descarga
│   │   ├── services/
│   │   │   ├── openai.service.js   # Integración OpenAI
│   │   │   └── ffmpeg.service.js   # Procesamiento FFmpeg
│   │   └── server.js               # Servidor principal
│   ├── uploads/                    # Videos subidos
│   ├── outputs/                    # Videos procesados
│   ├── temp/                       # Archivos temporales
│   └── package.json
│
└── frontend/
    ├── app/
    │   ├── components/
    │   │   ├── UploadSection.tsx
    │   │   ├── ProcessingPanel.tsx
    │   │   └── PreviewPanel.tsx
    │   ├── globals.css
    │   ├── layout.tsx
    │   └── page.tsx
    ├── public/
    └── package.json
```

## 🔧 Configuración Avanzada

### Variables de Entorno del Backend

```env
# OpenAI API
OPENAI_API_KEY=sk-...

# Server
PORT=5000
NODE_ENV=development

# Upload
MAX_FILE_SIZE=500000000          # 500MB en bytes
UPLOAD_DIR=./uploads
OUTPUT_DIR=./outputs
TEMP_DIR=./temp

# CORS
FRONTEND_URL=http://localhost:3000

# FFmpeg
FFMPEG_PATH=/usr/bin/ffmpeg      # Ruta a FFmpeg
FFPROBE_PATH=/usr/bin/ffprobe    # Ruta a FFprobe
```

### Personalizar Parámetros de Edición

Edita `backend/src/config/config.js`:

```javascript
video: {
  silenceThreshold: -30,           // dB para detectar silencios
  silenceDuration: 2.0,            // Segundos mínimos de silencio
  minClipDuration: 3,              // Duración mínima de clips
  
  transitions: ['fade', 'dissolve', 'wipeleft'],
  defaultTransitionDuration: 0.5,
  
  colorCorrection: {
    brightness: 0.0,               // -1 a 1
    contrast: 1.0,                 // 0.5 a 2
    saturation: 1.0                // 0.5 a 2
  }
}
```

## 🎥 Ejemplo de Uso

1. **Subir un video**: Arrastra o selecciona un archivo de video (MP4, AVI, MOV, etc.)

2. **Configurar opciones**:
   - ✅ Subtítulos Automáticos (Whisper)
   - ✅ Cortes Inteligentes (GPT-4)
   - ✅ Corrección de Color
   - ✅ Transiciones

3. **Procesar**: Haz clic en "Procesar Video"

4. **Esperar**: El sistema analizará el video, generará subtítulos, realizará cortes inteligentes y aplicará efectos

5. **Descargar**: Una vez completado, descarga el video editado con un clic

## 🔍 Cómo Funciona

### Flujo de Procesamiento

1. **Subida**: El video se sube al servidor y se valida
2. **Extracción de Audio**: FFmpeg extrae el audio del video
3. **Transcripción**: Whisper API genera subtítulos con timestamps
4. **Análisis IA**: GPT-4 analiza la transcripción y sugiere mejoras
5. **Cortes**: FFmpeg corta segmentos no relevantes
6. **Efectos**: Aplicación de corrección de color y efectos
7. **Subtítulos**: Integración de subtítulos en el video
8. **Renderizado**: Generación del video final

### Tecnologías Utilizadas

#### Backend
- **Express.js**: Framework web rápido
- **fluent-ffmpeg**: Wrapper de FFmpeg para Node.js
- **OpenAI SDK**: Cliente oficial de OpenAI
- **Multer**: Manejo de uploads
- **UUID**: Identificadores únicos

#### Frontend
- **Next.js 14**: Framework React con App Router
- **React 18**: Librería de UI
- **Axios**: Cliente HTTP
- **Tailwind CSS**: Estilos utility-first
- **Lucide React**: Iconos modernos

## 🐛 Troubleshooting

### Error: "FFmpeg no encontrado"
```bash
# Verificar instalación
ffmpeg -version

# Si no está instalado, seguir las instrucciones de instalación arriba
```

### Error: "OpenAI API Key inválida"
- Verifica que tu API key esté correctamente configurada en `.env`
- Asegúrate de tener créditos en tu cuenta de OpenAI

### Error: "Archivo muy grande"
- Ajusta `MAX_FILE_SIZE` en `.env`
- Considera comprimir el video antes de subirlo

### Video no se procesa
- Revisa los logs del backend en la consola
- Verifica que el formato del video sea soportado
- Asegúrate de tener suficiente espacio en disco

## 📊 Limitaciones

- **Tamaño máximo de video**: 500MB (configurable)
- **Formatos soportados**: MP4, AVI, MOV, MKV, WebM, FLV, WMV
- **Whisper API**: Máximo 25MB de audio por request
- **Procesamiento**: Videos muy largos (>30min) pueden tardar varios minutos

## 🚀 Mejoras Futuras

- [ ] Soporte para múltiples idiomas en subtítulos
- [ ] Editor visual de timeline
- [ ] Previsualización en tiempo real
- [ ] Exportación en múltiples formatos
- [ ] Plantillas de estilo predefinidas
- [ ] Batch processing de múltiples videos
- [ ] Integración con servicios de almacenamiento en nube
- [ ] Autenticación y usuarios

## 📄 Licencia

MIT License - Siéntete libre de usar este proyecto para cualquier propósito

## 🤝 Contribuciones

Las contribuciones son bienvenidas! Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📧 Soporte

Si tienes preguntas o problemas:
- Abre un Issue en GitHub
- Revisa la documentación de [OpenAI](https://platform.openai.com/docs)
- Consulta la documentación de [FFmpeg](https://ffmpeg.org/documentation.html)

---

**¡Feliz edición de videos automática! 🎬✨**

