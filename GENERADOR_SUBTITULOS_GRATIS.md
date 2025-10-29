# 🎙️ Generador de Subtítulos GRATIS con Código Abierto

## ✅ 100% Gratis - Sin API Keys - Sin Costos

Tu editor ahora incluye un **generador de subtítulos completamente gratis** usando la **Web Speech API** integrada en tu navegador.

## 🚀 Cómo Funciona

### Tecnología Utilizada
- **Web Speech API**: API nativa de Chrome/Edge
- **Reconocimiento de voz en tiempo real**
- **100% código abierto**
- **No requiere internet** (excepto para cargar la página inicial)
- **No necesita API keys**
- **Cero costos**

## 📋 Pasos para Generar Subtítulos

### 1. Abrir el Editor
```
http://localhost:3000/editor
```

### 2. Cargar tu Video
- Click en "Abrir Video"
- Selecciona tu video desde el disco duro

### 3. Generar Subtítulos Automáticos
1. Click en **"Generar Subtítulos IA"** (panel izquierdo)
2. Selecciona el idioma del video:
   - Español (España)
   - Español (México)
   - Español (Argentina)
   - English (US/UK)
   - Français
   - Deutsch
   - Italiano
   - Português (Brasil/Portugal)
   - Y más...

3. Click en **"Generar"**
4. El video se reproducirá automáticamente
5. Los subtítulos se generan en tiempo real mientras se reproduce
6. Verás el texto transcrito en la pantalla
7. ¡Listo! Los subtítulos se agregan automáticamente

### 4. Editar los Subtítulos
- Click en cualquier subtítulo para editarlo
- Ajusta: texto, tiempo, fuente, tamaño, color, posición
- Vista previa en tiempo real

## 🌐 Navegadores Compatibles

### ✅ Funciona Perfectamente:
- **Google Chrome** (recomendado)
- **Microsoft Edge**
- **Opera**
- **Brave**

### ⚠️ Soporte Limitado:
- Firefox (soporte experimental)
- Safari (puede requerir permisos adicionales)

## 💡 Ventajas vs APIs Pagas

| Característica | Web Speech API (Gratis) | OpenAI Whisper (Pago) |
|---------------|-------------------------|----------------------|
| **Costo** | 🟢 $0 | 🔴 $0.006/minuto |
| **API Key** | 🟢 No necesita | 🔴 Sí necesita |
| **Idiomas** | 🟢 50+ idiomas | 🟢 100+ idiomas |
| **Precisión** | 🟡 Buena (85-90%) | 🟢 Excelente (95%+) |
| **Tiempo Real** | 🟢 Sí | 🔴 No |
| **Offline** | 🟢 Parcial | 🔴 No |
| **Edición Fácil** | 🟢 Sí | 🟢 Sí |

## 🎯 Casos de Uso Perfectos

### ✅ Ideal para:
- Videos personales y tutoriales
- Contenido educativo
- Vlogs y entrevistas
- Videos corporativos internos
- Contenido en español (muy buena precisión)
- Prototipos y pruebas rápidas

### 🤔 Considera alternativas para:
- Contenido con audio de baja calidad
- Múltiples hablantes simultáneos
- Jerga técnica muy específica
- Producción profesional masiva

## 🔧 Cómo Mejora la Precisión

### Tips para Mejores Resultados:

1. **Audio Claro**
   - Usa videos con audio de buena calidad
   - Evita ruido de fondo excesivo

2. **Idioma Correcto**
   - Selecciona el idioma exacto del video
   - Es-ES vs Es-MX puede hacer diferencia

3. **Volumen Adecuado**
   - Asegúrate que el volumen esté bien ajustado
   - No muy bajo ni muy alto

4. **Habla Clara**
   - Funciona mejor con habla clara y pausada
   - Menos efectivo con habla muy rápida

5. **Edición Post-Generación**
   - Revisa y corrige los subtítulos generados
   - Ajusta timing si es necesario

## 🆚 Comparación con Otras Soluciones

