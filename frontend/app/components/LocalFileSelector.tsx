'use client'

import { useState, useRef } from 'react'
import axios from 'axios'
import { FolderOpen, Film, CheckCircle, AlertCircle, HardDrive } from 'lucide-react'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

interface LocalFileSelectorProps {
  onFileSelect: (data: any) => void
  disabled: boolean
}

export default function LocalFileSelector({ onFileSelect, disabled }: LocalFileSelectorProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [filePath, setFilePath] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // En un navegador web, obtenemos un File object con webkitRelativePath o name
    // Para una app de escritorio real, necesitarías Electron o similar
    const fullPath = (file as any).path || file.name
    setFilePath(fullPath)
    
    // Procesar el archivo directamente sin subirlo
    await handleLocalFile(fullPath, file)
  }

  const handlePathSubmit = async () => {
    if (!filePath.trim()) {
      setError('Por favor ingresa una ruta válida')
      return
    }

    setError(null)
    setLoading(true)

    try {
      const response = await axios.post(`${API_URL}/api/upload/local`, {
        filePath: filePath.trim()
      })

      console.log('✅ Archivo local cargado:', response.data)
      onFileSelect(response.data)
    } catch (err: any) {
      console.error('❌ Error:', err)
      setError(err.response?.data?.message || 'Error cargando archivo local')
    } finally {
      setLoading(false)
    }
  }

  const handleLocalFile = async (path: string, file: File) => {
    setError(null)
    setLoading(true)

    try {
      // Intentar con la ruta completa primero
      const response = await axios.post(`${API_URL}/api/upload/local`, {
        filePath: path
      })

      console.log('✅ Archivo local cargado:', response.data)
      onFileSelect(response.data)
    } catch (err: any) {
      // Si falla, es porque estamos en navegador y no tenemos la ruta completa
      // En este caso, fallback al upload tradicional
      console.log('⚠️ Ruta completa no disponible, usando upload alternativo...')
      await handleFallbackUpload(file)
    } finally {
      setLoading(false)
    }
  }

  const handleFallbackUpload = async (file: File) => {
    try {
      const formData = new FormData()
      formData.append('video', file)

      const response = await axios.post(`${API_URL}/api/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      console.log('✅ Upload completado:', response.data)
      onFileSelect(response.data)
    } catch (err: any) {
      console.error('❌ Error en upload:', err)
      setError(err.response?.data?.message || 'Error procesando archivo')
      throw err
    }
  }

  return (
    <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
      <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
        <HardDrive className="w-5 h-5 text-blue-500" />
        Seleccionar Video Local
      </h2>

      {/* Método 1: Selector de archivo */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-slate-300 mb-2">
          Opción 1: Buscar archivo
        </label>
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*"
          onChange={handleFileInputChange}
          disabled={disabled || loading}
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled || loading}
          className={`
            w-full py-3 px-4 rounded-lg border-2 border-dashed transition-all
            flex items-center justify-center gap-2
            ${disabled || loading 
              ? 'border-slate-600 bg-slate-800/50 text-slate-500 cursor-not-allowed' 
              : 'border-blue-500 hover:border-blue-400 hover:bg-blue-500/10 text-slate-300'
            }
          `}
        >
          <FolderOpen className="w-5 h-5" />
          {loading ? 'Procesando...' : 'Buscar Video en Disco'}
        </button>
      </div>

      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-700"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-slate-800 text-slate-400">O</span>
        </div>
      </div>

      {/* Método 2: Ruta manual */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-slate-300 mb-2">
          Opción 2: Ruta completa del archivo
        </label>
        <input
          type="text"
          value={filePath}
          onChange={(e) => setFilePath(e.target.value)}
          disabled={disabled || loading}
          placeholder="Ej: C:\Videos\mi-video.mp4"
          className={`
            w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600
            text-slate-200 placeholder-slate-400
            focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500
            ${disabled || loading ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        />
        <p className="mt-2 text-xs text-slate-400">
          💡 Windows: C:\ruta\al\video.mp4 | Mac/Linux: /ruta/al/video.mp4
        </p>
      </div>

      <button
        onClick={handlePathSubmit}
        disabled={disabled || loading || !filePath.trim()}
        className={`
          w-full py-3 px-4 rounded-lg font-semibold flex items-center justify-center gap-2
          transition-all
          ${disabled || loading || !filePath.trim()
            ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
            : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white'
          }
        `}
      >
        {loading ? (
          <>
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Cargando...
          </>
        ) : (
          <>
            <Film className="w-5 h-5" />
            Cargar Video
          </>
        )}
      </button>

      {error && (
        <div className="mt-4 p-3 bg-red-500/10 border border-red-500 rounded-lg flex items-start gap-2">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      <div className="mt-4 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
        <p className="text-sm text-blue-300">
          <strong>Nota:</strong> Esta app procesa videos directamente desde tu disco duro sin necesidad de subirlos. Simplemente selecciona el archivo o pega la ruta completa.
        </p>
      </div>
    </div>
  )
}

