# 🎬 Video Editor con IA - Generador de Subtítulos Karaoke

Editor de video profesional con generación automática de subtítulos usando Inteligencia Artificial (Whisper) y efecto karaoke palabra por palabra.

![Video Editor](https://img.shields.io/badge/Status-Active-success)
![License](https://img.shields.io/badge/License-MIT-blue)
![Node](https://img.shields.io/badge/Node-22.x-green)
![React](https://img.shields.io/badge/React-18.x-blue)

## ✨ Características Principales

### 🎥 Editor de Video Completo
- **Interfaz profesional** estilo Filmora/Adobe Premiere
- **Timeline interactivo** con navegación visual
- **Controles de reproducción** completos
- **Zoom** del área de previsualización (25%-200%)
- **Exportación** con subtítulos incrustados

### 🎤 Generación de Subtítulos con IA
- **Whisper AI** integrado para transcripción automática
- **Detección de idioma** automática
- **Sincronización precisa** palabra por palabra
- **Edición manual** de subtítulos generados

### 🎨 Efecto Karaoke
- **Resaltado palabra por palabra** sincronizado con el audio
- **Colores personalizables** para texto activo e inactivo
- **Transiciones suaves** entre palabras
- **Efectos de brillo** y sombras

### 🎛️ Controles de Video
- **Brillo**: 50% - 150%
- **Contraste**: 50% - 150%
- **Saturación**: 0% - 200% (B&W a súper saturado)
- **Nitidez**: -20 a +20 (desenfoque/enfoque)

### 🎨 Personalización de Subtítulos
- **Tamaño de fuente**: 12px - 72px
- **10+ fuentes** disponibles (Arial, Helvetica, Times, etc.)
- **Selector de color** para texto y karaoke
- **Fondo personalizable** (negro/transparente)
- **Posición vertical** ajustable (0-300px)

### 🎯 Navegación de Subtítulos
- **Indicador visual** en timeline (verde = seleccionado)
- **Botones anterior/siguiente** para navegar entre subtítulos
- **Click para seleccionar** cualquier subtítulo
- **Contador** de posición (ej: 3/10)

## 🚀 Inicio Rápido

### Windows

1. **Instalar todo automáticamente:**
```bash
INSTALAR_FACIL.bat
```

2. **Iniciar el editor:**
```bash
START_EDITOR.bat
```

3. **Abrir en el navegador:**
```
http://localhost:3000/editor
```

### Manual

1. **Backend:**
```bash
cd backend
npm install
npm start
```

2. **Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## 📋 Requisitos

- **Node.js** 18+ (recomendado 22.x)
- **FFmpeg** instalado en el sistema
- **Python 3.8+** (para Whisper)
- **OpenAI API Key** (opcional, para funciones avanzadas)

## 🎓 Cómo Usar

### 1. Cargar Video
- Click en **"Abrir Video"**
- Selecciona tu archivo de video (MP4, MOV, AVI, etc.)
- El video se subirá automáticamente al servidor

### 2. Generar Subtítulos
- Click en **"Generar IA"** (botón morado con varita)
- Selecciona el modelo de Whisper (tiny, base, small, medium, large)
- Elige el idioma o deja "auto" para detección automática
- Espera la transcripción

### 3. Personalizar Estilos
Ve a la pestaña **"🎨 Estilos"** y ajusta:
- Tamaño de fuente
- Tipo de fuente
- Color de texto
- Color de karaoke (resaltado)
- Fondo
- Posición vertical

### 4. Editar Subtítulos
- Click en cualquier subtítulo del timeline (se pondrá verde)
- Usa los botones **"← Anterior"** / **"Siguiente →"** para navegar
- Edita el texto, tiempo de inicio/fin
- Ajusta estilos individuales si lo deseas

### 5. Ajustar Video
Ve a la pestaña **"🎬 Video"** para modificar:
- Brillo
- Contraste
- Saturación
- Nitidez

### 6. Exportar
- Click en **"Exportar"**
- Selecciona la calidad (Alta, Media, Baja)
- Descarga el video con subtítulos incrustados

## 🛠️ Tecnologías

### Backend
- **Node.js** + **Express**
- **Multer** (upload de archivos)
- **FFmpeg** (procesamiento de video)
- **Whisper AI** (transcripción)
- **OpenAI API** (funciones avanzadas)

### Frontend
- **Next.js 14**
- **React 18**
- **TypeScript**
- **Tailwind CSS**
- **Lucide Icons**
- **Axios**

## 📁 Estructura del Proyecto

```
video-copilot-node/
├── backend/                 # Servidor Node.js
│   ├── src/
│   │   ├── config/         # Configuración
│   │   ├── routes/         # Rutas API
│   │   └── services/       # Lógica de negocio
│   ├── uploads/            # Videos subidos
│   ├── outputs/            # Videos procesados
│   └── temp/               # Archivos temporales
│
├── frontend/               # Aplicación Next.js
│   ├── app/
│   │   ├── components/    # Componentes React
│   │   ├── editor/        # Página del editor
│   │   └── globals.css    # Estilos globales
│   └── public/            # Archivos estáticos
│
├── START_EDITOR.bat       # Iniciar todo (Windows)
└── INSTALAR_FACIL.bat    # Instalación automática
```

## 🔧 Configuración Avanzada

### Variables de Entorno (backend/.env)

```env
# OpenAI API (opcional)
OPENAI_API_KEY=tu_api_key_aqui

# Configuración del servidor
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# Límites de carga
MAX_FILE_SIZE=500000000

# FFmpeg
FFMPEG_PATH=ffmpeg
FFPROBE_PATH=ffprobe
```

## 🎯 Funciones Avanzadas

### Modelos de Whisper Disponibles

| Modelo | Velocidad | Precisión | RAM Necesaria |
|--------|-----------|-----------|---------------|
| tiny   | Muy rápida | Básica   | 1 GB         |
| base   | Rápida    | Buena     | 1 GB         |
| small  | Media     | Muy buena | 2 GB         |
| medium | Lenta     | Excelente | 5 GB         |
| large  | Muy lenta | Perfecta  | 10 GB        |

### Idiomas Soportados

Detección automática o manual de 99+ idiomas incluyendo:
- Español (es)
- Inglés (en)
- Francés (fr)
- Alemán (de)
- Italiano (it)
- Portugués (pt)
- Y muchos más...

## 🐛 Solución de Problemas

### El backend no inicia
```bash
cd backend
npm install
npm start
```

### El frontend no carga
```bash
cd frontend
npm install
npm run dev
```

### FFmpeg no encontrado
**Windows:** Instala FFmpeg y agrégalo al PATH
**Linux/Mac:** `sudo apt install ffmpeg` o `brew install ffmpeg`

### Error al subir video
- Verifica que el backend esté corriendo en puerto 5000
- Revisa el tamaño del archivo (máximo 500MB por defecto)
- Comprueba que el formato sea compatible (MP4, MOV, AVI, MKV, WebM)

## 📝 Cambios Recientes

### Versión 1.0 (Actual)
- ✅ Editor de video completo funcional
- ✅ Generación de subtítulos con IA
- ✅ Efecto karaoke palabra por palabra
- ✅ Controles de video en tiempo real
- ✅ Navegación mejorada entre subtítulos
- ✅ Estilos globales aplicados instantáneamente
- ✅ Timeline con indicador visual de selección
- ✅ Zoom del área de previsualización
- ✅ Exportación con subtítulos incrustados

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor:
1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver archivo `LICENSE` para más detalles.

## 👥 Autor

**UE Services LLC**
- GitHub: [@ueservicesllc1-ops](https://github.com/ueservicesllc1-ops)

## 🌟 Agradecimientos

- [OpenAI Whisper](https://github.com/openai/whisper) por la transcripción de audio
- [FFmpeg](https://ffmpeg.org/) por el procesamiento de video
- [Next.js](https://nextjs.org/) por el framework de React
- [Tailwind CSS](https://tailwindcss.com/) por los estilos

## 📞 Soporte

Si tienes problemas o preguntas:
1. Revisa la [documentación](./DEBUGGING_GUIDE.md)
2. Abre un [Issue](https://github.com/ueservicesllc1-ops/subtitulos/issues)
3. Consulta los [ejemplos](./EXAMPLES.md)

---

⭐ Si te gusta este proyecto, dale una estrella en GitHub!


