# 🎬 Video Copilot - Guía Completa 2024

## 📋 Resumen Ejecutivo

**Video Copilot** es un asistente de IA conversacional para edición de video automática que combina:

- 🤖 **Copiloto Conversacional** - Habla con IA para editar videos
- 🎤 **Whisper API** - Transcripción y subtítulos automáticos
- 🧠 **GPT-4o/5** - Análisis inteligente y decisiones de edición
- ✂️ **FFmpeg** - Procesamiento profesional de video
- 🎨 **DALL-E 3** - Generación de thumbnails
- 📊 **Sistema de Evaluación** - Mejora continua con métricas
- ⚡ **Realtime API** - Actualizaciones en tiempo real

---

## 🚀 Inicio Rápido

### 1️⃣ **Configurar API Key**

⚠️ **IMPORTANTE:** Revoca la key que compartiste públicamente y genera una nueva:

```bash
# 1. Ve a: https://platform.openai.com/api-keys
# 2. Revoca: sk-proj-Way1tYTw... (EXPUESTA)
# 3. Genera una NUEVA key
# 4. Edita: backend/.env
```

Edita `backend/.env`:
```env
OPENAI_API_KEY=tu-nueva-api-key-aqui
OPENAI_MODEL=gpt-4o
```

### 2️⃣ **Iniciar Servidores**

```bash
# Desde video-copilot-node/
cd backend
npm run dev

# En otra terminal
cd frontend
npm run dev
```

### 3️⃣ **Acceder a la Aplicación**

```
Frontend: http://localhost:3000
Backend:  http://localhost:5000
```

---

## 💬 Cómo Usar el Copiloto Conversacional

### ✨ **El Botón del Copiloto**

1. Abre http://localhost:3000
2. Busca el botón **"Copiloto IA"** en la esquina inferior derecha
3. Haz clic para abrir el chat

### 🗣️ **Ejemplos de Comandos**

```
👤 Usuario: "Analiza este video: C:\Videos\mi-video.mp4"
🤖 Copiloto: "Analizando tu video... [usa herramientas de IA]"

👤 Usuario: "Hazlo más corto, elimina silencios"
🤖 Copiloto: "Voy a aplicar cortes inteligentes... [procesa]"

👤 Usuario: "Añade subtítulos en español"
🤖 Copiloto: "Generando subtítulos con Whisper... [transcribe]"

👤 Usuario: "Genera un thumbnail atractivo"
🤖 Copiloto: "Creando thumbnail con DALL-E 3... [genera imagen]"

👤 Usuario: "Mejora los colores"
🤖 Copiloto: "Aplicando corrección de color... [mejora video]"

👤 Usuario: "Procesa todo"
🤖 Copiloto: "Procesamiento completo: subtítulos + cortes + colores + thumbnail"
```

---

## 🔧 API Endpoints Disponibles

### **Copiloto**
```bash
POST /api/copilot/chat
Body: { "message": "tu mensaje", "userId": "opcional" }

POST /api/copilot/reset
Body: { "userId": "opcional" }

GET /api/copilot/help
```

### **Modelos**
```bash
# Ver modelos disponibles en tu cuenta
GET /api/models/available

# Ver modelo actual
GET /api/models/current

# Probar un modelo
POST /api/models/test
Body: { "model": "gpt-4o" }

# Ver mejor modelo disponible
GET /api/models/best

# Validar configuración
GET /api/models/validate
```

### **Procesamiento**
```bash
POST /api/upload/local
Body: { "filePath": "C:\\Videos\\video.mp4" }

POST /api/process/:projectId
Body: { "videoPath": "ruta-opcional", ...opciones }

GET /api/download/:filename
```

### **Características Avanzadas**
```bash
POST /api/advanced/generate-thumbnail
POST /api/advanced/evaluate
GET /api/advanced/evaluation/stats
GET /api/advanced/realtime/session
```

---

## 📊 Verificar Tu Configuración

### **Opción 1: Health Check**
```bash
curl http://localhost:5000/health
```

Respuesta:
```json
{
  "status": "ok",
  "services": {
    "openai": true,
    "ffmpeg": true
  }
}
```

