# 🚀 Instalar Whisper Local - Guía Completa

## ¿Por qué Whisper Local?

✅ **100% Gratis** - Sin costos, sin API keys
✅ **Máxima Precisión** - 95%+ de precisión en transcripciones
✅ **100% Offline** - Funciona sin internet
✅ **Privacidad Total** - Tus videos no salen de tu PC
✅ **Multi-idioma** - Soporta 50+ idiomas
✅ **Open Source** - Código abierto de OpenAI

## 📋 Requisitos

- **Python 3.8+** instalado
- **5-15 GB** de espacio en disco (según modelo)
- **GPU recomendada** (NVIDIA con CUDA) pero funciona en CPU también

## 🔧 Instalación Paso a Paso

### 1. Verificar Python

```bash
python --version
```

Debe mostrar Python 3.8 o superior. Si no tienes Python:
- **Windows**: https://www.python.org/downloads/
- **Mac**: `brew install python`
- **Linux**: `sudo apt install python3`

### 2. Instalar Whisper

```bash
# Desde la carpeta del proyecto
cd e:\videoeditor\video-copilot-node\backend

# Instalar Whisper
pip install openai-whisper
```

### 3. Instalar FFmpeg (si no lo tienes)

Whisper necesita FFmpeg para procesar el audio:

**Windows:**
```bash
# Opción 1: Con Chocolatey
choco install ffmpeg

# Opción 2: Descargar manualmente
# https://ffmpeg.org/download.html
```

**Mac:**
```bash
brew install ffmpeg
```

**Linux:**
```bash
sudo apt install ffmpeg
```

### 4. Verificar Instalación

```bash
python whisper_service.py
```

Si ves un mensaje JSON sobre uso, ¡está instalado correctamente!

### 5. Iniciar Backend

```bash
cd backend/src
node server.js
```

## 🎯 Usar Whisper en tu Editor

1. **Abrir el editor:** http://localhost:3000/editor
2. **Cargar tu video** desde el disco
3. **Click en "Generar Subtítulos IA"**
4. **Seleccionar "Whisper Local"**
5. **Elegir modelo:**
   - `tiny` - Muy rápido, precisión básica (~39 MB)
   - `base` - **RECOMENDADO** - Buen balance (~74 MB)
   - `small` - Alta calidad (~244 MB)
   - `medium` - Excelente precisión (~769 MB)
   - `large` - Máxima calidad (~1550 MB)
6. **Elegir idioma** (es, en, fr, etc.)
7. **Click "Generar"**

¡Listo! Los subtítulos se generarán automáticamente.

## 📊 Comparación de Modelos

| Modelo | Tamaño | Velocidad | Precisión | RAM | Uso Recomendado |
|--------|--------|-----------|-----------|-----|-----------------|
| tiny | 39 MB | ⚡⚡⚡⚡⚡ | ⭐⭐ | 1 GB | Pruebas rápidas |
| base | 74 MB | ⚡⚡⚡⚡ | ⭐⭐⭐ | 1 GB | **Uso general** |
| small | 244 MB | ⚡⚡⚡ | ⭐⭐⭐⭐ | 2 GB | Alta calidad |
| medium | 769 MB | ⚡⚡ | ⭐⭐⭐⭐⭐ | 5 GB | Producción |
| large | 1550 MB | ⚡ | ⭐⭐⭐⭐⭐ | 10 GB | Máxima precisión |

## ⚡ Acelerar con GPU (Opcional)

Si tienes GPU NVIDIA, puedes acelerar Whisper 10-20x:

```bash
# Instalar PyTorch con CUDA
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118
```

Whisper detectará y usará automáticamente la GPU.

## 🐛 Solución de Problemas

### Error: "No module named 'whisper'"
```bash
pip install openai-whisper
```

### Error: "FFmpeg not found"
```bash
# Windows
choco install ffmpeg

# Mac
brew install ffmpeg

# Linux
sudo apt install ffmpeg
```

### Error: "Out of memory"
- Usa un modelo más pequeño (`tiny` o `base`)
- Cierra otras aplicaciones
- Si tienes GPU, asegúrate de tener drivers actualizados

### Muy lento en CPU
- Normal, los modelos grandes son lentos en CPU
- Usa modelo `tiny` o `base` para velocidad
- Considera usar GPU (10-20x más rápido)

### Error: "Module 'torch' has no attribute 'cuda'"
- Instala PyTorch con soporte CUDA:
```bash
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118
```

## 💡 Tips de Uso

### 1. Primer uso descarga el modelo
La primera vez que uses cada modelo, se descargará automáticamente:
- `base` - ~74 MB (1-2 minutos)
- `small` - ~244 MB (3-5 minutos)
- `medium` - ~769 MB (10-15 minutos)
- `large` - ~1550 MB (20-30 minutos)

### 2. Los modelos se guardan en:
- Windows: `C:\Users\TuUsuario\.cache\whisper\`
- Mac/Linux: `~/.cache/whisper/`

### 3. Tiempos de procesamiento aproximados

**Video de 10 minutos con modelo `base`:**
- CPU (Core i5): ~5-10 minutos
- CPU (Core i7): ~3-5 minutos
- GPU (RTX 3060): ~30-60 segundos
- GPU (RTX 4090): ~15-30 segundos

### 4. Mejor precisión
- Usa `medium` o `large` para máxima precisión
- Especifica el idioma correcto
- Audio claro sin ruido de fondo

## 🆚 Whisper vs Web Speech API

| Característica | Whisper Local | Web Speech API |
|---------------|---------------|----------------|
| Precisión | ⭐⭐⭐⭐⭐ 95%+ | ⭐⭐⭐ 85% |
| Velocidad (CPU) | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| Velocidad (GPU) | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| Idiomas | 50+ | 20+ |
| Offline | ✅ Sí | ✅ Parcial |
| Instalación | ⚠️ Requiere setup | ✅ Incluido |
| Privacidad | ✅ 100% local | ⚠️ Usa Google |
| Costo | 💰 $0 | 💰 $0 |

## 📞 Soporte

### Whisper funciona pero los subtítulos no aparecen en el editor
- Verifica que el backend esté corriendo en puerto 5000
- Revisa la consola del navegador (F12) para errores
- Asegúrate que la ruta del video sea correcta

### ¿Puedo usar modelos personalizados?
Sí, Whisper soporta fine-tuning. Consulta la documentación de OpenAI Whisper.

### ¿Funciona con videos largos (1+ hora)?
Sí, pero toma más tiempo. Considera:
- Usar modelo `base` o `small`
- Usar GPU si es posible
- Procesar en lotes más pequeños

## 🔄 Actualizar Whisper

```bash
pip install --upgrade openai-whisper
```

## 📚 Recursos Adicionales

- **Whisper GitHub**: https://github.com/openai/whisper
- **Paper de Whisper**: https://arxiv.org/abs/2212.04356
- **Documentación oficial**: https://github.com/openai/whisper/blob/main/README.md

---

**¡Listo para generar subtítulos profesionales gratis!** 🎉

