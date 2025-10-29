'use client'

import { useState, useRef, useEffect } from 'react'
import { Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, AlignJustify, Type, Palette } from 'lucide-react'

interface TextEditorProps {
  value: string
  onChange: (value: string) => void
  onClose: () => void
  fontSize?: number
  fontFamily?: string
  color?: string
  backgroundColor?: string
  textAlign?: 'left' | 'center' | 'right' | 'justify'
  fontWeight?: 'normal' | 'bold'
  fontStyle?: 'normal' | 'italic'
  textDecoration?: 'none' | 'underline'
}

export default function TextEditor({
  value,
  onChange,
  onClose,
  fontSize = 24,
  fontFamily = 'Arial',
  color = '#FFFFFF',
  backgroundColor = 'rgba(0, 0, 0, 0.5)',
  textAlign = 'center',
  fontWeight = 'normal',
  fontStyle = 'normal',
  textDecoration = 'none'
}: TextEditorProps) {
  const [localValue, setLocalValue] = useState(value)
  const [localFontSize, setLocalFontSize] = useState(fontSize)
  const [localFontFamily, setLocalFontFamily] = useState(fontFamily)
  const [localColor, setLocalColor] = useState(color)
  const [localBackgroundColor, setLocalBackgroundColor] = useState(backgroundColor)
  const [localTextAlign, setLocalTextAlign] = useState<'left' | 'center' | 'right' | 'justify'>(textAlign)
  const [localFontWeight, setLocalFontWeight] = useState<'normal' | 'bold'>(fontWeight)
  const [localFontStyle, setLocalFontStyle] = useState<'normal' | 'italic'>(fontStyle)
  const [localTextDecoration, setLocalTextDecoration] = useState<'none' | 'underline'>(textDecoration)
  
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    setLocalValue(value)
  }, [value])

  const handleSave = () => {
    onChange(localValue)
    onClose()
  }

  const handleCancel = () => {
    setLocalValue(value)
    onClose()
  }

  const applyFormat = (format: string) => {
    const textarea = textareaRef.current
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selectedText = localValue.substring(start, end)
    
    let newText = ''
    let newStart = start
    let newEnd = end

    switch (format) {
      case 'bold':
        if (localFontWeight === 'bold') {
          newText = localValue.substring(0, start) + selectedText + localValue.substring(end)
          setLocalFontWeight('normal')
        } else {
          newText = localValue.substring(0, start) + `<b>${selectedText}</b>` + localValue.substring(end)
          setLocalFontWeight('bold')
          newEnd = end + 7 // <b></b> = 7 caracteres
        }
        break
      case 'italic':
        if (localFontStyle === 'italic') {
          newText = localValue.substring(0, start) + selectedText + localValue.substring(end)
          setLocalFontStyle('normal')
        } else {
          newText = localValue.substring(0, start) + `<i>${selectedText}</i>` + localValue.substring(end)
          setLocalFontStyle('italic')
          newEnd = end + 7 // <i></i> = 7 caracteres
        }
        break
      case 'underline':
        if (localTextDecoration === 'underline') {
          newText = localValue.substring(0, start) + selectedText + localValue.substring(end)
          setLocalTextDecoration('none')
        } else {
          newText = localValue.substring(0, start) + `<u>${selectedText}</u>` + localValue.substring(end)
          setLocalTextDecoration('underline')
          newEnd = end + 7 // <u></u> = 7 caracteres
        }
        break
    }

    setLocalValue(newText)
    
    // Restaurar selección después de un breve delay
    setTimeout(() => {
      if (textarea) {
        textarea.focus()
        textarea.setSelectionRange(newStart, newEnd)
      }
    }, 0)
  }

  const getTextStyle = () => ({
    fontSize: `${localFontSize}px`,
    fontFamily: localFontFamily,
    color: localColor,
    backgroundColor: localBackgroundColor,
    textAlign: localTextAlign,
    fontWeight: localFontWeight,
    fontStyle: localFontStyle,
    textDecoration: localTextDecoration,
    padding: '8px 16px',
    borderRadius: '8px',
    minHeight: '100px',
    width: '100%',
    border: 'none',
    outline: 'none',
    resize: 'vertical'
  })

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-slate-800 rounded-xl p-6 max-w-4xl w-full mx-4 border border-slate-700">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Type className="w-5 h-5" />
            Editor de Texto Avanzado
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-2xl"
          >
            ×
          </button>
        </div>

        {/* Barra de herramientas */}
        <div className="bg-slate-700 rounded-lg p-3 mb-4">
          <div className="flex flex-wrap items-center gap-2">
            {/* Formato de texto */}
            <div className="flex items-center gap-1 border-r border-slate-600 pr-3 mr-3">
              <button
                onClick={() => applyFormat('bold')}
                className={`p-2 rounded hover:bg-slate-600 transition-colors ${
                  localFontWeight === 'bold' ? 'bg-blue-600 text-white' : 'text-slate-300'
                }`}
                title="Negrita"
              >
                <Bold className="w-4 h-4" />
              </button>
              <button
                onClick={() => applyFormat('italic')}
                className={`p-2 rounded hover:bg-slate-600 transition-colors ${
                  localFontStyle === 'italic' ? 'bg-blue-600 text-white' : 'text-slate-300'
                }`}
                title="Cursiva"
              >
                <Italic className="w-4 h-4" />
              </button>
              <button
                onClick={() => applyFormat('underline')}
                className={`p-2 rounded hover:bg-slate-600 transition-colors ${
                  localTextDecoration === 'underline' ? 'bg-blue-600 text-white' : 'text-slate-300'
                }`}
                title="Subrayado"
              >
                <Underline className="w-4 h-4" />
              </button>
            </div>

            {/* Alineación */}
            <div className="flex items-center gap-1 border-r border-slate-600 pr-3 mr-3">
              <button
                onClick={() => setLocalTextAlign('left')}
                className={`p-2 rounded hover:bg-slate-600 transition-colors ${
                  localTextAlign === 'left' ? 'bg-blue-600 text-white' : 'text-slate-300'
                }`}
                title="Alinear izquierda"
              >
                <AlignLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setLocalTextAlign('center')}
                className={`p-2 rounded hover:bg-slate-600 transition-colors ${
                  localTextAlign === 'center' ? 'bg-blue-600 text-white' : 'text-slate-300'
                }`}
                title="Centrar"
              >
                <AlignCenter className="w-4 h-4" />
              </button>
              <button
                onClick={() => setLocalTextAlign('right')}
                className={`p-2 rounded hover:bg-slate-600 transition-colors ${
                  localTextAlign === 'right' ? 'bg-blue-600 text-white' : 'text-slate-300'
                }`}
                title="Alinear derecha"
              >
                <AlignRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setLocalTextAlign('justify')}
                className={`p-2 rounded hover:bg-slate-600 transition-colors ${
                  localTextAlign === 'justify' ? 'bg-blue-600 text-white' : 'text-slate-300'
                }`}
                title="Justificar"
              >
                <AlignJustify className="w-4 h-4" />
              </button>
            </div>

            {/* Tamaño de fuente */}
            <div className="flex items-center gap-2">
              <label className="text-sm text-slate-300">Tamaño:</label>
              <input
                type="number"
                min="8"
                max="72"
                value={localFontSize}
                onChange={(e) => setLocalFontSize(Number(e.target.value))}
                className="w-16 px-2 py-1 bg-slate-600 border border-slate-500 rounded text-white text-sm"
              />
            </div>

            {/* Fuente */}
            <div className="flex items-center gap-2">
              <label className="text-sm text-slate-300">Fuente:</label>
              <select
                value={localFontFamily}
                onChange={(e) => setLocalFontFamily(e.target.value)}
                className="px-2 py-1 bg-slate-600 border border-slate-500 rounded text-white text-sm"
              >
                <option value="Helvetica Neue">Helvetica Neue</option>
                <option value="Arial">Arial</option>
                <option value="Times New Roman">Times New Roman</option>
                <option value="Courier New">Courier New</option>
                <option value="Verdana">Verdana</option>
                <option value="Georgia">Georgia</option>
                <option value="Impact">Impact</option>
                <option value="Comic Sans MS">Comic Sans MS</option>
              </select>
            </div>

            {/* Color de texto */}
            <div className="flex items-center gap-2">
              <label className="text-sm text-slate-300">Color:</label>
              <input
                type="color"
                value={localColor}
                onChange={(e) => setLocalColor(e.target.value)}
                className="w-8 h-8 rounded cursor-pointer border border-slate-500"
              />
            </div>

            {/* Color de fondo */}
            <div className="flex items-center gap-2">
              <label className="text-sm text-slate-300">Fondo:</label>
              <input
                type="color"
                value={localBackgroundColor.startsWith('#') ? localBackgroundColor : '#000000'}
                onChange={(e) => setLocalBackgroundColor(e.target.value)}
                className="w-8 h-8 rounded cursor-pointer border border-slate-500"
              />
            </div>
          </div>
        </div>

        {/* Área de texto */}
        <div className="mb-4">
          <textarea
            ref={textareaRef}
            value={localValue}
            onChange={(e) => setLocalValue(e.target.value)}
            style={getTextStyle()}
            placeholder="Escribe tu texto aquí..."
            className="w-full"
          />
        </div>

        {/* Vista previa */}
        <div className="mb-4 p-3 bg-slate-700/50 rounded-lg">
          <div className="text-xs text-slate-400 mb-2">Vista previa:</div>
          <div
            style={getTextStyle()}
            dangerouslySetInnerHTML={{
              __html: localValue
                .replace(/<b>/g, '<strong>')
                .replace(/<\/b>/g, '</strong>')
                .replace(/<i>/g, '<em>')
                .replace(/<\/i>/g, '</em>')
                .replace(/<u>/g, '<u>')
                .replace(/<\/u>/g, '</u>')
            }}
          />
        </div>

        {/* Botones de acción */}
        <div className="flex gap-3 justify-end">
          <button
            onClick={handleCancel}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Guardar
          </button>
        </div>
      </div>
    </div>
  )
}
