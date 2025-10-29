# 🎥 Ejemplos de Uso - Video Copilot

## 📚 Casos de Uso Prácticos

### 1. Video Tutorial / Educativo

**Escenario:** Tienes una grabación de pantalla de 15 minutos con pausas largas y errores.

**Configuración Recomendada:**
- ✅ Subtítulos Automáticos
- ✅ Cortes Inteligentes (eliminará pausas)
- ✅ Corrección de Color
- ⬜ Transiciones (opcional)

**Resultado Esperado:**
- Video reducido a 8-10 minutos
- Sin pausas largas
- Subtítulos precisos
- Audio y video mejorados

---

### 2. Video de Presentación / Pitch

**Escenario:** Presentación grabada que necesita verse profesional.

**Configuración Recomendada:**
- ✅ Subtítulos Automáticos
- ✅ Cortes Inteligentes
- ✅ Corrección de Color
- ✅ Transiciones

**Resultado Esperado:**
- Solo las partes más relevantes
- Transiciones suaves
- Colores mejorados
- Subtítulos para accesibilidad

---

### 3. Contenido para Redes Sociales

**Escenario:** Video largo que necesitas convertir en clips cortos.

**Configuración Recomendada:**
- ✅ Subtítulos Automáticos (esencial para redes)
- ✅ Cortes Inteligentes
- ✅ Corrección de Color
- ✅ Transiciones

**Resultado Esperado:**
- Video optimizado para atención corta
- Subtítulos grandes y legibles
- Momentos más impactantes resaltados

---

### 4. Entrevista o Podcast en Video

**Escenario:** Entrevista con múltiples pausas y repeticiones.

**Configuración Recomendada:**
- ✅ Subtítulos Automáticos
- ✅ Cortes Inteligentes
- ⬜ Corrección de Color (si la iluminación es mala)
- ⬜ Transiciones

**Resultado Esperado:**
- Conversación fluida sin interrupciones
- Subtítulos para cada persona
- Partes aburridas eliminadas

---

## 💻 Ejemplos de Código API

### Ejemplo 1: Upload Simple

```javascript
const formData = new FormData();
formData.append('video', fileInput.files[0]);

const response = await fetch('http://localhost:5000/api/upload', {
  method: 'POST',
  body: formData
});

const data = await response.json();
console.log('Project ID:', data.project.id);
```

### Ejemplo 2: Procesamiento Personalizado

```javascript
const projectId = 'uuid-del-proyecto';

const response = await fetch(`http://localhost:5000/api/process/${projectId}`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    enableSubtitles: true,
    enableAICuts: true,
    enableColorCorrection: false,  // Deshabilitar corrección
    enableTransitions: true
  })
});

