'use client'

import { useState, useEffect, useRef } from 'react'
import { X, Type, Palette, AlignLeft, AlignCenter, AlignRight } from 'lucide-react'

interface Subtitle {
  id: number
  start: number
  end: number
  text: string
  style: {
    fontSize: number
    color: string
    fontFamily: string
    backgroundColor: string
    position: 'top' | 'center' | 'bottom'
  }
}

interface SubtitleEditorProps {
  subtitle: Subtitle
  onUpdate: (updates: Partial<Subtitle>) => void
  onDelete: () => void
  onClose: () => void
}

export default function SubtitleEditor({ subtitle, onUpdate, onDelete, onClose }: SubtitleEditorProps) {
  const [text, setText] = useState(subtitle.text)
  const [fontSize, setFontSize] = useState(subtitle.style.fontSize)
  const [color, setColor] = useState(subtitle.style.color)
  const [bgColor, setBgColor] = useState(subtitle.style.backgroundColor)
  const [fontFamily, setFontFamily] = useState(subtitle.style.fontFamily)
  const [position, setPosition] = useState(subtitle.style.position)
  const [start, setStart] = useState(subtitle.start)
  const [end, setEnd] = useState(subtitle.end)

  // Sincronizar estado interno cuando cambia el prop subtitle
  // Solo sincronizar si el ID cambia (cuando se selecciona otro subtítulo)
  useEffect(() => {
    setText(subtitle.text)
    setFontSize(subtitle.style.fontSize)
    setColor(subtitle.style.color)
    setBgColor(subtitle.style.backgroundColor)
    setFontFamily(subtitle.style.fontFamily)
    setPosition(subtitle.style.position)
    setStart(subtitle.start)
    setEnd(subtitle.end)
  }, [subtitle.id]) // Solo cuando cambia el ID, no cuando cambian los valores

  const handleSave = () => {
    onUpdate({
      text,
      start,
      end,
      style: {
        fontSize,
        color,
        fontFamily,
        backgroundColor: bgColor,
        position
      }
    })
  }

  // Guardar automáticamente después de un pequeño delay para evitar múltiples actualizaciones
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  
  const handleChangeWithSave = () => {
    // Cancelar el timeout anterior si existe
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current)
    }
    // Guardar después de 300ms de inactividad
    saveTimeoutRef.current = setTimeout(() => {
      handleSave()
    }, 300)
  }

  // Limpiar timeout al desmontar
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current)
      }
    }
  }, [])

  const fonts = [
    'Arial',
    'Times New Roman',
    'Courier New',
    'Georgia',
    'Verdana',
    'Comic Sans MS',
    'Impact',
    'Trebuchet MS'
  ]

  return (
    <div className="p-4 text-white">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold flex items-center gap-2">
          <Type className="w-5 h-5" />
          Editor de Subtítulo
        </h3>
        <button
          onClick={onClose}
          className="p-1 hover:bg-slate-700 rounded transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Text Editor */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Texto</label>
        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            handleChangeWithSave()
          }}
          className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500 resize-none"
          rows={3}
          placeholder="Escribe el texto del subtítulo..."
        />
      </div>

      {/* Timing */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Tiempo</label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Inicio (s)</label>
            <input
              type="number"
              value={start.toFixed(2)}
              onChange={(e) => {
                const value = parseFloat(e.target.value)
                setStart(value)
                handleChangeWithSave()
              }}
              step="0.1"
              className="w-full p-2 bg-slate-700 border border-slate-600 rounded text-white focus:outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Fin (s)</label>
            <input
              type="number"
              value={end.toFixed(2)}
              onChange={(e) => {
                const value = parseFloat(e.target.value)
                setEnd(value)
                handleChangeWithSave()
              }}
              step="0.1"
              className="w-full p-2 bg-slate-700 border border-slate-600 rounded text-white focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Font Family */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Fuente</label>
        <select
          value={fontFamily}
          onChange={(e) => {
            setFontFamily(e.target.value)
            handleChangeWithSave()
          }}
          className="w-full p-2 bg-slate-700 border border-slate-600 rounded text-white focus:outline-none focus:border-blue-500"
        >
          {fonts.map(font => (
            <option key={font} value={font} style={{ fontFamily: font }}>
              {font}
            </option>
          ))}
        </select>
      </div>

      {/* Font Size */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">
          Tamaño: {fontSize}px
        </label>
        <input
          type="range"
          min="12"
          max="72"
          value={fontSize}
          onChange={(e) => {
            setFontSize(parseInt(e.target.value))
            handleChangeWithSave()
          }}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-slate-400 mt-1">
          <span>12px</span>
          <span>72px</span>
        </div>
      </div>

      {/* Colors */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2 flex items-center gap-2">
          <Palette className="w-4 h-4" />
          Colores
        </label>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Texto</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={color}
                onChange={(e) => {
                  setColor(e.target.value)
                  handleChangeWithSave()
                }}
                className="w-12 h-10 rounded cursor-pointer"
              />
              <input
                type="text"
                value={color}
                onChange={(e) => {
                  setColor(e.target.value)
                  handleChangeWithSave()
                }}
                className="flex-1 p-2 bg-slate-700 border border-slate-600 rounded text-white text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Fondo</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={bgColor.replace('rgba(0, 0, 0, 0.5)', '#000000')}
                onChange={(e) => {
                  setBgColor(`${e.target.value}80`)
                  handleChangeWithSave()
                }}
                className="w-12 h-10 rounded cursor-pointer"
              />
              <span className="flex-1 text-xs text-slate-400">
                Con transparencia
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Position */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Posición</label>
        <div className="flex gap-2">
          <button
            onClick={() => {
              setPosition('top')
              handleSave() // Guardar inmediatamente cuando se hace clic
            }}
            className={`flex-1 p-2 rounded flex items-center justify-center gap-2 transition-colors ${
              position === 'top'
                ? 'bg-blue-600'
                : 'bg-slate-700 hover:bg-slate-600'
            }`}
          >
            <AlignLeft className="w-4 h-4 rotate-90" />
            Arriba
          </button>
          <button
            onClick={() => {
              setPosition('center')
              handleSave() // Guardar inmediatamente cuando se hace clic
            }}
            className={`flex-1 p-2 rounded flex items-center justify-center gap-2 transition-colors ${
              position === 'center'
                ? 'bg-blue-600'
                : 'bg-slate-700 hover:bg-slate-600'
            }`}
          >
            <AlignCenter className="w-4 h-4 rotate-90" />
            Centro
          </button>
          <button
            onClick={() => {
              setPosition('bottom')
              handleSave() // Guardar inmediatamente cuando se hace clic
            }}
            className={`flex-1 p-2 rounded flex items-center justify-center gap-2 transition-colors ${
              position === 'bottom'
                ? 'bg-blue-600'
                : 'bg-slate-700 hover:bg-slate-600'
            }`}
          >
            <AlignRight className="w-4 h-4 rotate-90" />
            Abajo
          </button>
        </div>
      </div>

      {/* Preview */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Vista Previa</label>
        <div className="bg-black rounded-lg p-8 flex items-center justify-center min-h-[100px]">
          <div
            className="text-center px-4 py-2 rounded"
            style={{
              fontSize: `${fontSize}px`,
              color: color,
              fontFamily: fontFamily,
              backgroundColor: bgColor
            }}
          >
            {text || 'Texto de ejemplo'}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={onDelete}
          className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
        >
          Eliminar
        </button>
        <button
          onClick={() => {
            handleSave() // Guardar inmediatamente al hacer clic
            onClose()
          }}
          className="flex-1 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
        >
          Guardar
        </button>
      </div>
    </div>
  )
}