### **Opción 2: Verificar Modelo**
```bash
curl http://localhost:5000/api/models/current
```

Respuesta:
```json
{
  "success": true,
  "model": "gpt-4o",
  "available": true,
  "info": {
    "name": "GPT-4 Omni",
    "description": "Modelo multimodal más reciente...",
    "capabilities": ["chat", "function-calling", "vision", "audio"],
    "contextWindow": "128K tokens",
    "pricing": "$2.50/$10 por 1M tokens"
  }
}
```

### **Opción 3: Ver Todos Tus Modelos**
```bash
curl http://localhost:5000/api/models/available
```

---

## 🎯 Modelos Recomendados

### ✅ **Tienes gpt-5-nano (Beta Privada)?**
```env
OPENAI_MODEL=gpt-5-nano
```

### ✅ **Para Producción (Público)**
```env
OPENAI_MODEL=gpt-4o
```
- Mejor calidad
- Function calling robusto
- Multimodal

### 💰 **Para Desarrollo (Económico)**
```env
OPENAI_MODEL=gpt-4o-mini
```
- 16x más barato
- Suficientemente capaz
- Rápido

### 🧠 **Para Razonamiento (Sin Function Calling)**
```env
OPENAI_MODEL=o1-preview
```
- ⚠️ NO recomendado para copiloto
- No soporta function calling

---

## 🔍 Verificar Acceso a Modelos

### **Dashboard OpenAI:**
```
Modelos: https://platform.openai.com/settings/organization/limits
API Keys: https://platform.openai.com/api-keys
Uso: https://platform.openai.com/usage
Billing: https://platform.openai.com/account/billing
```

### **Desde la App:**
```bash
# Ver qué modelos están disponibles en tu cuenta
GET http://localhost:5000/api/models/available

# La app detectará automáticamente el mejor modelo
GET http://localhost:5000/api/models/best
```

---

## 🛠️ Características del Copiloto

### **Herramientas Disponibles:**

1. **upload_video** - Carga video desde disco
2. **analyze_video** - Analiza contenido con IA
3. **add_subtitles** - Genera subtítulos con Whisper
4. **smart_cut** - Cortes inteligentes
5. **generate_thumbnail** - Crea thumbnail con DALL-E
6. **apply_color_correction** - Mejora colores
7. **make_shorter** - Reduce duración
8. **get_video_info** - Información del video
9. **process_complete** - Procesamiento completo

### **Capacidades:**

- ✅ Comprensión de lenguaje natural
- ✅ Function calling automático
- ✅ Conversación contextual
- ✅ Ejecución de tareas múltiples
- ✅ Explicaciones paso a paso
- ✅ Sugerencias proactivas

---

## 📚 Nueva API de OpenAI

### **Agent Platform (2024)**

OpenAI ha lanzado una nueva plataforma de agentes:
- **Responses API** - Reemplaza Assistants API
- **Agents SDK** - Para construir agentes complejos
- **Realtime API** - Procesamiento en tiempo real

**Video Copilot ya soporta:**
- ✅ Function Calling (Agents)
- ✅ Realtime API (WebSocket)
- ✅ Structured Outputs
- ✅ Vision (análisis de thumbnails)
- ✅ Audio (Whisper)

---

## 🎨 Ejemplo de Uso Completo

### **Escenario: Editar un Video de YouTube**

```bash
# 1. Usuario abre el copiloto
👤: "Hola, necesito editar un video"
🤖: "¡Hola! ¿Cuál es la ruta del video?"

# 2. Usuario proporciona ruta
👤: "C:\Videos\tutorial-programacion.mp4"
🤖: "Cargando video... [ejecuta upload_video]"
🤖: "Video cargado: 15:30 minutos, 1920x1080, 350MB"

# 3. Usuario solicita análisis
👤: "Analízalo y dime qué tiene"
🤖: "Analizando... [ejecuta analyze_video]"
🤖: "Tu video contiene:
     - Tutorial de programación en Python
     - 8 segmentos principales
     - Varias pausas largas detectadas
     - Audio claro en español"

# 4. Usuario solicita edición
👤: "Hazlo más corto, elimina pausas, añade subtítulos y genera thumbnail"
🤖: "Perfecto, voy a:
     1. Aplicar cortes inteligentes [smart_cut]
     2. Generar subtítulos [add_subtitles]
     3. Crear thumbnail profesional [generate_thumbnail]
     ¿Procedo?"

# 5. Usuario confirma
👤: "Sí, adelante"
🤖: "Procesando... [ejecuta múltiples herramientas]"
🤖: "✅ Completado!
     - Video reducido de 15:30 a 10:45 (30% más corto)
     - Subtítulos en español añadidos
     - Thumbnail generado con DALL-E
     - Calidad evaluada: 87/100
     ¿Descargar ahora?"
```

