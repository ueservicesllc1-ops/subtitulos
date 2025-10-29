# 🎬 Editor de Subtítulos Karaoke - Estilo Filmora

## ✨ Características Principales

### 🎥 **Interfaz Profesional Tipo Filmora**
Editor completo con:
- Vista previa de video en tiempo real
- Línea de tiempo (timeline) interactiva
- Panel de propiedades para personalización
- Editor de subtítulos con sincronización precisa

---

## 🚀 Inicio Rápido

### 1. **Iniciar el Servidor**
```bash
cd video-copilot-node/backend-karaoke
npm start
```

### 2. **Abrir el Editor**
Navega a: **http://localhost:5000**

### 3. **Cargar Video**
- Haz clic en **"📁 Cargar Video"**
- O arrastra tu video directamente a la pantalla

### 4. **Generar Subtítulos**
El sistema automáticamente:
- ✅ Extrae el audio
- ✅ Genera subtítulos con Whisper IA
- ✅ Muestra la línea de tiempo con bloques de subtítulos

### 5. **Editar y Personalizar**
- Ajusta colores, fuentes y posición
- Edita el texto de cada subtítulo
- Modifica timings de inicio y fin
- Vista previa en tiempo real

### 6. **Renderizar**
Haz clic en **"🎬 Renderizar Video"** para generar el video final con subtítulos quemados

---

## 🎨 Panel de Control

### 📺 **Vista de Video**
```
┌─────────────────────────────┐
│                             │
│    Video Player             │
│    + Subtítulos en Vivo     │
│                             │
└─────────────────────────────┘
       ▶️ ⏸️ 00:00 / 05:23
```

### 🎨 **Panel de Propiedades** (Derecha)
```
📏 Tamaño: [━━━━━━○━━━] 48px
🔤 Fuente: [Arial ▼]
🎨 Color Texto: [⬜ #FFFFFF]
✨ Color Karaoke: [🟨 #FFC107]
🖌️ Color Borde: [⬛ #000000]
📍 Posición: [Abajo ▼]
🖋️ ☑ Negrita  ☐ Cursiva
```

### ⏱️ **Timeline** (Abajo)
```
⏱️ Línea de Tiempo          [-] Zoom [+]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
0:00   1:00   2:00   3:00   4:00
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
┌──┐  ┌────┐ ┌──┐    ┌───────┐
│🎤│  │🎤🎤│ │🎤│    │🎤🎤🎤│
└──┘  └────┘ └──┘    └───────┘
  ↑ Bloques de subtítulos
```

---

## ⌨️ Funciones del Editor

### 1️⃣ **Carga de Video**
- **Arrastra y suelta**: Simplemente arrastra el video al área de preview
- **Selector de archivos**: Botón "📁 Cargar Video"
- **Formatos soportados**: MP4, MOV, AVI, MKV, WEBM

### 2️⃣ **Generación Automática**
El sistema:
1. Extrae el audio del video
2. Usa **Whisper IA** local para transcribir
3. Genera bloques de subtítulos con timestamps precisos
4. Detecta automáticamente el idioma

### 3️⃣ **Línea de Tiempo Interactiva**

#### **Navegación**
- **Clic en la barra**: Saltar a cualquier punto del video
- **Clic en bloque**: Seleccionar y editar subtítulo
- **Zoom**: Botones +/- para acercar/alejar timeline

#### **Bloques de Subtítulos**
Cada bloque representa un segmento de subtítulo:
- 🟣 **Púrpura**: Subtítulo normal
- 🟡 **Amarillo**: Subtítulo seleccionado

### 4️⃣ **Editor de Subtítulos**

Al hacer clic en un bloque se abre el editor:

```
✏️ Editar Subtítulo
┌─────────────────────────────┐
│ Hola, bienvenidos al video  │
│                             │
└─────────────────────────────┘

Inicio: [2.50] s    Fin: [5.30] s

[💾 Guardar] [🗑️ Eliminar] [✖️ Cerrar]
```

