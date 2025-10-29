# 🤖 Modelos de OpenAI Disponibles

## 📊 Modelos Actuales (2024-2025)

### ✅ **Recomendados para Video Copilot:**

#### 1. **gpt-4o** (GPT-4 Omni) ⭐ RECOMENDADO
```
Modelo: gpt-4o
Precio: $2.50 / 1M tokens input, $10 / 1M tokens output
Características:
- Más inteligente y rápido
- Mejor comprensión de contexto
- Multimodal (texto, imagen, audio)
- Function calling mejorado
- 128K tokens de contexto
```

#### 2. **gpt-4o-mini** 💰 ECONÓMICO
```
Modelo: gpt-4o-mini
Precio: $0.15 / 1M tokens input, $0.60 / 1M tokens output
Características:
- Versión económica de GPT-4o
- Rápido y eficiente
- Bueno para tareas simples
- 128K tokens de contexto
```

#### 3. **gpt-4-turbo**
```
Modelo: gpt-4-turbo
Precio: $10 / 1M tokens input, $30 / 1M tokens output
Características:
- Anterior generación
- Muy capaz
- 128K tokens de contexto
```

---

## 🔧 Cómo Cambiar el Modelo

### Opción 1: Archivo .env (Recomendado)

Edita `backend/.env`:

```env
# Cambia esta línea:
OPENAI_MODEL=gpt-4o

# Opciones disponibles:
# OPENAI_MODEL=gpt-4o           # Más inteligente (recomendado)
# OPENAI_MODEL=gpt-4o-mini      # Más económico
# OPENAI_MODEL=gpt-4-turbo      # Anterior generación
# OPENAI_MODEL=gpt-4            # Base
# OPENAI_MODEL=gpt-3.5-turbo    # Muy económico
```

### Opción 2: Variable de Entorno

```bash
# Windows PowerShell
$env:OPENAI_MODEL="gpt-4o"

# Linux/Mac
export OPENAI_MODEL="gpt-4o"
```

---

## ❓ ¿Qué Modelo Debo Usar?

### Para Producción / Mejor Calidad:
```
✅ gpt-4o
```
- Mejor comprensión de instrucciones complejas
- Respuestas más precisas
- Mejor con function calling

### Para Desarrollo / Pruebas:
```
✅ gpt-4o-mini
```
- 16x más barato que gpt-4o
- Suficientemente capaz
- Ahorra créditos

### Para Análisis Complejos:
```
✅ gpt-4o o gpt-4-turbo
```
- Mayor capacidad de razonamiento
- Mejor para análisis de video largos

---

## 📈 Comparación de Precios

| Modelo | Input (1M tokens) | Output (1M tokens) | Velocidad | Calidad |
|--------|-------------------|--------------------| ----------|---------|
| gpt-4o | $2.50 | $10.00 | ⚡⚡⚡ | ⭐⭐⭐⭐⭐ |
| gpt-4o-mini | $0.15 | $0.60 | ⚡⚡⚡⚡ | ⭐⭐⭐⭐ |
| gpt-4-turbo | $10.00 | $30.00 | ⚡⚡ | ⭐⭐⭐⭐⭐ |
| gpt-4 | $30.00 | $60.00 | ⚡ | ⭐⭐⭐⭐ |
| gpt-3.5-turbo | $0.50 | $1.50 | ⚡⚡⚡⚡ | ⭐⭐⭐ |

---

## 🔍 Verificar Modelos Disponibles

### Endpoint para verificar:

```bash
GET http://localhost:5000/api/check-models
```

Respuesta:
```json
{
  "currentModel": "gpt-4o",
  "availableModels": [
    "gpt-4o",
    "gpt-4o-mini",
    "gpt-4-turbo",
    "gpt-4",
    "gpt-3.5-turbo"
  ],
  "recommendation": "gpt-4o para mejor calidad, gpt-4o-mini para economía"
}
```

---

## 💡 Recomendaciones por Uso

### Copiloto Conversacional:
```
gpt-4o ✅
- Mejor comprensión de lenguaje natural
- Respuestas más coherentes
- Mejor con instrucciones complejas
```

### Análisis de Video:
```
gpt-4o ✅
- Mejor análisis de contenido
- Recomendaciones más precisas
- Mejor detección de contexto
```

### Generación de Thumbnails:
```
DALL-E 3 (siempre)
- No depende del modelo GPT
- Calidad consistente
```

### Transcripción:
```
Whisper (siempre)
- Modelo especializado
- No afectado por cambio de GPT
```

---

## ⚠️ Nota sobre GPT-5

**GPT-5 NO está disponible aún.**

Cuando OpenAI lo lance:
1. Se agregará automáticamente a la lista
2. Podrás cambiarlo en `.env`
3. La app lo detectará automáticamente

---

## 🎯 Configuración Actual

Tu aplicación está configurada con:

```env
OPENAI_MODEL=gpt-4o
```

Esto es **ÓPTIMO** para Video Copilot porque ofrece:
- ✅ Mejor relación calidad/precio
- ✅ Velocidad excelente
- ✅ Function calling robusto
- ✅ Comprensión superior

---

## 🔄 Cambiar Modelo en Caliente

1. Edita `backend/.env`
2. Cambia `OPENAI_MODEL=tu-modelo`
3. Reinicia el backend:
   ```bash
   # Desde video-copilot-node/backend
   npm run dev
   ```

---

## 📞 Verificar Tu Acceso

Ve a tu dashboard de OpenAI:
- **Modelos**: https://platform.openai.com/settings/organization/limits
- **Uso**: https://platform.openai.com/usage
- **Billing**: https://platform.openai.com/account/billing

---

**Configuración actual: gpt-4o (Óptima) ✅**

