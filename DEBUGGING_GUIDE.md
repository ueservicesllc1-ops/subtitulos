# 🔍 Guía de Depuración - Editor de Subtítulos

## 🐛 Problema: "Subtítulos generados pero no aparecen en pantalla"

### ✅ Solución Paso a Paso:

#### 1. **Abre la Consola del Navegador**
- Presiona `F12` o `Ctrl+Shift+I`
- Ve a la pestaña "Console"

#### 2. **Recarga la Página**
```
Ctrl + F5  (forzar recarga sin caché)
```

#### 3. **Carga un Video Nuevo**
- Arrastra un video o usa "📁 Cargar Video"
- Observa los mensajes en la consola

#### 4. **Mensajes que Deberías Ver**

```
✅ CORRECTO:
📊 Datos recibidos: { segments: 7, duration: 123.45, videoUrl: '/outputs/...' }
🎬 Renderizando timeline...
🔧 renderTimeline llamada
   - Duration: 123.45
   - Segments: 7
   - Segment 0: 0.5 - 3.2 : "Hola, bienvenidos..."
   - Posición: 0.40%, Ancho: 2.19%
   - Segment 1: 3.5 - 7.8 : "En este video..."
   ...
✅ Bloques añadidos al DOM. Total: 7
✅ Timeline renderizada con 7 bloques
```

```
❌ PROBLEMA:
⚠️ Duration es 0 o indefinida
   - state.duration: 0
   - videoPlayer.duration: NaN
```

---

## 🔧 Soluciones por Problema

### **Problema 1: Duration es 0**

**Causa:** El video no se cargó completamente

**Solución:**
1. Espera unos segundos después de cargar el video
2. Verifica que el video sea válido y no esté corrupto
3. Prueba con un video diferente (MP4 H.264 recomendado)

---

### **Problema 2: No hay segmentos**

**Causa:** Whisper no pudo transcribir el audio

**Solución:**
1. Verifica que el video tenga audio
2. Revisa la consola del servidor (terminal)
3. Asegúrate de que Python y Whisper estén instalados:
```bash
python --version
pip show openai-whisper
```

---

### **Problema 3: Los bloques no son visibles**

**Causa:** Los bloques están pero son muy pequeños o están fuera de vista

**Solución:**
1. Usa los botones de Zoom [+] en la timeline
2. Verifica que los segmentos tengan duración:
```javascript
// En consola del navegador:
state.segments.forEach(s => console.log(s.start, '-', s.end));
```
3. Revisa el CSS de `.subtitle-block` en DevTools

---

## 📋 Checklist de Depuración

Marca cada paso:

- [ ] **Servidor está corriendo** (Puerto 5000)
```bash
curl http://localhost:5000/health
```

- [ ] **Python y Whisper instalados**
```bash
python -c "import whisper; print('OK')"
```

- [ ] **FFmpeg instalado**
```bash
ffmpeg -version
```

- [ ] **Consola del navegador abierta** (F12)

- [ ] **Sin errores CORS** (verifica en consola)

- [ ] **Video válido cargado** (MP4, MOV, AVI)

- [ ] **El video tiene audio** (reproduce localmente)

---

## 🔍 Comandos de Depuración Manual

### En la Consola del Navegador:

```javascript
// Ver estado actual
console.log('State:', state);

// Ver duración
console.log('Duration:', state.duration, elements.videoPlayer.duration);

// Ver segmentos
console.log('Segments:', state.segments);

// Ver bloques en el DOM
console.log('Bloques:', document.querySelectorAll('.subtitle-block').length);

// Forzar re-render
renderTimeline();

// Ver datos del último API call
console.log('Preview Data:', previewData);
```

---

## 🎬 Proceso Normal de Carga

### Timeline de Eventos:

```
1. Usuario carga video
   ↓
2. Video se carga en el player
   ↓
3. Event 'loadedmetadata' dispara
   ↓
4. state.duration = video.duration
   ↓
5. generateSubtitles() llamado
   ↓
6. POST /api/preview-subtitles
   ↓
7. Whisper procesa audio (1-5 min)
   ↓
8. Response con segments y duration
   ↓
9. renderTimeline() crea bloques
   ↓
10. Bloques visibles en pantalla ✅
```

---

## 🚨 Errores Comunes

### Error 1: "CORS blocked"
```
Access to fetch at 'http://localhost:5000/api/preview-subtitles' 
from origin 'http://localhost:3000' has been blocked by CORS policy
```

**Solución:**
El servidor ya tiene CORS habilitado, pero si persiste:
```javascript
// En backend-karaoke/server.js
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST']
}));
```

---

### Error 2: "OpenAI API error"
```
❌ Error generando subtítulos: OpenAI API key not found
```

**Solución:**
Usa Whisper LOCAL (ya configurado), no necesitas API key

---

### Error 3: "FFmpeg not found"
```
Error: ffmpeg exited with code 1
```

**Solución:**
```bash
# Windows
choco install ffmpeg

# O descarga de: https://ffmpeg.org/download.html
```

---

## 🎯 Test Rápido

### Prueba Manual:

1. **Abrir:** `http://localhost:5000`

2. **Abrir DevTools:** `F12`

3. **Cargar video de prueba** (máx 1 min para test rápido)

4. **Esperar mensaje:** "¡Subtítulos generados! X segmentos detectados"

5. **Verificar en consola:**
```
✅ Timeline renderizada con X bloques
```

6. **Verificar visualmente:**
   - Timeline debe mostrar bloques púrpura
   - Cada bloque representa un segmento
   - Clic en bloque debe abrir editor

---

## 📞 Si Nada Funciona

### Último Recurso:

1. **Limpiar todo:**
```bash
# Detener servidor
Ctrl+C

# Limpiar node_modules
cd backend-karaoke
rm -rf node_modules
npm install

# Reiniciar
npm start
```

2. **Reiniciar navegador:**
```
- Cerrar todas las pestañas
- Limpiar caché (Ctrl+Shift+Delete)
- Abrir de nuevo
```

3. **Probar en modo incógnito:**
```
Ctrl+Shift+N (Chrome)
```

---

## 🎨 Ver los Bloques Manualmente

Si crees que están ahí pero no los ves:

### CSS Override en DevTools:

```css
.subtitle-block {
    height: 50px !important;
    background: yellow !important;
    border: 2px solid red !important;
    z-index: 9999 !important;
}
```

Pega esto en la pestaña "Elements" > "Styles" del DevTools

---

## ✅ Confirmación de que Funciona

Deberías ver:

1. ✅ Bloques púrpura en la timeline
2. ✅ Hover sobre bloque → efecto de elevación
3. ✅ Clic en bloque → abre editor abajo
4. ✅ Reproduce video → subtítulos se sincronizan
5. ✅ Playhead rojo se mueve

---

## 📊 Logs del Servidor

En la terminal donde corre el servidor deberías ver:

```
🎬 Video: mi-video.mp4
🎵 Extrayendo audio...
📐 Resolución: 1920x1080
🎤 Generando subtítulos (modelo: base)...
🎤 Cargando modelo Whisper 'base'...
100%|██████████| 139M/139M [00:02<00:00, 68.8MiB/s]
✅ Transcripción completada
📝 Idioma: es
📊 Segmentos: 7
✅ 7 segmentos generados
```

Si no ves esto, el problema está en el backend, no en el frontend.

---

¿Sigues teniendo problemas? 
1. Copia el output completo de la consola
2. Copia los logs del servidor
3. Verifica este checklist completo