**Funciones:**
- ✏️ Editar texto del subtítulo
- ⏱️ Ajustar tiempo de inicio
- ⏱️ Ajustar tiempo de fin
- 💾 Guardar cambios
- 🗑️ Eliminar subtítulo
- ✖️ Cerrar sin cambios

### 5️⃣ **Vista Previa en Tiempo Real**

Mientras reproduces el video:
- ✅ Subtítulos se muestran sincronizados
- ✅ Efecto karaoke palabra por palabra
- ✅ Colores y estilos aplicados en vivo
- ✅ Posicionamiento según configuración

### 6️⃣ **Personalización de Estilo**

#### **Tamaño de Fuente**
```
📏 20px ━━━━━○━━━━ 120px
```
Ajusta el tamaño con el slider

#### **Fuentes Disponibles**
- Arial (universal)
- Impact (llamativa)
- Comic Sans MS (divertida)
- Verdana (limpia)
- Georgia (elegante)
- Times New Roman (clásica)
- Courier New (monospace)
- Trebuchet MS (moderna)

#### **Colores**
- 🎨 **Color del Texto**: Color inicial de las palabras
- ✨ **Color Karaoke**: Color cuando se pronuncia la palabra
- 🖌️ **Color del Borde**: Contorno para legibilidad

#### **Posición**
- ⬆️ **Arriba**: Parte superior
- ⏺️ **Centro**: Medio de la pantalla
- ⬇️ **Abajo**: Parte inferior (recomendado)

#### **Estilos**
- ✅ **Negrita**: Texto más grueso
- ✅ **Cursiva**: Texto inclinado

### 7️⃣ **Renderizado Final**

Haz clic en **"🎬 Renderizar Video"** para:
1. Crear archivo ASS con efecto karaoke
2. Quemar subtítulos en el video usando FFmpeg
3. Generar video final en alta calidad
4. Descarga automática al completar

---

## 🎯 Flujo de Trabajo Completo

```
1. CARGAR VIDEO
   ↓
2. ESPERAR GENERACIÓN AUTOMÁTICA
   (Whisper transcribe el audio)
   ↓
3. REVISAR SUBTÍTULOS EN TIMELINE
   ↓
4. EDITAR SI ES NECESARIO
   - Corregir texto
   - Ajustar timings
   - Eliminar segmentos
   ↓
5. PERSONALIZAR ESTILO
   - Fuente y tamaño
   - Colores
   - Posición
   ↓
6. VISTA PREVIA
   (Reproducir y verificar)
   ↓
7. RENDERIZAR VIDEO FINAL
   ↓
8. DESCARGAR ✅
```

---

## ⚡ Atajos y Tips

### **Controles de Reproducción**
- **Espacio**: Play/Pause (cuando el video está enfocado)
- **Clic en timeline**: Saltar a posición
- **▶️/⏸️**: Botón de play/pause

### **Edición Rápida**
1. Clic en bloque → editar texto
2. Enter en campos numéricos → guardar automático
3. Doble clic en texto → seleccionar todo

### **Tips de Productividad**
- ✅ Usa zoom para ediciones precisas
- ✅ Reproduce el video mientras editas para sincronizar
- ✅ Guarda el proyecto con 💾 antes de renderizar
- ✅ Prueba diferentes fuentes en vista previa

---

## 💾 Exportar Proyecto

Botón **"💾 Guardar Proyecto"** exporta un archivo JSON con:
- Todos los subtítulos editados
- Configuración de estilo
- Timestamps

**Útil para:**
- Hacer backup antes de renderizar
- Compartir subtítulos con otros
- Continuar editando más tarde

---

## 🎬 Calidad de Renderizado

### **Configuración de Video**
```
Códec: H.264 (libx264)
Preset: medium (balance velocidad/calidad)
CRF: 23 (alta calidad)
Audio: Copy (sin recodificar)
```

