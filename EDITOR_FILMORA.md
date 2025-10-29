# 🎬 Editor de Video Estilo Filmora

Editor profesional de video con subtítulos integrado directamente en tu aplicación.

## ✨ Características

### 📹 Vista Previa en Tiempo Real
- Reproduce videos directamente desde tu disco duro
- Vista previa de subtítulos en tiempo real
- Controles de reproducción profesionales (Play/Pause, Skip, Volumen)

### 📝 Editor de Subtítulos Completo

#### Generar Subtítulos Automáticamente
- **Generación con IA**: Usa el botón "Generar Subtítulos IA" para crear subtítulos automáticamente
- Soporte para múltiples idiomas
- Transcripción precisa con timestamps

#### Crear Subtítulos Manualmente
- Agrega subtítulos en cualquier momento del video
- Define el tiempo de inicio y fin exacto
- Edita el texto en tiempo real

#### Personalización de Estilo
- **Fuente**: Elige entre Arial, Times New Roman, Georgia, Verdana, Comic Sans, Impact, etc.
- **Tamaño**: Desde 12px hasta 72px
- **Color del Texto**: Selector de color completo con código HEX
- **Color de Fondo**: Fondo con transparencia ajustable
- **Posición**: Arriba, Centro o Abajo del video

### ⏱️ Timeline Interactivo
- Vista de línea de tiempo con todos tus subtítulos
- Click en cualquier subtítulo para editarlo
- Click en la línea de tiempo para navegar
- Visualización gráfica de la duración de cada subtítulo

### 💾 Exportación
- Exporta tu video con subtítulos incrustados
- Descarga los subtítulos en formato SRT

## 🚀 Cómo Usar

### 1. Abrir el Editor
```
http://localhost:3000/editor
```

O desde la página principal, haz click en el botón **"Abrir Editor Filmora"**

### 2. Cargar Video
1. Click en **"Abrir Video"** en la barra superior
2. Selecciona tu video desde el disco duro
3. El video se cargará automáticamente

### 3. Generar Subtítulos Automáticamente (Opción 1)
1. Click en **"Generar Subtítulos IA"** en el panel izquierdo
2. Espera mientras la IA procesa el audio
3. Los subtítulos se generarán automáticamente con timestamps

### 4. Crear Subtítulos Manualmente (Opción 2)
1. Reproduce el video hasta el punto donde quieres agregar un subtítulo
2. Click en **"Agregar Subtítulo Manual"**
3. Edita el texto y ajusta el tiempo de inicio/fin

### 5. Editar Subtítulos
1. Click en cualquier subtítulo en la lista del panel izquierdo
2. O click en un subtítulo en la línea de tiempo
3. Usa el panel derecho para editar:
   - **Texto**: Escribe o modifica el contenido
   - **Tiempo**: Ajusta inicio y fin en segundos
   - **Fuente**: Selecciona la tipografía
   - **Tamaño**: Arrastra el slider (12-72px)
   - **Colores**: Click en los selectores de color
   - **Posición**: Elige entre Arriba, Centro o Abajo

### 6. Vista Previa en Tiempo Real
- Los subtítulos se muestran automáticamente sobre el video
- Los cambios se aplican instantáneamente
- Reproduce el video para ver cómo quedan

### 7. Exportar
1. Click en **"Exportar"** en la barra superior
2. Tu video con subtítulos será procesado
3. Descarga el resultado final

## 🎨 Ejemplos de Uso

### Estilo YouTube
```
Fuente: Arial
Tamaño: 32px
Color: #FFFFFF (Blanco)
Fondo: rgba(0, 0, 0, 0.7) (Negro con transparencia)
Posición: Abajo
```

### Estilo Cinematográfico
```
Fuente: Times New Roman
Tamaño: 24px
Color: #FFFFFF (Blanco)
Fondo: rgba(0, 0, 0, 0.9) (Negro casi opaco)
Posición: Abajo
```

### Estilo Karaoke
```
Fuente: Impact
Tamaño: 48px
Color: #FFD700 (Dorado)
Fondo: rgba(0, 0, 0, 0.6)
Posición: Centro
```

## ⌨️ Atajos de Teclado (Próximamente)

- `Espacio`: Play/Pause
- `←`: Retroceder 5 segundos
- `→`: Avanzar 5 segundos
- `Ctrl + N`: Nuevo subtítulo
- `Ctrl + S`: Guardar cambios
- `Supr`: Eliminar subtítulo seleccionado

## 🔧 Conectar API de Generación de Subtítulos

Para usar la generación automática de subtítulos, necesitas:

### Opción 1: Conectar con tu Backend
Edita `SubtitleGenerator.tsx` y conecta con tu API:

```typescript
const response = await axios.post(`${API_URL}/api/generate-subtitles`, formData)
const subtitles = response.data.subtitles
```

### Opción 2: Usar Whisper API Directamente
```typescript
const response = await axios.post('https://api.openai.com/v1/audio/transcriptions', formData, {
  headers: {
    'Authorization': `Bearer ${YOUR_API_KEY}`,
    'Content-Type': 'multipart/form-data'
  }
})
```

## 📁 Estructura de Archivos

```
frontend/app/
├── editor/
│   └── page.tsx                    # Página del editor
├── components/
│   ├── FilmoraEditor.tsx          # Componente principal
│   ├── SubtitleEditor.tsx         # Panel de edición
│   ├── TimelineEditor.tsx         # Línea de tiempo
│   └── SubtitleGenerator.tsx      # Generador automático
```

## 🐛 Solución de Problemas

### El video no se carga
- Verifica que el formato sea compatible (MP4, MOV, AVI, etc.)
- Asegúrate que el archivo no esté dañado

### Los subtítulos no se muestran
- Verifica que el tiempo de inicio sea menor que el tiempo de fin
- Asegúrate que el subtítulo esté en el rango del video actual

### La generación automática falla
- Verifica que tu API key de OpenAI esté configurada
- Revisa los logs del backend para más detalles

## 🎯 Próximas Características

- [ ] Exportación de video con subtítulos incrustados
- [ ] Múltiples pistas de subtítulos (diferentes idiomas)
- [ ] Efectos de transición para subtítulos
- [ ] Sincronización automática de timing
- [ ] Importar/Exportar archivos SRT
- [ ] Traducción automática de subtítulos
- [ ] Corrector ortográfico integrado
- [ ] Plantillas de estilos predefinidas

## 💡 Tips Pro

1. **Usa atajos**: Los botones Skip avanzan/retroceden 5 segundos para posicionar subtítulos rápidamente
2. **Vista previa constante**: Reproduce el video mientras editas para ver los cambios en tiempo real
3. **Organiza por color**: Usa diferentes colores para diferentes hablantes
4. **Timing perfecto**: Ajusta los tiempos en incrementos de 0.1 segundos para precisión máxima

---

¿Preguntas o problemas? Abre un issue en el repositorio 🚀

