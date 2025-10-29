'use client'

import { useState, useRef, useEffect } from 'react'
import { Play, Pause, SkipBack, SkipForward, Volume2, Maximize, Download, Type, Plus, Wand2 } from 'lucide-react'
import SubtitleEditor from './SubtitleEditor'
import Timeline from './TimelineEditor'
import SubtitleGenerator from './SubtitleGenerator'
import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

interface SubtitleWord {
  word: string
  start: number
  end: number
}

interface Subtitle {
  id: number
  start: number
  end: number
  text: string
  words?: SubtitleWord[]
  style: {
    fontSize: number
    color: string
    fontFamily: string
    backgroundColor: string
    position: 'top' | 'center' | 'bottom'
  }
}

export default function FilmoraEditor() {
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [videoUrl, setVideoUrl] = useState<string>('')
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(1)
  const [subtitles, setSubtitles] = useState<Subtitle[]>([])
  const [selectedSubtitle, setSelectedSubtitle] = useState<number | null>(null)
  const [showSubtitleGenerator, setShowSubtitleGenerator] = useState(false)
  const [showExportModal, setShowExportModal] = useState(false)
  const [exportQuality, setExportQuality] = useState<'high' | 'medium' | 'low'>('high')
  const [exporting, setExporting] = useState(false)
  
  const videoRef = useRef<HTMLVideoElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [videoFilePath, setVideoFilePath] = useState<string>('')
  const [uploading, setUploading] = useState(false)
  const [zoom, setZoom] = useState(100)
  
  // Estilos globales para todos los subtítulos
  const [globalFontSize, setGlobalFontSize] = useState(24)
  const [globalColor, setGlobalColor] = useState('#FFFFFF')
  const [globalKaraokeColor, setGlobalKaraokeColor] = useState('#FFD700')
  const [globalFontFamily, setGlobalFontFamily] = useState('Arial')
  const [globalBackgroundColor, setGlobalBackgroundColor] = useState('rgba(0, 0, 0, 0.5)')
  const [globalPosition, setGlobalPosition] = useState<'top' | 'center' | 'bottom'>('bottom')
  const [globalPositionY, setGlobalPositionY] = useState(20) // Posición en píxeles desde abajo
  
  // Ajustes de video
  const [brightness, setBrightness] = useState(100)
  const [contrast, setContrast] = useState(100)
  const [saturation, setSaturation] = useState(100)
  const [sharpness, setSharpness] = useState(0)
  
  // Pestaña activa en panel derecho
  const [rightPanelTab, setRightPanelTab] = useState<'styles' | 'video'>('styles')


  // Cargar video y subirlo automáticamente al servidor
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setVideoFile(file)
      const url = URL.createObjectURL(file)
      setVideoUrl(url)
      
      // Subir automáticamente al servidor
      setUploading(true)
      try {
        const formData = new FormData()
        formData.append('video', file)
        
        const response = await axios.post(`${API_URL}/api/upload`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        })
        
        if (response.data.success) {
          // Guardar la ruta del servidor
          const serverPath = response.data.project.path
          setVideoFilePath(serverPath)
          console.log('✅ Video subido:', serverPath)
        }
      } catch (error: any) {
        console.error('❌ Error subiendo video:', error)
        alert('Error subiendo el video: ' + (error.response?.data?.message || error.message))
      } finally {
        setUploading(false)
      }
    }
  }

  // Control de reproducción
  const togglePlay = () => {
    if (videoRef.current) {
      if (playing) {
        videoRef.current.pause()
      } else {
        videoRef.current.play()
      }
      setPlaying(!playing)
    }
  }

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime)
    }
  }

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration)
    }
  }

  const seekTo = (time: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = time
      setCurrentTime(time)
    }
  }

  const skipBackward = () => {
    seekTo(Math.max(0, currentTime - 5))
  }

  const skipForward = () => {
    seekTo(Math.min(duration, currentTime + 5))
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value)
    setVolume(vol)
    if (videoRef.current) {
      videoRef.current.volume = vol
    }
  }

  // Agregar subtítulo
  const addSubtitle = () => {
    const newSubtitle: Subtitle = {
      id: Date.now(),
      start: currentTime,
      end: currentTime + 3,
      text: 'Nuevo subtítulo',
      style: {
        fontSize: globalFontSize,
        color: globalColor,
        fontFamily: globalFontFamily,
        backgroundColor: globalBackgroundColor,
        position: globalPosition
      }
    }
    setSubtitles([...subtitles, newSubtitle])
    setSelectedSubtitle(newSubtitle.id)
  }

  // Actualizar subtítulo
  const updateSubtitle = (id: number, updates: Partial<Subtitle>) => {
    setSubtitles(subtitles.map(sub => 
      sub.id === id ? { ...sub, ...updates } : sub
    ))
  }

  // Eliminar subtítulo
  const deleteSubtitle = (id: number) => {
    setSubtitles(subtitles.filter(sub => sub.id !== id))
    if (selectedSubtitle === id) {
      setSelectedSubtitle(null)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="h-screen flex flex-col bg-slate-900">
      {/* Header */}
      <div className="bg-slate-800 border-b border-slate-700 p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold text-white">Editor de Video</h1>
          {videoFile && (
            <span className="text-sm text-slate-400">{videoFile.name}</span>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Abrir Video
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            onChange={handleFileSelect}
            className="hidden"
          />
          <button
            onClick={() => setShowExportModal(true)}
            disabled={!videoFile || subtitles.length === 0}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Exportar
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Tools & Editor */}
        <div className="w-96 bg-slate-800 border-r border-slate-700 p-4 overflow-y-auto">
          <h3 className="font-semibold mb-4 text-white">Herramientas</h3>
          
          {videoFile && (
            <div className="mb-4 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg" style={{ display: uploading ? 'block' : 'none' }}>
              {uploading ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full" />
                  <span className="text-xs text-blue-300">Subiendo video...</span>
                </div>
              ) : videoFilePath ? (
                <>
                  <label className="block text-xs font-medium text-green-300 mb-1">
                    ✅ Video guardado en servidor:
                  </label>
                  <p className="text-xs text-slate-400 break-all">
                    {videoFilePath}
                  </p>
                  <p className="text-xs text-green-400 mt-1">
                    🎯 Listo para generar subtítulos
                  </p>
                </>
              ) : (
                <p className="text-xs text-yellow-300">
                  ⏳ Subiendo...
                </p>
              )}
            </div>
          )}
          
          <div className="grid grid-cols-2 gap-2 mb-3">
            <button
              onClick={() => setShowSubtitleGenerator(true)}
              disabled={!videoFile}
              className="p-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-slate-700 disabled:to-slate-700 disabled:cursor-not-allowed text-white rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <Wand2 className="w-4 h-4" />
              <span className="text-sm">Generar IA</span>
            </button>

            <button
              onClick={addSubtitle}
              disabled={!videoFile}
              className="p-3 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span className="text-sm">Manual</span>
            </button>
          </div>

          {/* Editor individual - Cuando se selecciona un subtítulo */}
          {selectedSubtitle !== null && (
            <div className="mt-6 p-4 bg-slate-700/50 rounded-lg border border-slate-600">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-semibold text-white">Editar Subtítulo</h4>
                <button
                  onClick={() => setSelectedSubtitle(null)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  ✕ Cerrar
                </button>
              </div>
              
              {/* Navegación entre subtítulos */}
              <div className="flex gap-2 mb-3">
                <button
                  onClick={() => {
                    const currentIndex = subtitles.findIndex(s => s.id === selectedSubtitle)
                    if (currentIndex > 0) {
                      setSelectedSubtitle(subtitles[currentIndex - 1].id)
                    }
                  }}
                  disabled={subtitles.findIndex(s => s.id === selectedSubtitle) === 0}
                  className="flex-1 px-3 py-2 bg-slate-600 hover:bg-slate-500 disabled:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50 text-white text-xs rounded transition-colors"
                >
                  ← Anterior
                </button>
                <span className="px-3 py-2 bg-slate-600 text-white text-xs rounded flex items-center justify-center min-w-[60px]">
                  {subtitles.findIndex(s => s.id === selectedSubtitle) + 1} / {subtitles.length}
                </span>
                <button
                  onClick={() => {
                    const currentIndex = subtitles.findIndex(s => s.id === selectedSubtitle)
                    if (currentIndex < subtitles.length - 1) {
                      setSelectedSubtitle(subtitles[currentIndex + 1].id)
                    }
                  }}
                  disabled={subtitles.findIndex(s => s.id === selectedSubtitle) === subtitles.length - 1}
                  className="flex-1 px-3 py-2 bg-slate-600 hover:bg-slate-500 disabled:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50 text-white text-xs rounded transition-colors"
                >
                  Siguiente →
                </button>
              </div>
              
              <SubtitleEditor
                subtitle={subtitles.find(s => s.id === selectedSubtitle)!}
                onUpdate={(updates) => updateSubtitle(selectedSubtitle, updates)}
                onDelete={() => deleteSubtitle(selectedSubtitle)}
                onClose={() => setSelectedSubtitle(null)}
              />
            </div>
          )}
        </div>

        {/* Center - Video Preview */}
        <div className="flex-1 flex flex-col bg-black">
          {/* Zoom Control */}
          {videoUrl && (
            <div className="bg-slate-800 border-b border-slate-700 p-2 flex items-center gap-3">
              <span className="text-xs text-slate-400">Zoom:</span>
              <button
                onClick={() => setZoom(Math.max(25, zoom - 25))}
                className="px-2 py-1 bg-slate-700 hover:bg-slate-600 text-white text-xs rounded"
              >
                -
              </button>
              <input
                type="range"
                min="25"
                max="200"
                step="25"
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-32"
              />
              <span className="text-xs text-white font-medium w-12">{zoom}%</span>
              <button
                onClick={() => setZoom(Math.min(200, zoom + 25))}
                className="px-2 py-1 bg-slate-700 hover:bg-slate-600 text-white text-xs rounded"
              >
                +
              </button>
              <button
                onClick={() => setZoom(100)}
                className="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded"
              >
                Reset
              </button>
            </div>
          )}
          
          <div className="flex-1 flex items-center justify-center relative overflow-auto">
            {videoUrl ? (
              <div 
                className="relative inline-block"
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  transform: `scale(${zoom / 100})`,
                  transformOrigin: 'center center',
                  transition: 'transform 0.2s ease'
                }}
              >
                <video
                  ref={videoRef}
                  src={videoUrl}
                  onTimeUpdate={handleTimeUpdate}
                  onLoadedMetadata={handleLoadedMetadata}
                  style={{
                    maxWidth: '100%',
                    maxHeight: '53vh',
                    width: 'auto',
                    height: 'auto',
                    display: 'block',
                    filter: `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) blur(${sharpness < 0 ? Math.abs(sharpness) * 0.5 : 0}px) ${sharpness > 0 ? `contrast(${100 + sharpness * 2}%)` : ''}`
                  }}
                  onClick={togglePlay}
                />
                
                {/* Subtitle Overlay with Karaoke Effect */}
                {(() => {
                  const currentSubtitle = subtitles.find(sub => currentTime >= sub.start && currentTime <= sub.end)
                  if (!currentSubtitle) return null
                  return (
                  <div
                    className="absolute pointer-events-none flex items-center justify-center"
                    style={{
                      left: '5px',
                      right: '5px',
                      bottom: `${globalPositionY}px`
                    }}
                  >
                    <div
                      className="text-center rounded"
                      style={{
                        fontSize: `${globalFontSize}px`,
                        fontFamily: globalFontFamily,
                        backgroundColor: globalBackgroundColor,
                        maxWidth: '95%',
                        lineHeight: '1.5',
                        display: 'inline-block',
                        padding: '8px 16px',
                        boxSizing: 'border-box'
                      }}
                    >
                      {currentSubtitle.words && currentSubtitle.words.length > 0 ? (
                        // Efecto Karaoke: resaltar palabra por palabra
                        currentSubtitle.words.map((wordObj, idx) => {
                          const isActive = currentTime >= wordObj.start && currentTime <= wordObj.end
                          return (
                            <span
                              key={idx}
                              style={{
                                color: isActive ? globalKaraokeColor : globalColor,
                                fontWeight: isActive ? 'bold' : 'normal',
                                textShadow: isActive ? `0 0 10px ${globalKaraokeColor}CC` : 'none',
                                transition: 'color 0.1s ease, font-weight 0.1s ease, text-shadow 0.1s ease',
                                marginRight: '0.3em',
                                display: 'inline-block',
                                whiteSpace: 'nowrap'
                              }}
                            >
                              {wordObj.word}
                            </span>
                          )
                        })
                      ) : (
                        // Sin karaoke, solo mostrar texto
                        <span style={{ color: globalColor }}>
                          {currentSubtitle.text}
                        </span>
                      )}
                    </div>
                  </div>
                  )
                })()}
              </div>
            ) : (
              <div className="text-center text-slate-400">
                <p className="text-lg mb-4">No hay video cargado</p>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  Seleccionar Video
                </button>
              </div>
            )}
          </div>

          {/* Video Controls */}
          {videoUrl && (
            <div className="bg-slate-800 p-4 border-t border-slate-700">
              <div className="flex items-center gap-4 mb-3">
                <button
                  onClick={skipBackward}
                  className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
                >
                  <SkipBack className="w-5 h-5 text-white" />
                </button>
                
                <button
                  onClick={togglePlay}
                  className="p-3 bg-blue-600 hover:bg-blue-700 rounded-full transition-colors"
                >
                  {playing ? (
                    <Pause className="w-6 h-6 text-white" />
                  ) : (
                    <Play className="w-6 h-6 text-white" />
                  )}
                </button>
                
                <button
                  onClick={skipForward}
                  className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
                >
                  <SkipForward className="w-5 h-5 text-white" />
                </button>

                <div className="flex items-center gap-2 ml-4">
                  <Volume2 className="w-5 h-5 text-white" />
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={volume}
                    onChange={handleVolumeChange}
                    className="w-24"
                  />
                </div>

                <div className="flex-1 text-center text-white">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </div>
              </div>

              {/* Timeline Scrubber */}
              <input
                type="range"
                min="0"
                max={duration || 0}
                value={currentTime}
                onChange={(e) => seekTo(parseFloat(e.target.value))}
                className="w-full"
              />
            </div>
          )}
        </div>

        {/* Right Panel - Tabs */}
        <div className="w-80 bg-slate-800 border-l border-slate-700 flex flex-col">
          {/* Pestañas */}
          <div className="flex border-b border-slate-700">
            <button
              onClick={() => setRightPanelTab('styles')}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                rightPanelTab === 'styles'
                  ? 'bg-slate-700 text-white border-b-2 border-blue-500'
                  : 'text-slate-400 hover:text-white hover:bg-slate-750'
              }`}
            >
              🎨 Estilos
            </button>
            <button
              onClick={() => setRightPanelTab('video')}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                rightPanelTab === 'video'
                  ? 'bg-slate-700 text-white border-b-2 border-blue-500'
                  : 'text-slate-400 hover:text-white hover:bg-slate-750'
              }`}
            >
              🎬 Video
            </button>
          </div>

          {/* Contenido de pestañas */}
          <div className="flex-1 overflow-y-auto">
            {rightPanelTab === 'styles' ? (
              <div className="p-4">
                <h3 className="font-semibold mb-4 text-white">Estilos de Subtítulos</h3>
                <p className="text-xs text-slate-400 mb-4">Aplica a todos los subtítulos</p>
                
                {/* Tamaño de fuente */}
                <div className="mb-4">
                  <label className="block text-sm text-slate-300 mb-2">Tamaño: {globalFontSize}px</label>
                  <input
                    type="range"
                    min="12"
                    max="72"
                    value={globalFontSize}
                    onChange={(e) => setGlobalFontSize(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                
                {/* Fuente */}
                <div className="mb-4">
                  <label className="block text-sm text-slate-300 mb-2">Fuente</label>
                  <select
                    value={globalFontFamily}
                    onChange={(e) => setGlobalFontFamily(e.target.value)}
                    className="w-full p-2 bg-slate-700 border border-slate-600 rounded text-white"
                  >
                    <option value="Arial">Arial</option>
                    <option value="Helvetica">Helvetica</option>
                    <option value="Helvetica Neue">Helvetica Neue</option>
                    <option value="Times New Roman">Times New Roman</option>
                    <option value="Courier New">Courier New</option>
                    <option value="Verdana">Verdana</option>
                    <option value="Georgia">Georgia</option>
                    <option value="Impact">Impact</option>
                    <option value="Comic Sans MS">Comic Sans MS</option>
                  </select>
                </div>
                
                {/* Color de texto */}
                <div className="mb-4">
                  <label className="block text-sm text-slate-300 mb-2">Color de texto</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="color"
                      value={globalColor}
                      onChange={(e) => setGlobalColor(e.target.value)}
                      className="w-full h-10 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      value={globalColor}
                      onChange={(e) => {
                        const hex = e.target.value
                        if (/^#[0-9A-Fa-f]{0,6}$/.test(hex)) {
                          setGlobalColor(hex)
                        }
                      }}
                      placeholder="#FFFFFF"
                      className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white text-sm font-mono uppercase"
                    />
                  </div>
                </div>
                
                {/* Color karaoke */}
                <div className="mb-4">
                  <label className="block text-sm text-slate-300 mb-2">Color Karaoke (activo)</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="color"
                      value={globalKaraokeColor}
                      onChange={(e) => setGlobalKaraokeColor(e.target.value)}
                      className="w-full h-10 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      value={globalKaraokeColor}
                      onChange={(e) => {
                        const hex = e.target.value
                        if (/^#[0-9A-Fa-f]{0,6}$/.test(hex)) {
                          setGlobalKaraokeColor(hex)
                        }
                      }}
                      placeholder="#FFD700"
                      className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white text-sm font-mono uppercase"
                    />
                  </div>
                  <p className="text-xs text-slate-400 mt-1">Color que resalta cada palabra al hablar</p>
                </div>
                
                {/* Color de fondo */}
                <div className="mb-4">
                  <label className="block text-sm text-slate-300 mb-2">Fondo</label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setGlobalBackgroundColor('rgba(0, 0, 0, 0.5)')}
                      className="flex-1 p-2 bg-black/50 border border-slate-600 rounded text-white text-xs"
                    >
                      Negro
                    </button>
                    <button
                      onClick={() => setGlobalBackgroundColor('transparent')}
                      className="flex-1 p-2 border border-slate-600 rounded text-white text-xs"
                    >
                      Sin fondo
                    </button>
                  </div>
                </div>
                
                {/* Posición Vertical */}
                <div className="mb-4">
                  <label className="block text-sm text-slate-300 mb-2">Posición Vertical: {globalPositionY}px</label>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setGlobalPositionY(Math.max(0, globalPositionY - 5))}
                      className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded"
                    >
                      ↓ Bajar
                    </button>
                    <input
                      type="range"
                      min="0"
                      max="300"
                      step="5"
                      value={globalPositionY}
                      onChange={(e) => setGlobalPositionY(Number(e.target.value))}
                      className="flex-1"
                    />
                    <button
                      onClick={() => setGlobalPositionY(Math.min(300, globalPositionY + 5))}
                      className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded"
                    >
                      ↑ Subir
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    <button
                      onClick={() => setGlobalPositionY(10)}
                      className="p-2 bg-slate-700 hover:bg-slate-600 text-white rounded text-xs"
                    >
                      Abajo
                    </button>
                    <button
                      onClick={() => setGlobalPositionY(150)}
                      className="p-2 bg-slate-700 hover:bg-slate-600 text-white rounded text-xs"
                    >
                      Centro
                    </button>
                    <button
                      onClick={() => setGlobalPositionY(280)}
                      className="p-2 bg-slate-700 hover:bg-slate-600 text-white rounded text-xs"
                    >
                      Arriba
                    </button>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">Distancia desde el borde inferior del video</p>
                </div>
              </div>
            ) : (
              <div className="p-4">
                <h3 className="font-semibold mb-4 text-white">Ajustes de Video</h3>
                <p className="text-xs text-slate-400 mb-4">Modifica brillo, contraste y más</p>
                
                {/* Brillo */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm text-slate-300">☀️ Brillo</label>
                    <span className="text-xs text-slate-400">{brightness}%</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="150"
                    value={brightness}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                
                {/* Contraste */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm text-slate-300">◐ Contraste</label>
                    <span className="text-xs text-slate-400">{contrast}%</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="150"
                    value={contrast}
                    onChange={(e) => setContrast(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                
                {/* Saturación */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm text-slate-300">🎨 Saturación</label>
                    <span className="text-xs text-slate-400">{saturation}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="200"
                    value={saturation}
                    onChange={(e) => setSaturation(Number(e.target.value))}
                    className="w-full"
                  />
                  <p className="text-xs text-slate-500 mt-1">0 = Blanco y negro, 100 = Normal, 200 = Súper saturado</p>
                </div>
                
                {/* Nitidez */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm text-slate-300">✨ Nitidez</label>
                    <span className="text-xs text-slate-400">{sharpness > 0 ? `+${sharpness}` : sharpness}</span>
                  </div>
                  <input
                    type="range"
                    min="-20"
                    max="20"
                    value={sharpness}
                    onChange={(e) => setSharpness(Number(e.target.value))}
                    className="w-full"
                  />
                  <p className="text-xs text-slate-500 mt-1">Negativo = Desenfoque, 0 = Normal, Positivo = Más nítido</p>
                </div>
                
                {/* Vista previa de ajustes */}
                <div className="mb-4 p-3 bg-slate-700/50 rounded-lg">
                  <div className="text-xs text-slate-400 space-y-1">
                    <div className="flex justify-between">
                      <span>Brillo:</span>
                      <span className={brightness !== 100 ? 'text-blue-400 font-medium' : ''}>{brightness}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Contraste:</span>
                      <span className={contrast !== 100 ? 'text-blue-400 font-medium' : ''}>{contrast}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Saturación:</span>
                      <span className={saturation !== 100 ? 'text-blue-400 font-medium' : ''}>{saturation}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Nitidez:</span>
                      <span className={sharpness !== 0 ? 'text-blue-400 font-medium' : ''}>{sharpness}</span>
                    </div>
                  </div>
                </div>
                
                {/* Botón Reset */}
                <button
                  onClick={() => {
                    setBrightness(100)
                    setContrast(100)
                    setSaturation(100)
                    setSharpness(0)
                  }}
                  className="w-full p-2 bg-slate-700 hover:bg-slate-600 text-white rounded text-sm transition-colors flex items-center justify-center gap-2"
                >
                  <span>🔄</span>
                  Restablecer Ajustes
                </button>
                
                <p className="text-xs text-slate-500 mt-4 text-center">
                  💡 Estos ajustes son visuales. Al exportar se aplicarán al video final.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom - Timeline */}
      <div className="h-48 bg-slate-800 border-t border-slate-700">
        <Timeline
          duration={duration}
          currentTime={currentTime}
          subtitles={subtitles}
          selectedSubtitleId={selectedSubtitle}
          onSeek={seekTo}
          onSubtitleClick={(id) => {
            // Si es el mismo subtítulo, deseleccionar. Si es diferente, seleccionar el nuevo
            setSelectedSubtitle(id === selectedSubtitle ? null : id)
          }}
        />
      </div>

      {/* Subtitle Generator Modal */}
      {showSubtitleGenerator && (
        <SubtitleGenerator
          videoFile={videoFile}
          videoElement={videoRef.current}
          videoPath={videoFilePath}
          onSubtitlesGenerated={(newSubtitles) => {
            setSubtitles([...subtitles, ...newSubtitles])
          }}
          onClose={() => setShowSubtitleGenerator(false)}
        />
      )}

      {/* Export Modal */}
      {showExportModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-800 rounded-xl p-6 max-w-md w-full mx-4 border border-slate-700">
            <h2 className="text-xl font-bold text-white mb-4">Exportar Video con Subtítulos</h2>
            
            {!exporting ? (
              <>
                <p className="text-slate-300 mb-4">
                  Selecciona la calidad de exportación:
                </p>

                <div className="space-y-3 mb-6">
                  <button
                    onClick={() => setExportQuality('high')}
                    className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                      exportQuality === 'high'
                        ? 'border-green-500 bg-green-500/20'
                        : 'border-slate-600 bg-slate-700/50 hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-white">Alta Calidad</div>
                        <div className="text-sm text-slate-400">Misma calidad del original</div>
                      </div>
                      <div className="text-xs text-slate-500">~Grande</div>
                    </div>
                  </button>

                  <button
                    onClick={() => setExportQuality('medium')}
                    className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                      exportQuality === 'medium'
                        ? 'border-blue-500 bg-blue-500/20'
                        : 'border-slate-600 bg-slate-700/50 hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-white">Calidad Media</div>
                        <div className="text-sm text-slate-400">Balance entre calidad y tamaño</div>
                      </div>
                      <div className="text-xs text-slate-500">~Medio</div>
                    </div>
                  </button>

                  <button
                    onClick={() => setExportQuality('low')}
                    className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                      exportQuality === 'low'
                        ? 'border-yellow-500 bg-yellow-500/20'
                        : 'border-slate-600 bg-slate-700/50 hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-white">Calidad Baja</div>
                        <div className="text-sm text-slate-400">Archivo más pequeño</div>
                      </div>
                      <div className="text-xs text-slate-500">~Pequeño</div>
                    </div>
                  </button>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowExportModal(false)}
                    className="flex-1 py-2 px-4 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={() => {
                      setExporting(true)
                      // TODO: Implementar exportación
                      alert(`Exportando en calidad ${exportQuality}...`)
                      setTimeout(() => {
                        setExporting(false)
                        setShowExportModal(false)
                      }, 2000)
                    }}
                    className="flex-1 py-2 px-4 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Exportar
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center py-8">
                <div className="animate-spin w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-white font-medium">Exportando video...</p>
                <p className="text-sm text-slate-400 mt-2">Esto puede tomar unos minutos</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
