'use client'

import { useState } from 'react'
import axios from 'axios'
import { Play, Settings, CheckCircle, AlertCircle } from 'lucide-react'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

interface ProcessingPanelProps {
  projectId: string
  videoInfo: any
  videoPath?: string | null
  onProcessingStart: () => void
  onProcessingComplete: (data: any) => void
  disabled: boolean
}

export default function ProcessingPanel({
  projectId,
  videoInfo,
  videoPath,
  onProcessingStart,
  onProcessingComplete,
  disabled
}: ProcessingPanelProps) {
  const [options, setOptions] = useState({
    enableAICuts: true,
    enableColorCorrection: true,
    enableTransitions: true,
  })

  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState<string>('')
  const [error, setError] = useState<string | null>(null)

  const startProcessing = async () => {
    setError(null)
    setProcessing(true)
    onProcessingStart()

    try {
      // Iniciar procesamiento
      const startResponse = await axios.post(
        `${API_URL}/api/process/${projectId}`,
        {
          ...options,
          videoPath: videoPath || undefined  // Enviar ruta del video si es local
        }
      )

      console.log('✅ Processing started:', startResponse.data)

      // Polling del estado
      pollStatus()
    } catch (err: any) {
      console.error('❌ Processing error:', err)
      setError(err.response?.data?.message || 'Error iniciando procesamiento')
      setProcessing(false)
    }
  }

  const pollStatus = async () => {
    const interval = setInterval(async () => {
      try {
        const response = await axios.get(`${API_URL}/api/process/status/${projectId}`)
        const data = response.data

        setProgress(data.progress || 0)
        setStatus(data.message || '')

        if (data.status === 'completed') {
          clearInterval(interval)
          setProcessing(false)
          onProcessingComplete(data)
        } else if (data.status === 'error') {
          clearInterval(interval)
          setProcessing(false)
          setError(data.message || 'Error en procesamiento')
        }
      } catch (err) {
        console.error('Error polling status:', err)
      }
    }, 2000)
  }

  return (
    <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
      <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
        <Settings className="w-5 h-5 text-purple-500" />
        Opciones de Procesamiento
      </h2>

      {/* Video Info */}
      <div className="mb-6 p-4 bg-slate-700/30 rounded-lg space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-slate-400">Duración:</span>
          <span className="font-medium">{Math.round(videoInfo.duration)}s</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Resolución:</span>
          <span className="font-medium">{videoInfo.resolution}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Formato:</span>
          <span className="font-medium">{videoInfo.format}</span>
        </div>
      </div>

      {/* Options */}
      <div className="space-y-3 mb-6">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={options.enableAICuts}
            onChange={(e) => setOptions({ ...options, enableAICuts: e.target.checked })}
            disabled={disabled || processing}
            className="w-5 h-5 rounded border-slate-600 text-blue-500 focus:ring-blue-500"
          />
          <div>
            <div className="font-medium">Cortes Inteligentes</div>
            <div className="text-sm text-slate-400">Análisis con GPT-4</div>
          </div>
        </label>

        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={options.enableColorCorrection}
            onChange={(e) => setOptions({ ...options, enableColorCorrection: e.target.checked })}
            disabled={disabled || processing}
            className="w-5 h-5 rounded border-slate-600 text-blue-500 focus:ring-blue-500"
          />
          <div>
            <div className="font-medium">Corrección de Color</div>
            <div className="text-sm text-slate-400">Mejorar brillo y contraste</div>
          </div>
        </label>

        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={options.enableTransitions}
            onChange={(e) => setOptions({ ...options, enableTransitions: e.target.checked })}
            disabled={disabled || processing}
            className="w-5 h-5 rounded border-slate-600 text-blue-500 focus:ring-blue-500"
          />
          <div>
            <div className="font-medium">Transiciones</div>
            <div className="text-sm text-slate-400">Entre clips cortados</div>
          </div>
        </label>
      </div>

      {/* Processing Status */}
      {processing && (
        <div className="mb-4 p-4 bg-blue-500/10 border border-blue-500 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm font-medium">{status}</span>
          </div>
          <div className="w-full bg-slate-700 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="text-xs text-slate-400 mt-1 text-right">{progress}%</div>
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 bg-red-500/10 border border-red-500 rounded-lg flex items-start gap-2">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {/* Start Button */}
      <button
        onClick={startProcessing}
        disabled={disabled || processing}
        className={`
          w-full py-3 px-4 rounded-lg font-semibold flex items-center justify-center gap-2
          transition-all
          ${disabled || processing
            ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
            : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white'
          }
        `}
      >
        {processing ? (
          <>
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Procesando...
          </>
        ) : (
          <>
            <Play className="w-5 h-5" />
            Procesar Video
          </>
        )}
      </button>
    </div>
  )
}

