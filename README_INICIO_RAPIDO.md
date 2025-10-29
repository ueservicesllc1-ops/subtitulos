# 🚀 Inicio Rápido - Video Editor con Whisper

## ⚡ Instalación Automática en 1 Click

### Para Windows:

**1. Ejecuta el instalador automático:**

```
Doble click en: INSTALAR_FACIL.bat
```

Esto instalará automáticamente:
- ✅ Whisper (generador de subtítulos gratis)
- ✅ Dependencias del backend
- ✅ Dependencias del frontend
- ✅ Verificará que todo funcione

**Tiempo:** 5-10 minutos (dependiendo de tu conexión)

### 2. Inicia el Editor:

```
Doble click en: START_EDITOR.bat
```

Esto:
- ✅ Inicia el backend (puerto 5000)
- ✅ Inicia el frontend (puerto 3000)
- ✅ Abre automáticamente el editor en tu navegador

**¡Listo!** El editor se abrirá en: **http://localhost:3000/editor**

---

## 📋 Requisitos Previos

Solo necesitas tener instalado:
- **Python 3.8+** → https://www.python.org/downloads/
  - ⚠️ IMPORTANTE: Marca "Add Python to PATH" durante la instalación
- **Node.js** → https://nodejs.org/

Todo lo demás se instala automáticamente.

---

## 🎬 Cómo Usar el Editor

### 1. Abrir Video
- Click en **"Abrir Video"**
- Selecciona tu video desde tu disco duro
- El video se cargará en el editor

### 2. Generar Subtítulos Automáticos
- Click en **"Generar Subtítulos IA"**
- Selecciona método:
  - **Whisper Local** - Máxima precisión (recomendado)
  - **Web Speech** - Más rápido (navegador)
- Elige modelo y idioma
- Click **"Generar"**

### 3. Editar Subtítulos
- Click en cualquier subtítulo para editarlo
- Cambia: texto, fuente, tamaño, color, posición
- Vista previa en tiempo real

### 4. Exportar
- Click en **"Exportar"**
- Descarga tu video con subtítulos

---

## 🔧 Comandos Manuales (Opcional)

Si prefieres controlar todo manualmente:

### Instalar:
```bash
# Instalar Whisper
cd backend
pip install openai-whisper

# Instalar backend
npm install

# Instalar frontend
cd ../frontend
npm install
```

### Iniciar:
```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### Verificar Whisper:
```bash
node verificar_whisper.js
```

---

## 🆘 Solución de Problemas

### "Python no está instalado"
- Descarga e instala Python desde: https://www.python.org/downloads/
- ⚠️ Marca "Add Python to PATH" durante la instalación
- Reinicia la terminal

### "Error: Cannot find module"
```bash
# Backend
cd backend
npm install

# Frontend
cd frontend
npm install
```

### "Puerto 5000 ya en uso"
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <numero_pid> /F
```

### "Whisper no genera subtítulos"
```bash
# Reinstalar Whisper
pip uninstall openai-whisper
pip install openai-whisper
```

### "FFmpeg not found"
- Windows: `choco install ffmpeg`
- O descarga desde: https://ffmpeg.org/download.html

---

## 📊 Modelos de Whisper

| Modelo | Tamaño | Velocidad | Precisión | Recomendado para |
|--------|--------|-----------|-----------|------------------|
| tiny | 39 MB | ⚡⚡⚡⚡⚡ | ⭐⭐ | Pruebas rápidas |
| **base** | **74 MB** | **⚡⚡⚡⚡** | **⭐⭐⭐** | **Uso general** |
| small | 244 MB | ⚡⚡⚡ | ⭐⭐⭐⭐ | Alta calidad |
| medium | 769 MB | ⚡⚡ | ⭐⭐⭐⭐⭐ | Producción |
| large | 1550 MB | ⚡ | ⭐⭐⭐⭐⭐ | Máxima precisión |

**Recomendación:** Empieza con `base`. Si necesitas más precisión, prueba `small` o `medium`.

---

## 🎯 Características del Editor

- ✅ **Carga videos desde disco** - Sin subir nada a internet
- ✅ **Generación automática de subtítulos** - Con Whisper (gratis)
- ✅ **Editor completo de subtítulos** - Texto, fuente, color, tamaño, posición
- ✅ **Timeline interactivo** - Navega y edita fácilmente
- ✅ **Vista previa en tiempo real** - Ve los cambios al instante
- ✅ **Multi-idioma** - 50+ idiomas soportados
- ✅ **100% gratis** - Sin API keys, sin costos

---

## 📞 Ayuda

### El instalador falló
1. Verifica que Python esté instalado: `python --version`
2. Verifica que Node.js esté instalado: `node --version`
3. Ejecuta `INSTALAR_FACIL.bat` nuevamente

### El editor no abre
1. Verifica que ambos servidores estén corriendo
2. Abre manualmente: http://localhost:3000/editor
3. Revisa la consola por errores

### Los subtítulos no se generan
1. Verifica que Whisper esté instalado: `node verificar_whisper.js`
2. Revisa que proporcionaste la ruta correcta del video
3. Intenta con el método "Web Speech" como alternativa

---

## 🚀 ¡Listo para Empezar!

```
1. Doble click → INSTALAR_FACIL.bat (solo primera vez)
2. Doble click → START_EDITOR.bat (cada vez que quieras usar el editor)
3. ¡Edita videos con subtítulos gratis!
```

---

**¿Preguntas?** Revisa `INSTALAR_WHISPER.md` para más detalles sobre Whisper.