const data = await response.json();
console.log('Status URL:', data.statusUrl);
```

### Ejemplo 3: Polling de Estado

```javascript
async function waitForCompletion(projectId) {
  while (true) {
    const response = await fetch(
      `http://localhost:5000/api/process/status/${projectId}`
    );
    const data = await response.json();
    
    console.log(`Progress: ${data.progress}% - ${data.message}`);
    
    if (data.status === 'completed') {
      console.log('Video listo:', data.result.downloadUrl);
      return data.result;
    }
    
    if (data.status === 'error') {
      throw new Error(data.message);
    }
    
    // Esperar 2 segundos antes del siguiente check
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
}
```

### Ejemplo 4: Descargar Video

```javascript
const projectId = 'uuid-del-proyecto';
const filename = 'edited_uuid_timestamp.mp4';

const downloadUrl = `http://localhost:5000/api/download/${projectId}/${filename}`;

// Opción 1: Link directo
window.location.href = downloadUrl;

// Opción 2: Fetch y crear blob
const response = await fetch(downloadUrl);
const blob = await response.blob();
const url = window.URL.createObjectURL(blob);

const a = document.createElement('a');
a.href = url;
a.download = 'mi_video_editado.mp4';
a.click();
```

---

## 🔧 Configuraciones Avanzadas

### Ajustar Sensibilidad de Cortes

Edita `backend/src/config/config.js`:

```javascript
video: {
  silenceThreshold: -35,  // Más negativo = solo silencios muy obvios
  silenceDuration: 1.5,   // Reducir para cortar pausas más cortas
  minClipDuration: 2,     // Clips mínimos de 2 segundos
}
```

### Cambiar Resolución de Output

```javascript
video: {
  resolution: '1280x720',  // 720p en lugar de 1080p
  videoBitrate: '1500k',   // Menor bitrate = archivo más pequeño
}
```

### Personalizar Subtítulos

```javascript
// En ffmpeg.service.js, método addSubtitles()
force_style: 'FontName=Arial,FontSize=32,PrimaryColour=&HFFFFFF&,BackColour=&H80000000&,Bold=1'

// Opciones:
// FontSize: 16-48 (tamaño)
// PrimaryColour: &HFFFFFF& (blanco), &HFF0000& (azul), etc.
// Bold: 0 o 1
// Outline: 0-4 (grosor del borde)
```

---

## 📊 Tiempos de Procesamiento Esperados

### Video de 2 minutos (1080p)
- Subida: 10-30 segundos
- Extracción de audio: 5 segundos
- Whisper API: 15-30 segundos
- GPT-4 análisis: 10-20 segundos
- Procesamiento FFmpeg: 30-60 segundos
- **Total: ~2-3 minutos**

### Video de 5 minutos (1080p)
- Subida: 30-90 segundos
- Extracción de audio: 10 segundos
- Whisper API: 30-60 segundos
- GPT-4 análisis: 20-40 segundos
- Procesamiento FFmpeg: 1-2 minutos
- **Total: ~4-6 minutos**

### Video de 10 minutos (1080p)
- Subida: 1-3 minutos
- Extracción de audio: 20 segundos
- Whisper API: 1-2 minutos
- GPT-4 análisis: 30-60 segundos
- Procesamiento FFmpeg: 2-4 minutos
- **Total: ~6-10 minutos**

---

## 🎬 Tips para Mejores Resultados

### Audio
- ✅ Usa un micrófono de calidad
- ✅ Graba en ambiente silencioso
- ✅ Habla claramente y a buen volumen
- ❌ Evita música de fondo muy alta

### Video
- ✅ Buena iluminación
- ✅ Fondo limpio y simple
- ✅ Cámara estable (trípode)
- ❌ Evitar contraluces fuertes

### Formato
- ✅ MP4 con H.264 (más compatible)
- ✅ 1080p o 720p
- ✅ 30fps o 60fps
- ❌ Evitar formatos exóticos

---

## 🐛 Ejemplos de Troubleshooting

### Problema: "Subtítulos no se generan"

**Solución 1:** Audio muy bajo o ruidoso
```javascript
// Aumentar volumen del audio antes de procesar
ffmpeg -i input.mp4 -af "volume=2.0" output.mp4
```

**Solución 2:** Idioma no detectado
```javascript
// En openai.service.js, especificar idioma
const transcription = await this.client.audio.transcriptions.create({
  file: audioFile,
  model: 'whisper-1',
  language: 'es'  // Forzar español
});
```

### Problema: "Cortes demasiado agresivos"

**Solución:** Ajustar configuración
```javascript
// En config.js
silenceThreshold: -25,  // Menos sensible
silenceDuration: 3.0,   // Solo pausas muy largas
minClipDuration: 5,     // Clips más largos
```

### Problema: "Video muy grande"

**Solución:** Reducir calidad
```javascript
// En config.js
videoBitrate: '1000k',  // Menor bitrate
resolution: '1280x720', // Menor resolución
```

---

## 📝 Checklist de Pre-Procesamiento

Antes de procesar tu video:

- [ ] Video en formato MP4 (recomendado)
- [ ] Tamaño menor a 500MB
- [ ] Audio claro y sin ruido excesivo
- [ ] Duración razonable (< 30 minutos para empezar)
- [ ] Backend corriendo en puerto 5000
- [ ] Frontend corriendo en puerto 3000
- [ ] API key de OpenAI configurada y válida
- [ ] FFmpeg instalado y funcionando

---

**¡Listo para crear videos increíbles con IA! 🚀**

