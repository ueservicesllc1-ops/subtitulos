'use client'

import { useState, useEffect } from 'react'
import { Sparkles, Image, Video, TrendingUp, CheckCircle2, AlertCircle } from 'lucide-react'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

interface AdvancedFeaturesProps {
  result: any
}

export default function AdvancedFeatures({ result }: AdvancedFeaturesProps) {
  const [features, setFeatures] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchFeatures()
  }, [])

  const fetchFeatures = async () => {
    try {
      const response = await fetch(`${API_URL}/api/advanced/features`)
      const data = await response.json()
      setFeatures(data.features)
    } catch (error) {
      console.error('Error cargando características:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!result) return null

  return (
    <div className="space-y-4">
      {/* Thumbnail Generado */}
      {result.result?.thumbnail && (
        <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Image className="w-5 h-5 text-purple-500" />
            Thumbnail Generado con DALL-E 3
          </h3>
          <div className="space-y-3">
            <img 
              src={result.result.thumbnail.url}
              alt="Thumbnail generado"
              className="w-full rounded-lg border border-slate-600"
            />
            <div className="text-sm text-slate-400">
              <p>Resolución: {result.result.thumbnail.size}</p>
              <p className="mt-1">✨ Generado automáticamente basándose en el contenido del video</p>
            </div>
          </div>
        </div>
      )}

      {/* Evaluación de Calidad */}
      {result.result?.evaluation && (
        <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-500" />
            Evaluación de Calidad
          </h3>
          
          {/* Score */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-400">Puntuación General</span>
              <span className="text-2xl font-bold text-green-400">
                {result.result.evaluation.score.toFixed(1)}/100
              </span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-green-500 to-emerald-600 h-3 rounded-full transition-all"
                style={{ width: `${result.result.evaluation.score}%` }}
              />
            </div>
          </div>

          {/* Reducción */}
          <div className="mb-4 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm text-blue-300">Reducción de duración</span>
              <span className="text-lg font-semibold text-blue-400">
                {result.result.evaluation.reductionPercentage}%
              </span>
            </div>
          </div>

          {/* Recomendaciones */}
          {result.result.evaluation.recommendations && result.result.evaluation.recommendations.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-slate-300">Recomendaciones:</p>
              {result.result.evaluation.recommendations.map((rec: any, index: number) => (
                <div 
                  key={index}
                  className={`p-3 rounded-lg border text-sm ${
                    rec.severity === 'high' 
                      ? 'bg-red-500/10 border-red-500/30 text-red-300'
                      : rec.severity === 'medium'
                      ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-300'
                      : 'bg-blue-500/10 border-blue-500/30 text-blue-300'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {rec.severity === 'high' ? (
                      <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="font-medium">{rec.message}</p>
                      <p className="text-xs mt-1 opacity-80">{rec.suggestion}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Características Disponibles */}
      {features && (
        <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-yellow-500" />
            Características IA Disponibles
          </h3>
          
          <div className="grid grid-cols-2 gap-3">
            {Object.entries(features).map(([key, feature]: [string, any]) => (
              <div
                key={key}
                className={`p-3 rounded-lg border ${
                  feature.status === 'available'
                    ? 'bg-green-500/10 border-green-500/30'
                    : 'bg-slate-700/30 border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium">{feature.name}</span>
                  <span className={`text-xs px-2 py-1 rounded ${
                    feature.status === 'available'
                      ? 'bg-green-500/20 text-green-300'
                      : 'bg-slate-600 text-slate-300'
                  }`}>
                    {feature.status === 'available' ? '✅ Activo' : '🔜 Próximamente'}
                  </span>
                </div>
                <p className="text-xs text-slate-400">{feature.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 p-3 bg-purple-500/10 border border-purple-500/30 rounded-lg">
            <p className="text-sm text-purple-300">
              💡 <strong>Nota:</strong> Sora se integrará automáticamente cuando OpenAI lo lance públicamente
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

