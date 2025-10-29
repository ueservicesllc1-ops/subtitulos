'use client'

import { Download, Video, FileText, Scissors, Sparkles, Image as ImageIcon } from 'lucide-react'
import AdvancedFeatures from './AdvancedFeatures'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

interface PreviewPanelProps {
  result: any
  processing: boolean
}

export default function PreviewPanel({ result, processing }: PreviewPanelProps) {
  if (!result && !processing) {
    return (
      <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700 h-full flex items-center justify-center">
        <div className="text-center text-slate-400">
          <Video className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg font-medium mb-2">Sin resultados aún</p>
          <p className="text-sm">Sube y procesa un video para ver los resultados aquí</p>
        </div>
      </div>
    )
  }

  if (processing) {
    return (
      <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700 h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-lg font-medium mb-2">Procesando video...</p>
          <p className="text-sm text-slate-400">Esto puede tomar unos minutos</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
      <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-green-500" />
        Resultado
      </h2>

      {/* Success Message */}
      <div className="mb-6 p-4 bg-green-500/10 border border-green-500 rounded-lg">
        <p className="text-green-400 font-medium">✅ Video procesado exitosamente</p>
      </div>

      {/* Analysis Summary */}
      {result.result?.analysis && (
        <div className="mb-6 space-y-3">
          <h3 className="font-semibold flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Análisis IA
          </h3>
          <div className="p-4 bg-slate-700/30 rounded-lg space-y-2 text-sm">
            {result.result.analysis.summary && (
              <p className="text-slate-300">{result.result.analysis.summary}</p>
            )}
            <div className="grid grid-cols-3 gap-3 mt-3">
              <div className="p-2 bg-slate-800/50 rounded">
                <div className="text-slate-400 text-xs">Segmentos analizados</div>
                <div className="text-lg font-bold text-blue-400">
                  {result.result.analysis.segmentsAnalyzed || 0}
                </div>
              </div>
              <div className="p-2 bg-slate-800/50 rounded">
                <div className="text-slate-400 text-xs">Transiciones</div>
                <div className="text-lg font-bold text-purple-400">
                  {result.result.analysis.transitionsSuggested || 0}
                </div>
              </div>
              <div className="p-2 bg-slate-800/50 rounded">
                <div className="text-slate-400 text-xs">Cortes aplicados</div>
                <div className="text-lg font-bold text-green-400">
                  {result.result.cutsApplied || 0}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Video Info */}
      <div className="mb-6 space-y-3">
        <h3 className="font-semibold flex items-center gap-2">
          <Video className="w-4 h-4" />
          Video Final
        </h3>
        <div className="p-4 bg-slate-700/30 rounded-lg space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-400">Archivo:</span>
            <span className="font-medium text-slate-300">{result.result?.filename}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Duración:</span>
            <span className="font-medium">
              {result.result?.info?.duration 
                ? `${Math.round(result.result.info.duration)}s` 
                : 'N/A'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Tamaño:</span>
            <span className="font-medium">
              {result.result?.info?.size 
                ? `${(result.result.info.size / 1024 / 1024).toFixed(2)} MB` 
                : 'N/A'}
            </span>
          </div>
          {result.result?.info?.video && (
            <div className="flex justify-between">
              <span className="text-slate-400">Resolución:</span>
              <span className="font-medium">
                {result.result.info.video.width}x{result.result.info.video.height}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Download Button */}
      {result.result?.downloadUrl && (
        <a
          href={`${API_URL}${result.result.downloadUrl}`}
          download
          className="w-full py-3 px-4 rounded-lg font-semibold flex items-center justify-center gap-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white transition-all"
        >
          <Download className="w-5 h-5" />
          Descargar Video Editado
        </a>
      )}

      {/* Características Avanzadas */}
      <div className="mt-6">
        <AdvancedFeatures result={result} />
      </div>

      {/* Tips */}
      <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
        <p className="text-sm text-blue-300">
          💡 <strong>Tip:</strong> El video incluye cortes inteligentes, thumbnail generado con DALL-E y evaluación de calidad.
        </p>
      </div>
    </div>
  )
}