### YouTube Auto-Captions
- ❌ Solo funciona en YouTube
- ❌ No puedes editar fácilmente
- ❌ Requiere subir tu video
- ✅ Gratis
- ✅ Buena precisión

### Nuestro Editor
- ✅ Funciona con cualquier video local
- ✅ Editor completo integrado
- ✅ No necesitas subir nada
- ✅ Gratis
- ✅ Personalización total de estilo

### Servicios como Rev.com
- ❌ $1-3 por minuto
- ✅ Precisión humana
- ❌ Toma 24-48 horas
- ✅ Muy preciso

### OpenAI Whisper API
- ❌ $0.006 por minuto
- ✅ Muy precisa
- ❌ Necesita API key
- ✅ Rápido

## 📊 Ejemplo de Costos

Si usaras APIs pagas:

**Video de 10 minutos:**
- OpenAI Whisper: $0.06
- Azure Speech: $0.10
- Google Cloud Speech: $0.09

**Video de 1 hora:**
- OpenAI Whisper: $0.36
- Azure Speech: $0.60
- Google Cloud Speech: $0.54

**100 videos de 10 min cada uno:**
- OpenAI Whisper: $6.00
- Azure Speech: $10.00
- Google Cloud Speech: $9.00

**Con Web Speech API: $0.00** ✨

## ⚙️ Configuración Avanzada

### Cambiar Idioma en Código
Edita `SubtitleGenerator.tsx`:

```typescript
const [language, setLanguage] = useState('es-ES') // Cambia el idioma por defecto
```

### Ajustar Sensibilidad
```typescript
recognitionRef.current.continuous = true    // Reconocimiento continuo
recognitionRef.current.interimResults = true // Resultados intermedios
```

## 🐛 Solución de Problemas

### "Tu navegador no soporta reconocimiento de voz"
**Solución:** Usa Google Chrome o Microsoft Edge

### "No se detectó audio"
**Solución:** 
- Verifica que el video tenga audio
- Sube el volumen del video
- Revisa los permisos del micrófono del navegador

### Los subtítulos están desfasados
**Solución:** 
- Edita manualmente los tiempos de inicio/fin
- Usa el editor de subtítulos integrado

### La precisión no es buena
**Solución:**
- Verifica que seleccionaste el idioma correcto
- Mejora la calidad del audio del video
- Considera usar Whisper local (ver backend-local/)

## 🚀 Alternativa: Whisper Local

Si necesitas más precisión, también incluimos **Whisper Local** en `backend-local/`:

```bash
cd backend-local
npm install
python -m pip install -r requirements.txt
npm start
```

Esto ejecuta Whisper en tu computadora (offline, gratis, más preciso).

## 📝 Exportar Subtítulos

Los subtítulos se guardan automáticamente en el editor y puedes:

1. **Exportar video con subtítulos incrustados**
   - Click en "Exportar"
   - El video incluirá los subtítulos

2. **Descargar archivo SRT** (próximamente)
   - Formato estándar compatible con YouTube, etc.

## 🎨 Personalización de Subtítulos

Cada subtítulo puede tener:
- **Texto personalizado**
- **Fuente** (Arial, Times, Comic Sans, etc.)
- **Tamaño** (12-72px)
- **Color** del texto
- **Color de fondo** con transparencia
- **Posición** (arriba, centro, abajo)
- **Timing preciso** (décimas de segundo)

## 🏆 Mejores Prácticas

1. **Genera primero, edita después**
   - Deja que se generen todos los subtítulos
   - Luego revisa y corrige

2. **Usa atajos del editor**
   - Click en timeline para navegar rápido
   - Click en subtítulo para editar directo

3. **Guarda versiones**
   - Exporta con subtítulos
   - Guarda el proyecto

4. **Revisa la pronunciación**
   - Web Speech API puede confundir homófonos
   - Ejemplo: "a ver" vs "haber"

## 📞 Soporte

¿Problemas o preguntas?
1. Revisa esta guía completa
2. Verifica que usas Chrome/Edge
3. Prueba con un video de prueba primero
4. Abre un issue en GitHub

---

**¡Disfruta de subtítulos gratis y sin límites!** 🎉