---

## ⚠️ Seguridad CRÍTICA

### **API Key Expuesta:**

```
❌ EXPUESTA: sk-proj-Way1tYTw...
```

### **Acción URGENTE:**

1. **Revoca AHORA:** https://platform.openai.com/api-keys
2. **Genera nueva key**
3. **Actualiza** `backend/.env`
4. **NUNCA** compartas la key públicamente

### **Buenas Prácticas:**

- ✅ Usa variables de entorno
- ✅ Agrega `.env` a `.gitignore`
- ✅ Rota keys periódicamente
- ✅ Monitorea uso en dashboard
- ❌ NUNCA commites keys a git
- ❌ NUNCA compartas keys en chat

---

## 📊 Monitoreo de Uso

### **Dashboard:**
```
https://platform.openai.com/usage
```

### **Costos Estimados:**

| Acción | Tokens | Costo (gpt-4o) |
|--------|--------|----------------|
| Análisis video 10min | ~3,000 | $0.03 |
| Subtítulos (Whisper) | - | $0.006/min |
| Thumbnail (DALL-E) | - | $0.04 |
| Chat copiloto | ~500 | $0.005 |
| **Total por video** | - | **~$0.10** |

---

## 🐛 Solución de Problemas

### **Copiloto no responde:**
```bash
# Verifica que el backend esté corriendo
curl http://localhost:5000/health

# Verifica el modelo
curl http://localhost:5000/api/models/validate
```

### **Error 404 modelo no encontrado:**
```
El modelo configurado no está disponible en tu cuenta.
Solución: La app detectará automáticamente el mejor disponible.
```

### **API Key inválida:**
```
1. Verifica que la key esté correcta en backend/.env
2. Verifica que no haya espacios extra
3. Genera una nueva key si es necesario
```

---

## 🎓 Recursos

### **Documentación OpenAI:**
- API: https://openai.com/api/
- Agents: https://openai.com/agent-platform/
- Docs: https://platform.openai.com/docs/
- Models: https://platform.openai.com/docs/models
- Pricing: https://openai.com/api/pricing/

### **Video Copilot:**
- README: `video-copilot-node/README.md`
- Modelos: `video-copilot-node/MODELOS_OPENAI_2024.md`
- Features: `video-copilot-node/ADVANCED_FEATURES.md`

---

## ✅ Checklist de Configuración

- [ ] API Key renovada y configurada
- [ ] Modelo configurado en `.env`
- [ ] Backend corriendo en puerto 5000
- [ ] Frontend corriendo en puerto 3000
- [ ] FFmpeg instalado
- [ ] Copiloto visible en la interfaz
- [ ] Test de modelo exitoso

---

## 🚀 ¡Listo Para Usar!

Tu **Video Copilot con IA conversacional** está configurado y listo.

### **Próximos Pasos:**

1. **Revoca la API key expuesta**
2. **Configura tu modelo preferido**
3. **Abre http://localhost:3000**
4. **Haz clic en "Copiloto IA"**
5. **Empieza a conversar y editar videos**

### **Comandos Útiles:**

```bash
# Ver modelos disponibles
curl http://localhost:5000/api/models/available

# Test del modelo
curl -X POST http://localhost:5000/api/models/test \
  -H "Content-Type: application/json" \
  -d '{"model": "gpt-4o"}'

# Chat con copiloto
curl -X POST http://localhost:5000/api/copilot/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Hola copiloto"}'
```

---

**¡Disfruta de tu asistente de video con IA! 🎬✨**

