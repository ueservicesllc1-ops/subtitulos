'use client'

import { useState, useRef, useEffect } from 'react'
import { Wand2, Loader2, CheckCircle, AlertCircle, Mic, Cpu } from 'lucide-react'
import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

interface Subtitle {
  id: number
  start: number
  end: number
  text: string
  style: any
}

interface SubtitleGeneratorProps {
  videoFile: File | null
  videoElement: HTMLVideoElement | null
  videoPath?: string | null
  onSubtitlesGenerated: (subtitles: Subtitle[]) => void
  onClose: () => void
}

export default function SubtitleGenerator({ videoFile, videoElement, videoPath, onSubtitlesGenerated, onClose }: SubtitleGeneratorProps) {
  const [generating, setGenerating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [currentText, setCurrentText] = useState('')
  const [method, setMethod] = useState<'whisper' | 'webspeech'>('whisper')
  const [modelSize, setModelSize] = useState('base')
  
  const recognitionRef = useRef<any>(null)
  const subtitlesRef = useRef<Subtitle[]>([])
  const startTimeRef = useRef<number>(0)
  const segmentIdRef = useRef<number>(0)

  useEffect(() => {
    // Verificar si el navegador soporta Web Speech API
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition()
        recognitionRef.current.continuous = true
        recognitionRef.current.interimResults = true
        recognitionRef.current.lang = 'es-ES' // Cambiar según idioma
      }
    }
    
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }, [])

  const generateSubtitlesWithSpeechAPI = async () => {
    if (!videoElement || !videoFile) {
      setError('No hay video cargado')
      return
    }

    if (!recognitionRef.current) {
      setError('Tu navegador no soporta reconocimiento de voz. Usa Chrome o Edge.')
      return
    }

    setGenerating(true)
    setError(null)
    setProgress(10)
    setStatus('Preparando reconocimiento de voz...')
    subtitlesRef.current = []
    segmentIdRef.current = 0

    try {
      // Configurar eventos del reconocimiento
      recognitionRef.current.onstart = () => {
        setIsListening(true)
        setStatus('🎤 Escuchando audio del video...')
        setProgress(25)
      }

      recognitionRef.current.onresult = (event: any) => {
        let interimTranscript = ''
        let finalTranscript = ''

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript
          if (event.results[i].isFinal) {
            finalTranscript += transcript
            
            // Crear subtítulo cuando se completa una frase
            const endTime = videoElement.currentTime
            const newSubtitle: Subtitle = {
              id: Date.now() + segmentIdRef.current,
              start: startTimeRef.current,
              end: endTime,
              text: transcript.trim(),
              style: {
                fontSize: 24,
                color: '#FFFFFF',
                fontFamily: 'Arial',
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                position: 'bottom' as const
              }
            }
            
            if (newSubtitle.text.length > 0) {
              subtitlesRef.current.push(newSubtitle)
              segmentIdRef.current++
              setProgress(Math.min(95, 25 + (segmentIdRef.current * 5)))
            }
            
            startTimeRef.current = endTime
          } else {
            interimTranscript += transcript
          }
        }

        setCurrentText(finalTranscript || interimTranscript)
        setStatus(`📝 Generados: ${subtitlesRef.current.length} subtítulos`)
      }

      recognitionRef.current.onerror = (event: any) => {
        console.error('Error de reconocimiento:', event.error)
        if (event.error === 'no-speech') {
          setError('No se detectó audio. Asegúrate que el video tenga sonido.')
        } else {
          setError(`Error: ${event.error}`)
        }
        setGenerating(false)
        setIsListening(false)
      }

      recognitionRef.current.onend = () => {
        setIsListening(false)
        
        if (subtitlesRef.current.length > 0) {
          setProgress(100)
          setStatus('✅ ¡Subtítulos generados!')
          setSuccess(true)
          
          setTimeout(() => {
            onSubtitlesGenerated(subtitlesRef.current)
            onClose()
          }, 1500)
        } else {
          setError('No se generaron subtítulos. Intenta reproducir el video.')
          setGenerating(false)
        }
      }

      // Iniciar el video y el reconocimiento
      videoElement.currentTime = 0
      startTimeRef.current = 0
      
      await videoElement.play()
      recognitionRef.current.start()
      
      setStatus('🎬 Reproduciendo video y generando subtítulos...')

    } catch (err: any) {
      console.error('Error generando subtítulos:', err)
      setError(err.message || 'Error generando subtítulos')
      setGenerating(false)
      setIsListening(false)
    }
  }

  const stopGeneration = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
    if (videoElement) {
      videoElement.pause()
    }
    setGenerating(false)
    setIsListening(false)
  }

  const [language, setLanguage] = useState('es')
  const [maxWords, setMaxWords] = useState(10)
  
  const generateSubtitlesWithWhisper = async () => {
    if (!videoPath) {
      setError('No hay ruta de video disponible')
      return
    }

    setGenerating(true)
    setError(null)
    setProgress(10)
    setStatus('Iniciando Whisper local...')

    try {
      setProgress(25)
      setStatus('🤖 Cargando modelo Whisper...')

      const response = await axios.post(`${API_URL}/api/whisper/generate`, {
        videoPath: videoPath,
        modelSize: modelSize,
        language: language,
        maxWords: maxWords
      })

      if (response.data.success) {
        setProgress(90)
        setStatus('✨ Procesando subtítulos...')

        const subtitles = response.data.subtitles
        
        setProgress(100)
        setStatus('✅ ¡Completado!')
        setSuccess(true)

        setTimeout(() => {
          onSubtitlesGenerated(subtitles)
          onClose()
        }, 1500)
      } else {
        setError(response.data.error || 'Error generando subtítulos')
        setGenerating(false)
      }

    } catch (err: any) {
      console.error('Error con Whisper:', err)
      setError(err.response?.data?.error || err.message || 'Error generando subtítulos con Whisper')
      setGenerating(false)
    }
  }

  const generateSubtitles = () => {
    if (method === 'whisper') {
      generateSubtitlesWithWhisper()
    } else {
      generateSubtitlesWithSpeechAPI()
    }
  }

  const whisperLanguages = [
    { code: 'es', name: 'Español' },
    { code: 'en', name: 'English' },
    { code: 'fr', name: 'Français' },
    { code: 'de', name: 'Deutsch' },
    { code: 'it', name: 'Italiano' },
    { code: 'pt', name: 'Português' },
    { code: 'ru', name: 'Русский' },
    { code: 'ja', name: '日本語' },
    { code: 'zh', name: '中文' },
    { code: 'ko', name: '한국어' }
  ]

  const webSpeechLanguages = [
    { code: 'es-ES', name: 'Español (España)' },
    { code: 'es-MX', name: 'Español (México)' },
    { code: 'en-US', name: 'English (US)' },
    { code: 'en-GB', name: 'English (UK)' },
    { code: 'fr-FR', name: 'Français' },
    { code: 'de-DE', name: 'Deutsch' },
    { code: 'it-IT', name: 'Italiano' },
    { code: 'pt-BR', name: 'Português (Brasil)' }
  ]

  const models = [
    { value: 'tiny', name: 'Tiny - Muy rápido (~39 MB)' },
    { value: 'base', name: 'Base - Recomendado (~74 MB)' },
    { value: 'small', name: 'Small - Alta calidad (~244 MB)' },
    { value: 'medium', name: 'Medium - Excelente (~769 MB)' },
    { value: 'large', name: 'Large - Máxima calidad (~1550 MB)' }
  ]

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-slate-800 rounded-xl p-6 max-w-md w-full mx-4 border border-slate-700">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Cpu className="w-6 h-6 text-purple-500" />
          Generar Subtítulos Automáticos
        </h2>

        {!generating && !success && (
          <>
            <p className="text-slate-300 mb-4">
              Genera subtítulos automáticamente con <strong className="text-purple-400">Whisper de OpenAI</strong> ejecutándose en tu PC.
              <strong className="text-green-400"> ¡100% gratis y offline!</strong>
            </p>

            {/* Selector de método */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Método de generación:
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setMethod('whisper')}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    method === 'whisper'
                      ? 'border-purple-500 bg-purple-500/20'
                      : 'border-slate-600 bg-slate-700/50 hover:border-slate-500'
                  }`}
                >
                  <Cpu className="w-5 h-5 mx-auto mb-1" />
                  <div className="text-xs font-medium">Whisper Local</div>
                  <div className="text-xs text-slate-400">Muy preciso</div>
                </button>
                <button
                  onClick={() => setMethod('webspeech')}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    method === 'webspeech'
                      ? 'border-green-500 bg-green-500/20'
                      : 'border-slate-600 bg-slate-700/50 hover:border-slate-500'
                  }`}
                >
                  <Mic className="w-5 h-5 mx-auto mb-1" />
                  <div className="text-xs font-medium">Web Speech</div>
                  <div className="text-xs text-slate-400">Rápido</div>
                </button>
              </div>
            </div>

            {method === 'whisper' ? (
              <>
                {/* Whisper Options */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Modelo Whisper:
                  </label>
                  <select
                    value={modelSize}
                    onChange={(e) => setModelSize(e.target.value)}
                    className="w-full p-2 bg-slate-700 border border-slate-600 rounded text-white focus:outline-none focus:border-purple-500"
                  >
                    {models.map(model => (
                      <option key={model.value} value={model.value}>
                        {model.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Idioma:
                  </label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full p-2 bg-slate-700 border border-slate-600 rounded text-white focus:outline-none focus:border-purple-500"
                  >
                    {whisperLanguages.map(lang => (
                      <option key={lang.code} value={lang.code}>
                        {lang.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Máximo de palabras por subtítulo:
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="3"
                      max="20"
                      value={maxWords}
                      onChange={(e) => setMaxWords(Number(e.target.value))}
                      className="flex-1"
                    />
                    <span className="text-white font-medium w-12 text-center">{maxWords}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Menos palabras = más bloques de subtítulos
                  </p>
                </div>

                <div className="mb-4 p-4 bg-purple-500/10 border border-purple-500/30 rounded-lg">
                  <p className="text-sm text-purple-300">
                    <strong>🚀 Whisper Local:</strong> Precisión profesional. Ejecuta en tu PC sin internet. Primero descarga el modelo (~74-1550MB según elección).
                  </p>
                </div>

                {videoPath ? (
                  <div className="mb-4 p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                    <p className="text-xs text-green-300 mb-1">
                      ✅ Video listo en el servidor
                    </p>
                    <p className="text-xs text-slate-400 break-all">
                      {videoPath}
                    </p>
                    <p className="text-xs text-green-400 mt-1">
                      🚀 Whisper procesará el video
                    </p>
                  </div>
                ) : (
                  <div className="mb-4 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                    <p className="text-sm text-yellow-300">
                      ⚠️ Esperando que el video se suba al servidor...
                    </p>
                  </div>
                )}
              </>
            ) : (
              <>
                {/* Web Speech Options */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Idioma del video:
                  </label>
                  <select
                    value={language}
                    onChange={(e) => {
                      setLanguage(e.target.value)
                      if (recognitionRef.current) {
                        recognitionRef.current.lang = e.target.value
                      }
                    }}
                    className="w-full p-2 bg-slate-700 border border-slate-600 rounded text-white focus:outline-none focus:border-green-500"
                  >
                    {webSpeechLanguages.map(lang => (
                      <option key={lang.code} value={lang.code}>
                        {lang.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-4 p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                  <p className="text-sm text-green-300">
                    <strong>✅ Web Speech:</strong> Usa la API del navegador (Chrome/Edge). Rápido y sin instalación. Precisión buena.
                  </p>
                </div>

                <div className="mb-4 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                  <p className="text-xs text-blue-300">
                    <strong>Cómo funciona:</strong> El video se reproducirá y los subtítulos se generan en tiempo real.
                  </p>
                </div>
              </>
            )}

            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500 rounded-lg flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 py-2 px-4 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={generateSubtitles}
                disabled={method === 'whisper' ? !videoPath : (!videoFile || !videoElement)}
                className={`flex-1 py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 ${
                  method === 'whisper'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'
                    : 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700'
                } disabled:from-slate-700 disabled:to-slate-700 disabled:cursor-not-allowed text-white`}
              >
                {method === 'whisper' ? <Cpu className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                Generar
              </button>
            </div>
          </>
        )}

        {generating && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              {isListening ? (
                <Mic className="w-6 h-6 text-green-500 animate-pulse" />
              ) : (
                <Loader2 className="w-6 h-6 text-green-500 animate-spin" />
              )}
              <div className="flex-1">
                <p className="text-white font-medium">{status}</p>
                <p className="text-sm text-slate-400">{progress}%</p>
              </div>
            </div>

            <div className="w-full bg-slate-700 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Texto actual siendo transcrito */}
            {currentText && (
              <div className="p-3 bg-slate-700 rounded-lg border border-slate-600">
                <p className="text-sm text-slate-300">
                  <strong>Transcribiendo:</strong> {currentText}
                </p>
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={stopGeneration}
                className="w-full py-2 px-4 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
              >
                Detener
              </button>
            </div>

            <p className="text-xs text-slate-400 text-center">
              💡 El video se está reproduciendo. Los subtítulos se generan en tiempo real.
            </p>
          </div>
        )}

        {success && (
          <div className="text-center py-6">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <p className="text-xl font-bold text-white mb-2">¡Subtítulos generados!</p>
            <p className="text-slate-400">
              Se generaron {subtitlesRef.current.length} subtítulos
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