### **Tiempos Estimados** (video 1080p)
- 1 minuto de video: ~30 segundos de renderizado
- 5 minutos de video: ~2-3 minutos de renderizado
- 10 minutos de video: ~5-6 minutos de renderizado

---

## 🔧 Solución de Problemas

### **"No se generan subtítulos"**
- ✅ Verifica que el video tenga audio
- ✅ Asegúrate de que Python y Whisper estén instalados
- ✅ Revisa la consola del servidor para errores

### **"Vista previa no se sincroniza"**
- ✅ Recarga la página (F5)
- ✅ Verifica que el video se cargó completamente
- ✅ Comprueba la conexión con el servidor

### **"Renderizado muy lento"**
- ✅ Normal para videos largos o alta resolución
- ✅ Cierra otros programas para liberar recursos
- ✅ El proceso continúa en segundo plano

### **"Subtítulos cortados en el video"**
- ✅ Reduce el tamaño de fuente
- ✅ Ajusta la posición
- ✅ Usa fuentes más compactas

---

## 🆚 Comparación de Versiones

### **Editor Completo** (localhost:5000)
- ✅ Vista previa en tiempo real
- ✅ Línea de tiempo interactiva
- ✅ Edición completa de subtítulos
- ✅ Control fino de timings
- ✅ Interfaz profesional tipo Filmora

### **Versión Simple** (localhost:5000/simple)
- ✅ Carga rápida
- ✅ Interfaz minimalista
- ✅ Ideal para uso básico
- ❌ Sin edición de subtítulos
- ❌ Sin timeline

---

## 🎓 Ejemplos de Uso

### **Tutorial de YouTube**
```
1. Carga tu video tutorial
2. Genera subtítulos automáticos
3. Revisa y corrige errores de transcripción
4. Usa Arial 54px en la parte inferior
5. Colores: Blanco → Amarillo
6. Renderiza y sube a YouTube
```

### **Video Musical**
```
1. Carga tu cover o canción
2. Genera letras automáticamente
3. Ajusta timings para sincronización perfecta
4. Usa Impact 72px en el centro
5. Colores vibrantes: Cyan → Magenta
6. Efecto karaoke profesional
```

### **Contenido Educativo**
```
1. Carga tu clase o explicación
2. Subtítulos automáticos
3. Corrige terminología técnica
4. Usa Verdana 48px abajo
5. Colores sobrios: Blanco → Azul
6. Facilita el aprendizaje
```

---

## 🌟 Características Destacadas

### 🎨 **Vista Previa en Vivo**
Ver exactamente cómo se verán los subtítulos antes de renderizar

### ⚡ **Edición No Destructiva**
Todos los cambios son reversibles hasta renderizar

### 🎯 **Precisión de Frame**
Edita timings con precisión de décimas de segundo

### 🎭 **Efecto Karaoke Real**
Palabras que cambian de color en sincronía con el audio

### 💾 **Proyectos Guardables**
Exporta y reimporta tus configuraciones

### 🔄 **Procesamiento Local**
Todo se procesa en tu máquina, sin límites de cuota

---

## 📞 Soporte

Si encuentras problemas:
1. Revisa la consola del navegador (F12)
2. Verifica los logs del servidor
3. Consulta la documentación de FFmpeg
4. Revisa que Python y Whisper funcionen

---

## 🎉 ¡Listo para Editar!

Abre **http://localhost:5000** y comienza a crear videos con subtítulos karaoke profesionales 🚀

**Características:**
- ✅ Editor tipo Filmora
- ✅ Timeline interactiva
- ✅ Vista previa en vivo
- ✅ Edición completa de subtítulos
- ✅ Personalización total
- ✅ Renderizado de alta calidad
- ✅ 100% gratuito y local

¡Disfruta creando! 🎬✨

