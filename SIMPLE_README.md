# 🎬 Generador Simple de Subtítulos

## Solo genera subtítulos con Whisper API. Nada más.

### 🚀 Inicio Rápido

1. **Instalar dependencias del backend:**
```bash
cd backend-simple
npm install
```

2. **Configurar API Key:**
Edita `backend-simple/.env` y pon tu API key de OpenAI:
```
OPENAI_API_KEY=tu-api-key-aqui
```

3. **Iniciar backend:**
```bash
npm start
```

4. **Abrir frontend:**
Abre `frontend-simple/index.html` en tu navegador

---

### 📝 Uso

**Opción 1: Subir archivo**
1. Arrastra un video o haz clic en "Seleccionar Video"
2. Haz clic en "Generar Subtítulos"
3. Espera (toma 1-2 minutos dependiendo del video)
4. Descarga el archivo .srt

**Opción 2: Archivo local (Desktop)**
1. Ingresa la ruta completa: `C:\Videos\mi-video.mp4`
2. Haz clic en "Procesar Video Local"
3. Descarga los subtítulos

---

### 📊 Límites

- Tamaño máximo: 500MB
- Audio extraído: máx 25MB (limitación de Whisper)
- Formatos: MP4, AVI, MOV, MKV, etc.

---

### 🔧 API Endpoints

```bash
# Generar subtítulos (subida)
POST http://localhost:5000/api/generate-subtitles
Body: FormData con archivo 'video'

# Generar subtítulos (local)
POST http://localhost:5000/api/generate-subtitles-local
Body: {"videoPath": "C:\\ruta\\video.mp4"}

# Health check
GET http://localhost:5000/health
```

---

### 📁 Estructura

```
backend-simple/
├── server.js          ← Servidor Express + Whisper
├── package.json
├── .env              ← TU API KEY AQUÍ
├── uploads/          ← Videos subidos (temporal)
├── temp/             ← Audio extraído (temporal)
└── outputs/          ← Archivos .srt generados

frontend-simple/
└── index.html        ← Interfaz completa (sin build)
```

---

### ⚠️ IMPORTANTE

**Revoca tu API key anterior que compartiste públicamente:**
- Ve a: https://platform.openai.com/api-keys
- Revoca: `sk-proj-Way1tYTw...`
- Genera una nueva
- Ponla en `backend-simple/.env`

---

### ✅ Eso es todo!

Sin framework complejo, sin Next.js, sin React.
Solo Node.js + HTML puro + Whisper API.

**Costo aproximado:** $0.006 por minuto de audio

