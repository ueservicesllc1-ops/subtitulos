# 🎨 Guía de Personalización de Subtítulos Karaoke

## 📋 Opciones Disponibles

### 📏 **Tamaño de Fuente**
- **Rango:** 20px - 120px
- **Por defecto:** 54px (adaptativo según resolución)
- **Descripción:** Controla qué tan grandes aparecen los subtítulos en pantalla

---

### 🔤 **Tipo de Fuente**
Fuentes disponibles:
- **Arial** _(recomendada)_ - Limpia y legible
- **Impact** - Gruesa y llamativa
- **Comic Sans MS** - Divertida e informal
- **Verdana** - Clara y moderna
- **Georgia** - Elegante con serifa
- **Times New Roman** - Clásica
- **Courier New** - Estilo máquina de escribir
- **Trebuchet MS** - Moderna sin serifa

> 💡 **Tip:** Para videos profesionales usa Arial o Verdana. Para contenido divertido prueba Comic Sans MS o Impact.

---

### 🎨 **Colores**

#### **Color de Texto** (Color Principal)
- **Por defecto:** Blanco (#FFFFFF)
- **Descripción:** Color del texto que aún no se ha pronunciado
- **Recomendaciones:**
  - Blanco (#FFFFFF) - Clásico y legible
  - Amarillo (#FFFF00) - Llamativo
  - Cyan (#00FFFF) - Fresco

#### **Color Karaoke** (Color Secundario)
- **Por defecto:** Amarillo dorado (#FFC107)
- **Descripción:** Color que resalta las palabras mientras se pronuncian
- **Recomendaciones:**
  - Amarillo (#FFC107) - Efecto karaoke tradicional
  - Verde (#00FF00) - Energético
  - Rosa (#FF69B4) - Divertido
  - Naranja (#FF8C00) - Cálido

#### **Color de Borde**
- **Por defecto:** Negro (#000000)
- **Descripción:** Color del contorno de las letras para mejorar legibilidad
- **Recomendaciones:**
  - Negro (#000000) - Máximo contraste
  - Azul oscuro (#000080) - Elegante
  - Mantén colores oscuros para que el texto destaque

---

### 📍 **Posición en Pantalla**

Opciones:
- **⬆️ Arriba** - Parte superior de la pantalla
  - Útil cuando hay acción importante abajo
- **⏺️ Centro** - Medio de la pantalla
  - Máxima visibilidad
  - Puede tapar contenido importante
- **⬇️ Abajo** _(recomendado)_ - Parte inferior de la pantalla
  - Posición estándar de subtítulos
  - No interfiere con el contenido principal

---

### 🖋️ **Estilos de Texto**

#### **Negrita**
- **Por defecto:** Activado ✅
- **Descripción:** Hace el texto más grueso y legible
- **Recomendación:** Mantener activado para videos

#### **Cursiva**
- **Por defecto:** Desactivado
- **Descripción:** Inclina el texto
- **Cuándo usar:**
  - Pensamientos internos
  - Énfasis especial
  - Idiomas extranjeros
  - Letras de canciones

---

## 🎬 **Ejemplos de Configuración**

### 📺 **Estilo YouTube Clásico**
```
Tamaño: 54px
Fuente: Arial
Color Texto: Blanco (#FFFFFF)
Color Karaoke: Amarillo (#FFC107)
Color Borde: Negro (#000000)
Posición: Abajo
Negrita: ✅
Cursiva: ❌
```

### 🎤 **Estilo Karaoke Vibrante**
```
Tamaño: 72px
Fuente: Impact
Color Texto: Cyan (#00FFFF)
Color Karaoke: Magenta (#FF00FF)
Color Borde: Negro (#000000)
Posición: Centro
Negrita: ✅
Cursiva: ❌
```

### 📖 **Estilo Libro Audiovisual**
```
Tamaño: 48px
Fuente: Georgia
Color Texto: Blanco (#FFFFFF)
Color Karaoke: Dorado (#FFD700)
Color Borde: Azul oscuro (#000080)
Posición: Abajo
Negrita: ❌
Cursiva: ✅
```

### 🎮 **Estilo Gaming**
```
Tamaño: 64px
Fuente: Courier New
Color Texto: Verde (#00FF00)
Color Karaoke: Amarillo (#FFFF00)
Color Borde: Negro (#000000)
Posición: Abajo
Negrita: ✅
Cursiva: ❌
```

---

## 💡 **Consejos Profesionales**

### ✅ **Buenas Prácticas:**

1. **Contraste es clave**
   - Usa colores claros para texto sobre fondos oscuros
   - Usa colores oscuros para texto sobre fondos claros
   - El borde siempre debe contrastar con el texto

2. **Legibilidad**
   - Tamaños de 40-70px son óptimos para 1080p
   - Evita fuentes muy decorativas para textos largos
   - Mantén la negrita activada para mejor visibilidad

3. **Colores que funcionan bien juntos**
   - Blanco + Amarillo + Negro (clásico)
   - Cyan + Magenta + Negro (moderno)
   - Blanco + Naranja + Azul oscuro (cálido)
   - Amarillo + Verde + Negro (energético)

4. **Posicionamiento**
   - Abajo: Para la mayoría de videos
   - Centro: Solo si el video tiene mucho espacio vacío
   - Arriba: Para contenido con texto en pantalla abajo

### ❌ **Evitar:**

1. **Colores similares**
   - No uses color de texto y karaoke muy parecidos
   - Ejemplo: Blanco + Gris claro (mal contraste)

2. **Fuentes difíciles de leer**
   - Script o cursivas extremas
   - Fuentes pixeladas en tamaños pequeños

3. **Tamaños extremos**
   - Muy pequeño (<30px) - difícil de leer
   - Muy grande (>90px) - invade demasiado espacio

---

## 🔧 **Formato Técnico**

Los colores se convierten internamente al formato ASS (Advanced SubStation):
- **RGB → BGR** (orden invertido)
- **Formato:** `&H00BBGGRR`
- **Ejemplo:** `#FF0000` (rojo) → `&H000000FF`

El sistema lo hace automáticamente, solo necesitas elegir colores en formato HEX o usar el selector de color.

---

## 🎯 **Casos de Uso Específicos**

### 📹 **Videos Educativos**
- Fuente: Arial o Verdana
- Colores sobrios: Blanco/Azul
- Posición: Abajo
- Sin cursiva

### 🎵 **Covers Musicales**
- Fuente: Impact o Arial
- Colores vibrantes: Amarillo/Magenta
- Posición: Centro o Abajo
- Negrita activa

### 🎬 **Contenido Cinematográfico**
- Fuente: Georgia o Times New Roman
- Colores elegantes: Blanco/Dorado
- Posición: Abajo
- Puede usar cursiva

### 🎮 **Gameplays**
- Fuente: Courier New
- Colores tech: Verde/Amarillo
- Posición: Arriba (para no tapar UI)
- Negrita activa

---

## 📱 **Acceso a la Aplicación**

Abre tu navegador en: **http://localhost:5000**

¡Experimenta con las opciones y encuentra tu estilo perfecto! 🎨✨

