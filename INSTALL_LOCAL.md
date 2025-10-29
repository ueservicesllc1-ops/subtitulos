# 🎬 Generador de Subtítulos LOCAL - 100% GRATIS

## 💰 Sin API, Sin Costos, Código Abierto

---

## 📋 Requisitos

1. **Python 3.8+**
2. **Node.js**
3. **FFmpeg**

---

## ⚡ Instalación Rápida

### 1️⃣ **Instalar Python (si no lo tienes):**
```bash
# Descarga Python desde:
https://www.python.org/downloads/

# Marca "Add Python to PATH" durante la instalación
```

### 2️⃣ **Instalar Whisper:**
```bash
pip install openai-whisper
```

### 3️⃣ **Instalar dependencias Node:**
```bash
cd backend-local
npm install
```

### 4️⃣ **Iniciar servidor:**
```bash
npm start
```

### 5️⃣ **Abrir frontend:**
```
Abre: frontend-simple/index.html
```

---

## 🎯 Modelos Disponibles

| Modelo | Velocidad | Precisión | RAM | Recomendado |
|--------|-----------|-----------|-----|-------------|
| tiny   | ⚡⚡⚡⚡ | ⭐⭐ | ~1GB | No |
| **base** | ⚡⚡⚡ | ⭐⭐⭐ | ~1GB | ✅ **SÍ** |
| small  | ⚡⚡ | ⭐⭐⭐⭐ | ~2GB | Sí |
| medium | ⚡ | ⭐⭐⭐⭐⭐ | ~5GB | Sí (si tienes GPU) |
| large  | ⚡ | ⭐⭐⭐⭐⭐ | ~10GB | GPU potente |

**Recomendación:** Usa `base` para empezar.

---

## 💻 Uso

### Con Subida de Archivo:
1. Abre `frontend-simple/index.html`
2. Arrastra tu video
3. Clic en "Generar Subtítulos"
4. Espera (puede tomar varios minutos la primera vez)

### Con Archivo Local:
```bash
curl -X POST http://localhost:5000/api/generate-subtitles-local \
  -H "Content-Type: application/json" \
  -d '{"videoPath": "C:\\Videos\\video.mp4", "model": "base"}'
```

---

## ⏱️ Tiempos de Procesamiento

**Video de 10 minutos:**
- tiny: ~1 minuto
- base: ~2 minutos
- small: ~4 minutos
- medium: ~8 minutos (con GPU: ~2 min)
- large: ~15 minutos (con GPU: ~3 min)

**Primera vez:** Descarga el modelo (~100MB para base)

---

## 🚀 Acelerar con GPU (Opcional)

Si tienes tarjeta NVIDIA:

```bash
# Instalar PyTorch con CUDA
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118

# Esto acelera 5-10x
```

---

## 💰 Comparación de Costos

| Opción | Costo por hora | Velocidad | Precisión |
|--------|----------------|-----------|-----------|
| **Whisper LOCAL** | **GRATIS** | Lento (CPU) | ⭐⭐⭐⭐⭐ |
| Whisper LOCAL + GPU | **GRATIS** | Rápido | ⭐⭐⭐⭐⭐ |
| OpenAI API | $0.36 | Muy rápido | ⭐⭐⭐⭐⭐ |

---

## 🎉 Ventajas de Whisper LOCAL

✅ **100% GRATIS**
✅ **Sin límites** de uso
✅ **Privacidad total** (todo es local)
✅ **Misma calidad** que la API
✅ **Código abierto**
❌ Más lento (a menos que tengas GPU)
❌ Requiere instalación

---

## 🐛 Troubleshooting

### Error: "python: command not found"
```bash
# Instala Python desde python.org
# Asegúrate de marcar "Add to PATH"
```

### Error: "No module named 'whisper'"
```bash
pip install openai-whisper
```

### Muy lento
```bash
# Usa modelo más pequeño
# En el frontend, cambia a modelo "tiny" o "base"

# O instala GPU support:
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118
```

---

## 🔥 ¡TODO GRATIS, SIN API!

