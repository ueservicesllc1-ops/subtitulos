'use client'

import { useState, useRef, useEffect } from 'react'
import { Play, Pause, SkipBack, SkipForward, Volume2, Maximize, Download, Type, Plus, Wand2, Save, FolderOpen, Edit3 } from 'lucide-react'
import SubtitleEditor from './SubtitleEditor'
import Timeline from './TimelineEditor'
import SubtitleGenerator from './SubtitleGenerator'
import FileMenu from './FileMenu'
import WelcomeModal from './WelcomeModal'
import TextEditor from './TextEditor'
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
    fontWeight?: 'normal' | 'bold'
    fontStyle?: 'normal' | 'italic'
    textDecoration?: 'none' | 'underline'
    textAlign?: 'left' | 'center' | 'right' | 'justify'
    lineHeight?: number
    letterSpacing?: number
    wordSpacing?: number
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
  const projectFileInputRef = useRef<HTMLInputElement>(null)

  const [videoFilePath, setVideoFilePath] = useState<string>('')
  const [uploading, setUploading] = useState(false)
  const [zoom, setZoom] = useState(100)
  
  // Estilos globales para todos los subtítulos
  const [globalFontSize, setGlobalFontSize] = useState(24)
  const [globalColor, setGlobalColor] = useState('#FFFFFF')
  const [globalKaraokeColor, setGlobalKaraokeColor] = useState('#FFD700')
  const [globalFontFamily, setGlobalFontFamily] = useState('Helvetica Neue')
  const [globalBackgroundColor, setGlobalBackgroundColor] = useState('rgba(0, 0, 0, 0.5)')

  // Función para actualizar el fondo de todos los subtítulos existentes
  const updateAllSubtitlesBackground = (newBackgroundColor: string) => {
    setSubtitles(prevSubtitles => 
      prevSubtitles.map(sub => ({
        ...sub,
        style: {
          ...sub.style,
          backgroundColor: newBackgroundColor
        }
      }))
    );
  }

  // Función para actualizar el espaciado entre palabras de todos los subtítulos existentes
  const updateAllSubtitlesWordSpacing = (newWordSpacing: number) => {
    setSubtitles(prevSubtitles => 
      prevSubtitles.map(sub => ({
        ...sub,
        style: {
          ...sub.style,
          wordSpacing: newWordSpacing
        }
      }))
    );
  }
  const [globalPosition, setGlobalPosition] = useState<'top' | 'center' | 'bottom'>('bottom')
  const [globalPositionY, setGlobalPositionY] = useState(20)
  
  // Configuración de borde
  const [globalBorderColor, setGlobalBorderColor] = useState('#000000')
  const [globalBorderSize, setGlobalBorderSize] = useState(2)
  const [globalBorderEnabled, setGlobalBorderEnabled] = useState(false)
  const [globalBlackBorderEnabled, setGlobalBlackBorderEnabled] = useState(false)
  
  // Opciones de edición de texto
  const [globalFontWeight, setGlobalFontWeight] = useState<'normal' | 'bold'>('normal')
  const [globalFontStyle, setGlobalFontStyle] = useState<'normal' | 'italic'>('normal')
  const [globalTextDecoration, setGlobalTextDecoration] = useState<'none' | 'underline'>('none')
  const [globalTextAlign, setGlobalTextAlign] = useState<'left' | 'center' | 'right' | 'justify'>('center')
  const [globalLineHeight, setGlobalLineHeight] = useState(1.2)
  const [globalLetterSpacing, setGlobalLetterSpacing] = useState(0)
  const [globalWordSpacing, setGlobalWordSpacing] = useState(0)
  
  // Ajustes de video
  const [brightness, setBrightness] = useState(100)
  const [contrast, setContrast] = useState(100)
  const [saturation, setSaturation] = useState(100)
  const [sharpness, setSharpness] = useState(0)
  
  // Pestaña activa en panel derecho
  const [rightPanelTab, setRightPanelTab] = useState<'styles' | 'video'>('styles')

  // Estado del proyecto
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null)
  const [currentProjectName, setCurrentProjectName] = useState<string>('Proyecto sin nombre')
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [lastSavedData, setLastSavedData] = useState<any>(null)
  const [showWelcomeModal, setShowWelcomeModal] = useState(true) // Mostrar modal al inicio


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
          
          // Construir la URL del servidor para el video
          const fileName = response.data.project.filename
          const serverVideoUrl = `${API_URL}/uploads/${fileName}`
          setVideoUrl(serverVideoUrl)
          
          console.log('✅ Video subido:', serverPath)
          console.log('📹 URL del servidor:', serverVideoUrl)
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
      console.log('✅ Video metadata cargado:', {
        duration: videoRef.current.duration,
        videoWidth: videoRef.current.videoWidth,
        videoHeight: videoRef.current.videoHeight,
        src: videoRef.current.src,
        readyState: videoRef.current.readyState,
        networkState: videoRef.current.networkState
      })
    }
  }

  const handleCanPlay = () => {
    console.log('✅ Video listo para reproducir')
    // No reproducir automáticamente - el usuario debe hacer clic en play
  }

  const handleLoadStart = () => {
    // Video iniciando carga
  }

  const handleWaiting = () => {
    // Video esperando datos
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
        position: globalPosition,
        fontWeight: globalFontWeight,
        fontStyle: globalFontStyle,
        textDecoration: globalTextDecoration,
        textAlign: globalTextAlign,
        lineHeight: globalLineHeight,
        letterSpacing: globalLetterSpacing,
        wordSpacing: globalWordSpacing
      }
    }
    setSubtitles(prevSubtitles => [...prevSubtitles, newSubtitle])
    setSelectedSubtitle(newSubtitle.id)
    setHasUnsavedChanges(true)
  }

  // Actualizar subtítulo usando forma funcional para evitar problemas de estado obsoleto
  const updateSubtitle = (id: number, updates: Partial<Subtitle>) => {
    setSubtitles(prevSubtitles => prevSubtitles.map(sub => {
      if (sub.id === id) {
        const updatedSub = { ...sub, ...updates }
        
        // Si se actualiza el texto y es diferente a las palabras, limpiar palabras para mostrar texto corregido
        if (updates.text !== undefined && sub.words) {
          const wordsText = sub.words.map(w => w.word).join(' ').trim()
          if (updates.text.trim() !== wordsText) {
            updatedSub.words = undefined // Limpiar palabras para mostrar texto editado
          }
        }
        
        // Merge profundo del estilo si está presente
        if (updates.style) {
          updatedSub.style = {
            ...sub.style,
            ...updates.style
          }
        }
        
        return updatedSub
      }
      return sub
    }))
    setHasUnsavedChanges(true)
  }

  // Eliminar subtítulo usando forma funcional
  const deleteSubtitle = (id: number) => {
    setSubtitles(prevSubtitles => prevSubtitles.filter(sub => sub.id !== id))
    if (selectedSubtitle === id) {
      setSelectedSubtitle(null)
    }
    setHasUnsavedChanges(true)
  }

  // Guardar proyecto
  const saveProject = async (projectName?: string) => {
    try {
      const projectId = currentProjectId || `project_${Date.now()}`
      const name = projectName || currentProjectName || `Proyecto ${new Date().toLocaleDateString()}`

      // Extraer el nombre del archivo desde videoFilePath o usar el File.name
      const actualFileName = videoFilePath ? videoFilePath.split(/[\\/]/).pop() : (videoFile?.name || null)
      
      const projectData = {
        id: projectId,
        name,
        videoPath: videoFilePath,
        videoFileName: actualFileName, // Usar el nombre real del archivo (UUID.mp4)
        subtitles,
        metadata: {
          duration,
          currentTime,
          volume,
          zoom,
          globalFontSize,
          globalColor,
          globalKaraokeColor,
          globalFontFamily,
          globalBackgroundColor,
          globalPosition,
          globalPositionY,
          globalBorderColor,
          globalBorderSize,
          globalBorderEnabled,
          globalBlackBorderEnabled,
          globalFontWeight,
          globalFontStyle,
          globalTextDecoration,
          globalTextAlign,
          globalLineHeight,
          globalLetterSpacing,
          globalWordSpacing,
          brightness,
          contrast,
          saturation,
          sharpness
        },
        settings: {
          exportQuality
        },
        createdAt: lastSavedData?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }

      const response = await axios.post(`${API_URL}/api/projects`, projectData)

      if (response.data.success) {
        setCurrentProjectId(projectId)
        setCurrentProjectName(name)
        setHasUnsavedChanges(false)
        setLastSavedData(projectData)
        console.log(`✅ Proyecto guardado: ${name}`)
        return true
      }
      return false
    } catch (error: any) {
      console.error('Error guardando proyecto:', error)
      alert(`❌ Error guardando proyecto: ${error.response?.data?.message || error.message}`)
      return false
    }
  }

  // Guardar como nuevo proyecto
  const saveProjectAs = async () => {
    const projectName = prompt('Nombre del proyecto:', currentProjectName)
    if (projectName) {
      await saveProject(projectName)
    }
  }

  // Guardar como archivo .veproj
  const saveProjectAsFile = async () => {
    try {
      // Extraer el nombre del archivo desde videoFilePath o usar el File.name
      const actualFileName = videoFilePath ? videoFilePath.split(/[\\/]/).pop() : (videoFile?.name || null)
      
      const projectData = {
        version: '1.0.0',
        editor: 'Video Copilot Editor',
        id: currentProjectId || `project_${Date.now()}`,
        name: currentProjectName || `Proyecto ${new Date().toLocaleDateString()}`,
        videoPath: videoFilePath,
        videoFileName: actualFileName, // Usar el nombre real del archivo (UUID.mp4)
        subtitles,
        metadata: {
          duration,
          currentTime,
          volume,
          zoom,
          globalFontSize,
          globalColor,
          globalKaraokeColor,
          globalFontFamily,
          globalBackgroundColor,
          globalPosition,
          globalPositionY,
          globalBorderColor,
          globalBorderSize,
          globalBorderEnabled,
          globalBlackBorderEnabled,
          globalFontWeight,
          globalFontStyle,
          globalTextDecoration,
          globalTextAlign,
          globalLineHeight,
          globalLetterSpacing,
          globalWordSpacing,
          brightness,
          contrast,
          saturation,
          sharpness
        },
        settings: {
          exportQuality
        },
        createdAt: lastSavedData?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }

      const blob = new Blob([JSON.stringify(projectData, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${projectData.name.replace(/[^a-zA-Z0-9]/g, '_')}.veproj`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      console.log(`✅ Proyecto guardado como archivo: ${link.download}`)
    } catch (error: any) {
      console.error('Error guardando proyecto como archivo:', error)
      alert(`❌ Error guardando proyecto: ${error.message}`)
    }
  }

  // Cargar proyecto desde servidor
  const loadProject = async (projectId: string) => {
    try {
      const response = await axios.get(`${API_URL}/api/projects/${projectId}`)
      
      if (response.data.success) {
        const project = response.data.project
        
        // Cargar datos del proyecto
        setCurrentProjectId(project.id)
        setCurrentProjectName(project.name)
        setVideoFilePath(project.videoPath || '')
        setSubtitles(project.subtitles || [])
        
        // Cargar metadatos
        if (project.metadata) {
          setDuration(project.metadata.duration || 0)
          setCurrentTime(project.metadata.currentTime || 0)
          setVolume(project.metadata.volume || 1)
          setZoom(project.metadata.zoom || 100)
          setGlobalFontSize(project.metadata.globalFontSize || 24)
          setGlobalColor(project.metadata.globalColor || '#FFFFFF')
          setGlobalKaraokeColor(project.metadata.globalKaraokeColor || '#FFD700')
          setGlobalFontFamily(project.metadata.globalFontFamily || 'Helvetica Neue')
          setGlobalBackgroundColor(project.metadata.globalBackgroundColor || 'rgba(0, 0, 0, 0.5)')
          setGlobalPosition(project.metadata.globalPosition || 'bottom')
          setGlobalPositionY(project.metadata.globalPositionY || 20)
          setGlobalBorderColor(project.metadata.globalBorderColor || '#000000')
          setGlobalBorderSize(project.metadata.globalBorderSize || 2)
          setGlobalBorderEnabled(project.metadata.globalBorderEnabled || false)
          setGlobalBlackBorderEnabled(project.metadata.globalBlackBorderEnabled || false)
          setGlobalFontWeight(project.metadata.globalFontWeight || 'normal')
          setGlobalFontStyle(project.metadata.globalFontStyle || 'normal')
          setGlobalTextDecoration(project.metadata.globalTextDecoration || 'none')
          setGlobalTextAlign(project.metadata.globalTextAlign || 'center')
          setGlobalLineHeight(project.metadata.globalLineHeight || 1.2)
          setGlobalLetterSpacing(project.metadata.globalLetterSpacing || 0)
          setGlobalWordSpacing(project.metadata.globalWordSpacing || 0)
          setBrightness(project.metadata.brightness || 100)
          setContrast(project.metadata.contrast || 100)
          setSaturation(project.metadata.saturation || 100)
          setSharpness(project.metadata.sharpness || 0)
        }
        
        // Cargar video si existe
        if (project.videoPath) {
          // Construir URL desde el videoPath (nombre del archivo)
          const fileName = project.videoFileName || (typeof project.videoPath === 'string' ? project.videoPath.split(/[\\/]/).pop() : '')
          if (fileName) {
            const videoUrl = `${API_URL}/uploads/${fileName}`
            console.log('🎬 Cargando video desde servidor:', { videoPath: project.videoPath, fileName, videoUrl })
            setVideoUrl(videoUrl)
          }
        } else if (project.videoUrl) {
          // Fallback: usar URL guardada (para compatibilidad con proyectos antiguos)
          console.log('🎬 Cargando video con URL guardada (legacy):', project.videoUrl)
          setVideoUrl(project.videoUrl)
        }
        
        setHasUnsavedChanges(false)
        setLastSavedData(project)
        console.log(`✅ Proyecto cargado: ${project.name}`)
      }
    } catch (error: any) {
      console.error('Error cargando proyecto:', error)
      alert(`❌ Error cargando proyecto: ${error.response?.data?.message || error.message}`)
    }
  }

  // Cargar proyecto desde archivo .veproj
  const loadProjectFromFile = async (file: File) => {
    try {
      const text = await file.text()
      const project = JSON.parse(text)

      // Validar formato del archivo
      if (!project.version || !project.editor || project.editor !== 'Video Copilot Editor') {
        throw new Error('Formato de archivo inválido. Este archivo no es un proyecto de Video Copilot Editor.')
      }

      // Cargar datos del proyecto
      setCurrentProjectId(project.id)
      setCurrentProjectName(project.name)
      setVideoFilePath(project.videoPath || '')
      setSubtitles(project.subtitles || [])

      // Cargar metadatos
      if (project.metadata) {
        setDuration(project.metadata.duration || 0)
        setCurrentTime(project.metadata.currentTime || 0)
        setVolume(project.metadata.volume || 1)
        setZoom(project.metadata.zoom || 100)
        setGlobalFontSize(project.metadata.globalFontSize || 24)
        setGlobalColor(project.metadata.globalColor || '#FFFFFF')
        setGlobalKaraokeColor(project.metadata.globalKaraokeColor || '#FFD700')
        setGlobalFontFamily(project.metadata.globalFontFamily || 'Helvetica Neue')
        setGlobalBackgroundColor(project.metadata.globalBackgroundColor || 'rgba(0, 0, 0, 0.5)')
        setGlobalPosition(project.metadata.globalPosition || 'bottom')
        setGlobalPositionY(project.metadata.globalPositionY || 20)
        setGlobalBorderColor(project.metadata.globalBorderColor || '#000000')
        setGlobalBorderSize(project.metadata.globalBorderSize || 2)
        setGlobalBorderEnabled(project.metadata.globalBorderEnabled || false)
        setGlobalBlackBorderEnabled(project.metadata.globalBlackBorderEnabled || false)
        setGlobalFontWeight(project.metadata.globalFontWeight || 'normal')
        setGlobalFontStyle(project.metadata.globalFontStyle || 'normal')
        setGlobalTextDecoration(project.metadata.globalTextDecoration || 'none')
        setGlobalTextAlign(project.metadata.globalTextAlign || 'center')
        setGlobalLineHeight(project.metadata.globalLineHeight || 1.2)
        setGlobalLetterSpacing(project.metadata.globalLetterSpacing || 0)
        setGlobalWordSpacing(project.metadata.globalWordSpacing || 0)
        setBrightness(project.metadata.brightness || 100)
        setContrast(project.metadata.contrast || 100)
        setSaturation(project.metadata.saturation || 100)
        setSharpness(project.metadata.sharpness || 0)
      }

      if (project.settings) {
        setExportQuality(project.settings.exportQuality || 'high')
      }

      // Cargar video si existe
      if (project.videoPath) {
        // Construir URL desde el videoPath (nombre del archivo)
        const fileName = project.videoFileName || (typeof project.videoPath === 'string' ? project.videoPath.split(/[\\/]/).pop() : '')
        if (fileName) {
          const videoUrl = `${API_URL}/uploads/${fileName}`
          console.log('🎬 Cargando video desde archivo en servidor:', { videoPath: project.videoPath, fileName, videoUrl })
          setVideoUrl(videoUrl)
        }
      } else if (project.videoUrl) {
        // Fallback: usar URL guardada (para compatibilidad con proyectos antiguos)
        console.log('🎬 Cargando video desde archivo con URL guardada (legacy):', project.videoUrl)
        setVideoUrl(project.videoUrl)
      }

      setHasUnsavedChanges(false)
      setLastSavedData(project)
      console.log(`✅ Proyecto cargado desde archivo: ${project.name}`)
    } catch (error: any) {
      console.error('Error cargando proyecto desde archivo:', error)
      alert(`❌ Error cargando proyecto: ${error.message}`)
    }
  }

  // Nuevo proyecto desde modal de bienvenida
  const handleNewProjectFromModal = async (projectName: string) => {
    try {
      console.log('📝 Creando nuevo proyecto:', projectName)
      
      // Limpiar el editor
      setCurrentProjectId(null)
      setCurrentProjectName(projectName)
      setVideoFile(null)
      setVideoUrl('')
      setVideoFilePath('')
      setSubtitles([])
      setSelectedSubtitle(null)
      setCurrentTime(0)
      setDuration(0)
      setHasUnsavedChanges(false)
      setLastSavedData(null)

      // Guardar el nuevo proyecto vacío inmediatamente
      await saveProject(projectName)
      
      // Ocultar modal y mostrar editor
      setShowWelcomeModal(false)
      console.log('✅ Proyecto creado y modal cerrado')
    } catch (error) {
      console.error('❌ Error creando proyecto:', error)
      alert(`Error al crear el proyecto: ${error instanceof Error ? error.message : 'Error desconocido'}`)
    }
  }

  // Cargar proyecto desde modal de bienvenida
  const handleLoadProjectFromModal = async (projectId: string) => {
    try {
      console.log('📂 Cargando proyecto:', projectId)
      await loadProject(projectId)
      setShowWelcomeModal(false)
      console.log('✅ Proyecto cargado y modal cerrado')
    } catch (error) {
      console.error('❌ Error cargando proyecto:', error)
      alert(`Error al cargar el proyecto: ${error instanceof Error ? error.message : 'Error desconocido'}`)
    }
  }

  // Cargar proyecto desde archivo desde modal de bienvenida
  const handleLoadFileFromModal = async (file: File) => {
    try {
      console.log('📁 Cargando proyecto desde archivo:', file.name)
      await loadProjectFromFile(file)
      setShowWelcomeModal(false)
      console.log('✅ Proyecto cargado desde archivo y modal cerrado')
    } catch (error) {
      console.error('❌ Error cargando proyecto desde archivo:', error)
      alert(`Error al cargar el proyecto: ${error instanceof Error ? error.message : 'Error desconocido'}`)
    }
  }

  // Nuevo proyecto
  const newProject = async () => {
    // Preguntar si quiere guardar cambios actuales
    if (hasUnsavedChanges && currentProjectId) {
      const save = confirm('¿Tienes cambios sin guardar. ¿Quieres guardar el proyecto actual antes de crear uno nuevo?')
      if (save) {
        await saveProject()
      } else {
        if (!confirm('¿Estás seguro de que quieres continuar sin guardar?')) {
          return
        }
      }
    }

    // Pedir nombre del nuevo proyecto
    const projectName = prompt('Nombre del nuevo proyecto:', `Proyecto ${new Date().toLocaleDateString()}`)
    
    if (!projectName) {
      // Si cancela, no hacer nada
      return
    }

    // Limpiar el editor
    setCurrentProjectId(null)
    setCurrentProjectName(projectName)
    setVideoFile(null)
    setVideoUrl('')
    setVideoFilePath('')
    setSubtitles([])
    setSelectedSubtitle(null)
    setCurrentTime(0)
    setDuration(0)
    setHasUnsavedChanges(false)
    setLastSavedData(null)

    // Guardar el nuevo proyecto vacío inmediatamente
    await saveProject(projectName)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="h-screen flex flex-col bg-slate-900">
      {/* Modal de bienvenida */}
      {showWelcomeModal && (
        <WelcomeModal
          onNewProject={handleNewProjectFromModal}
          onLoadProject={handleLoadProjectFromModal}
          onLoadFile={handleLoadFileFromModal}
        />
      )}

      {/* Editor (solo se muestra si no está el modal de bienvenida) */}
      {!showWelcomeModal && (
        <>
          {/* Header */}
          <div className="bg-slate-800 border-b border-slate-700 p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FileMenu
            onNewProject={newProject}
            onSave={() => saveProject()}
            onSaveAs={saveProjectAs}
            onLoadProject={loadProject}
            currentProjectId={currentProjectId}
            hasUnsavedChanges={hasUnsavedChanges}
          />
          <h1 className="text-xl font-bold text-white">Editor de Video</h1>
          {currentProjectName && (
            <span className="text-sm text-slate-400">{currentProjectName}</span>
          )}
          {videoFile && (
            <span className="text-sm text-slate-500">• {videoFile.name}</span>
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
          <input
            ref={projectFileInputRef}
            type="file"
            accept=".veproj"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) {
                loadProjectFromFile(file)
              }
            }}
            className="hidden"
          />
          <button
            onClick={() => saveProjectAsFile()}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Guardar Archivo
          </button>
          <button
            onClick={() => projectFileInputRef.current?.click()}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors flex items-center gap-2"
          >
            <FolderOpen className="w-4 h-4" />
            Abrir Archivo
          </button>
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
          
          <div className="flex-1 flex items-center justify-center relative overflow-auto bg-black">
            {videoUrl ? (
              <div className="relative">
                <video
                  ref={videoRef}
                  src={videoUrl}
                  controls
                  playsInline
                  preload="metadata"
                  onTimeUpdate={handleTimeUpdate}
                  onLoadedMetadata={handleLoadedMetadata}
                  onCanPlay={handleCanPlay}
                  onLoadStart={handleLoadStart}
                  onWaiting={handleWaiting}
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                  onError={(e) => {
                    console.error('❌ Error del video:', e);
                    console.error('Video src:', videoUrl);
                    console.error('Video error details:', e.currentTarget.error);
                  }}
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
                    key={`subtitle-${currentSubtitle.id}-${currentSubtitle.text}-${globalFontSize}`}
                    className="pointer-events-none"
                    style={{
                      position: 'absolute',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      bottom: `${globalPositionY}px`,
                      width: '95%',
                      textAlign: 'center'
                    }}
                  >
                    <div
                      className="text-center rounded"
                      style={{
                        fontSize: `${globalFontSize}px`,
                        fontFamily: currentSubtitle.style?.fontFamily || globalFontFamily,
                        backgroundColor: (() => {
                          // Usar el estilo del subtítulo si existe, sino usar el global
                          const bgColor = currentSubtitle.style?.backgroundColor || globalBackgroundColor;
                          if (bgColor === 'transparent') {
                            return 'transparent';
                          }
                          return bgColor;
                        })(),
                        fontWeight: currentSubtitle.style?.fontWeight || globalFontWeight,
                        fontStyle: currentSubtitle.style?.fontStyle || globalFontStyle,
                        textDecoration: currentSubtitle.style?.textDecoration || globalTextDecoration,
                        textAlign: currentSubtitle.style?.textAlign || globalTextAlign,
                        lineHeight: currentSubtitle.style?.lineHeight || globalLineHeight,
                        letterSpacing: `${currentSubtitle.style?.letterSpacing || globalLetterSpacing}px`,
                        wordSpacing: `${currentSubtitle.style?.wordSpacing || globalWordSpacing}px`,
                        maxWidth: '95%',
                        display: 'inline-block',
                        padding: (() => {
                          const bgColor = currentSubtitle.style?.backgroundColor || globalBackgroundColor;
                          return bgColor === 'transparent' ? '0px' : '8px 16px';
                        })(),
                        boxSizing: 'border-box'
                      }}
                    >
                      {(() => {
                        // Si el subtítulo tiene palabras y el texto coincide con las palabras (no editado manualmente), mostrar karaoke
                        const wordsText = currentSubtitle.words?.map(w => w.word).join(' ') || ''
                        const textMatchesWords = currentSubtitle.text.trim() === wordsText.trim()
                        
                        // Función para calcular progreso de animación (0 a 1) - EFECTO OPUS CLIP
                        const getWordAnimationProgress = (wordStart: number, wordEnd: number, currentTime: number) => {
                          if (currentTime < wordStart) return 0
                          if (currentTime > wordEnd) return 1
                          const duration = wordEnd - wordStart
                          if (duration === 0) return 1
                          return (currentTime - wordStart) / duration
                        }
                        
                        if (currentSubtitle.words && currentSubtitle.words.length > 0 && textMatchesWords) {
                          // EFECTO KARAOKE OPUS CLIP: Las letras crecen mientras cambian de color (CLON EXACTO)
                          return currentSubtitle.words.map((wordObj, idx) => {
                            const isActive = currentTime >= wordObj.start && currentTime <= wordObj.end
                            const progress = getWordAnimationProgress(wordObj.start, wordObj.end, currentTime)
                            
                            // Calcular escala: empieza en 1.0 (tamaño normal) y crece hasta 1.25 (25% más grande) cuando está activo
                            // Progreso suave basado en el tiempo dentro de la palabra
                            const scale = isActive ? 1.0 + (progress * 0.25) : 1.0
                            
                            return (
                              <span
                                key={idx}
                                style={{
                                  color: isActive ? globalKaraokeColor : globalColor,
                                  fontWeight: isActive ? 'bold' : (currentSubtitle.style?.fontWeight || globalFontWeight),
                                  fontStyle: currentSubtitle.style?.fontStyle || globalFontStyle,
                                  textDecoration: currentSubtitle.style?.textDecoration || globalTextDecoration,
                                  letterSpacing: `${currentSubtitle.style?.letterSpacing || globalLetterSpacing}px`,
                                  transform: `scale(${scale})`,
                                  transition: 'color 0.05s ease, font-weight 0.05s ease, transform 0.05s ease, text-shadow 0.05s ease',
                                  marginRight: `${(currentSubtitle.style?.wordSpacing || globalWordSpacing) + 4}px`,
                                  display: 'inline-block',
                                  whiteSpace: 'nowrap',
                                  transformOrigin: 'center bottom', // Cambiar a bottom para que no se mueva hacia arriba
                                  // Borde de texto
                                  WebkitTextStroke: globalBorderEnabled ? `${globalBorderSize}px ${globalBorderColor}` : 'none',
                                  // Borde negro externo con text-shadow
                                  textShadow: isActive ? 
                                    (globalBlackBorderEnabled ? 
                                      `0 0 3px #000000, 0 0 3px #000000, 0 0 3px #000000, 0 0 3px #000000, 0 0 15px ${globalKaraokeColor}CC, 0 0 30px ${globalKaraokeColor}88` : 
                                      `0 0 15px ${globalKaraokeColor}CC, 0 0 30px ${globalKaraokeColor}88`) :
                                    (globalBlackBorderEnabled ? 
                                      `0 0 3px #000000, 0 0 3px #000000, 0 0 3px #000000, 0 0 3px #000000` : 
                                      'none')
                                }}
                              >
                                {wordObj.word}
                              </span>
                            )
                          })
                        } else {
                          // Texto editado manualmente o sin karaoke, mostrar texto corregido
                          return (
                            <span style={{ 
                              color: currentSubtitle.style?.color || globalColor,
                              fontWeight: currentSubtitle.style?.fontWeight || globalFontWeight,
                              fontStyle: currentSubtitle.style?.fontStyle || globalFontStyle,
                              textDecoration: currentSubtitle.style?.textDecoration || globalTextDecoration,
                              letterSpacing: `${currentSubtitle.style?.letterSpacing || globalLetterSpacing}px`,
                              WebkitTextStroke: globalBorderEnabled ? `${globalBorderSize}px ${globalBorderColor}` : 'none',
                              // Borde negro externo con text-shadow
                              textShadow: globalBlackBorderEnabled ? 
                                `0 0 3px #000000, 0 0 3px #000000, 0 0 3px #000000, 0 0 3px #000000` : 
                                'none'
                            }}>
                              {currentSubtitle.text}
                            </span>
                          )
                        }
                      })()}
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
                      onClick={() => {
                        setGlobalBackgroundColor('rgba(0, 0, 0, 0.5)');
                        updateAllSubtitlesBackground('rgba(0, 0, 0, 0.5)');
                      }}
                      className={`flex-1 p-2 border rounded text-white text-xs ${
                        globalBackgroundColor === 'rgba(0, 0, 0, 0.5)' 
                          ? 'bg-blue-600 border-blue-500' 
                          : 'bg-black/50 border-slate-600'
                      }`}
                    >
                      Negro
                    </button>
                    <button
                      onClick={() => {
                        setGlobalBackgroundColor('transparent');
                        updateAllSubtitlesBackground('transparent');
                      }}
                      className={`flex-1 p-2 border rounded text-white text-xs ${
                        globalBackgroundColor === 'transparent' 
                          ? 'bg-blue-600 border-blue-500' 
                          : 'border-slate-600'
                      }`}
                    >
                      Sin fondo
                    </button>
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    Actual: {globalBackgroundColor === 'transparent' ? 'Sin fondo' : 'Negro con transparencia'}
                  </div>
                  
                  {/* Vista previa del fondo */}
                  <div className="mt-2 p-2 bg-slate-700/50 rounded">
                    <div className="text-xs text-slate-400 mb-1">Vista previa:</div>
                    <div 
                      className="text-sm p-2 rounded"
                      style={{
                        backgroundColor: globalBackgroundColor === 'transparent' ? 'transparent' : globalBackgroundColor,
                        color: globalColor,
                        fontFamily: globalFontFamily
                      }}
                    >
                      Texto de ejemplo
                    </div>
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
                
                {/* Configuración de Borde eliminada por solicitud */}

                {/* Opciones de Edición de Texto */}
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-white mb-3">Edición de Texto</h4>
                  
                  {/* Estilo de fuente */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-2">Peso de fuente</label>
                      <select
                        value={globalFontWeight}
                        onChange={(e) => setGlobalFontWeight(e.target.value as 'normal' | 'bold')}
                        className="w-full p-2 bg-slate-700 border border-slate-600 rounded text-white text-sm"
                      >
                        <option value="normal">Normal</option>
                        <option value="bold">Negrita</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-xs text-slate-300 mb-2">Estilo</label>
                      <select
                        value={globalFontStyle}
                        onChange={(e) => setGlobalFontStyle(e.target.value as 'normal' | 'italic')}
                        className="w-full p-2 bg-slate-700 border border-slate-600 rounded text-white text-sm"
                      >
                        <option value="normal">Normal</option>
                        <option value="italic">Cursiva</option>
                      </select>
                    </div>
                  </div>

                  {/* Decoración y alineación */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-2">Decoración</label>
                      <select
                        value={globalTextDecoration}
                        onChange={(e) => setGlobalTextDecoration(e.target.value as 'none' | 'underline')}
                        className="w-full p-2 bg-slate-700 border border-slate-600 rounded text-white text-sm"
                      >
                        <option value="none">Ninguna</option>
                        <option value="underline">Subrayado</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-xs text-slate-300 mb-2">Alineación</label>
                      <select
                        value={globalTextAlign}
                        onChange={(e) => setGlobalTextAlign(e.target.value as 'left' | 'center' | 'right' | 'justify')}
                        className="w-full p-2 bg-slate-700 border border-slate-600 rounded text-white text-sm"
                      >
                        <option value="left">Izquierda</option>
                        <option value="center">Centro</option>
                        <option value="right">Derecha</option>
                        <option value="justify">Justificado</option>
                      </select>
                    </div>
                  </div>

                  {/* Espaciado */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-2">Interlineado: {globalLineHeight}</label>
                      <input
                        type="range"
                        min="0.8"
                        max="2.5"
                        step="0.1"
                        value={globalLineHeight}
                        onChange={(e) => setGlobalLineHeight(Number(e.target.value))}
                        className="w-full"
                      />
                      <div className="flex justify-between text-xs text-slate-400 mt-1">
                        <span>0.8</span>
                        <span>2.5</span>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-xs text-slate-300 mb-2">Espaciado entre letras: {globalLetterSpacing}px</label>
                      <input
                        type="range"
                        min="-2"
                        max="10"
                        step="0.5"
                        value={globalLetterSpacing}
                        onChange={(e) => setGlobalLetterSpacing(Number(e.target.value))}
                        className="w-full"
                      />
                      <div className="flex justify-between text-xs text-slate-400 mt-1">
                        <span>-2px</span>
                        <span>10px</span>
                      </div>
                    </div>
                  </div>

                  {/* Espaciado entre palabras */}
                  <div className="mb-4">
                    <label className="block text-xs text-slate-300 mb-2">Espaciado entre palabras: {globalWordSpacing}px</label>
                    <input
                      type="range"
                      min="-5"
                      max="20"
                      step="1"
                      value={globalWordSpacing}
                      onChange={(e) => {
                        const newValue = Number(e.target.value);
                        setGlobalWordSpacing(newValue);
                        updateAllSubtitlesWordSpacing(newValue);
                      }}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-slate-400 mt-1">
                      <span>-5px</span>
                      <span>20px</span>
                    </div>
                  </div>

                  {/* Borde negro */}
                  <div className="mb-4">
                    <div className="flex items-center gap-2 mb-3">
                      <input
                        type="checkbox"
                        id="blackBorderEnabled"
                        checked={globalBlackBorderEnabled}
                        onChange={(e) => setGlobalBlackBorderEnabled(e.target.checked)}
                        className="w-4 h-4 text-blue-600 bg-slate-700 border-slate-600 rounded focus:ring-blue-500"
                      />
                      <label htmlFor="blackBorderEnabled" className="text-sm text-slate-300">
                        Borde negro externo (no se come al crecer)
                      </label>
                    </div>
                  </div>

                  {/* Vista previa del texto */}
                  <div className="p-3 bg-slate-700/50 rounded-lg">
                    <div className="text-xs text-slate-400 mb-2">Vista previa del texto:</div>
                    <div 
                      className="text-lg"
                      style={{
                        color: globalColor,
                        fontFamily: globalFontFamily,
                        fontWeight: globalFontWeight,
                        fontStyle: globalFontStyle,
                        textDecoration: globalTextDecoration,
                        textAlign: globalTextAlign,
                        lineHeight: globalLineHeight,
                        letterSpacing: `${globalLetterSpacing}px`,
                        wordSpacing: `${globalWordSpacing}px`,
                        WebkitTextStroke: globalBorderEnabled ? `${globalBorderSize}px ${globalBorderColor}` : 'none',
                        // Borde negro externo con text-shadow
                        textShadow: globalBlackBorderEnabled ? 
                          `0 0 3px #000000, 0 0 3px #000000, 0 0 3px #000000, 0 0 3px #000000` : 
                          'none'
                      }}
                    >
                      Texto de ejemplo con todos los estilos aplicados
                    </div>
                  </div>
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
              setSubtitles(prevSubtitles => [...prevSubtitles, ...newSubtitles])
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
                    onClick={async () => {
                      if (!videoFilePath || subtitles.length === 0) {
                        alert('Necesitas un video y al menos un subtítulo para exportar')
                        return
                      }

                      setExporting(true)
                      try {
                        // Obtener tamaño real del video en la vista previa
                        let previewWidth = 960;
                        let previewHeight = 540;
                        if (videoRef.current) {
                          const video = videoRef.current;
                          previewWidth = video.clientWidth || video.offsetWidth || video.videoWidth || 960;
                          previewHeight = video.clientHeight || video.offsetHeight || video.videoHeight || 540;
                          console.log(`📐 Tamaño de vista previa: ${previewWidth}x${previewHeight}`);
                        }

                        // Preparar datos para exportación - Incluir words para karaoke si existe
                        const exportData = {
                          videoPath: videoFilePath,
                          subtitles: subtitles.map(sub => ({
                            id: sub.id,
                            start: sub.start,
                            end: sub.end,
                            text: sub.text,
                            words: sub.words // Incluir palabras para efecto karaoke
                          })),
                          quality: exportQuality,
                          brightness: brightness,
                          contrast: contrast,
                          saturation: saturation,
                          // Colores para karaoke
                          subtitleColor: globalColor,
                          karaokeColor: globalKaraokeColor,
                          backgroundColor: globalBackgroundColor,
                          fontSize: globalFontSize,
                          fontFamily: globalFontFamily,
                          positionY: globalPositionY, // Posición Y para coincidir con vista previa
                          previewWidth: previewWidth, // Ancho del contenedor de vista previa
                          previewHeight: previewHeight // Alto del contenedor de vista previa
                        }

                        console.log('📤 Exportando video...', exportData)

                        // Llamar al backend para exportar
                        const response = await axios.post(`${API_URL}/api/download/export`, exportData, {
                          headers: {
                            'Content-Type': 'application/json'
                          }
                        })

                        if (response.data.success) {
                          // Descargar el archivo
                          const downloadUrl = `${API_URL}${response.data.downloadUrl}`
                          console.log('📥 Descargando desde:', downloadUrl)
                          console.log('📊 Info:', response.data)
                          
                          // Abrir en nueva pestaña y forzar descarga
                          // Esto funciona mejor con archivos grandes
                          const link = document.createElement('a')
                          link.href = downloadUrl
                          link.download = response.data.filename || 'video_exportado.mp4'
                          link.target = '_blank'
                          link.style.display = 'none'
                          document.body.appendChild(link)
                          link.click()
                          
                          // Esperar un poco antes de remover
                          setTimeout(() => {
                            document.body.removeChild(link)
                          }, 100)

                          alert(`✅ Video exportado exitosamente!\n\nTamaño: ${response.data.sizeMB} MB\nDuración: ${Math.round(response.data.duration || 0)}s\n\nEl archivo se está descargando...`)
                          setShowExportModal(false)
                        } else {
                          throw new Error(response.data.message || 'Error al exportar')
                        }
                      } catch (error: any) {
                        console.error('❌ Error exportando:', error)
                        console.error('Respuesta completa:', error.response?.data)
                        
                        const errorMessage = error.response?.data?.message || error.response?.data?.error || error.message || 'Error desconocido al exportar'
                        const errorDetails = error.response?.data?.details ? `\n\nDetalles:\n${error.response.data.details}` : ''
                        
                        alert(`❌ Error al exportar video:\n\n${errorMessage}${errorDetails}\n\nRevisa la consola del backend para más detalles.`)
                      } finally {
                        setExporting(false)
                      }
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
                <p className="text-sm text-slate-400 mt-2">
                  Procesando video con subtítulos y ajustes...
                  <br />
                  Esto puede tomar unos minutos dependiendo del tamaño
                </p>
                <p className="text-xs text-slate-500 mt-3">
                  💡 El video se descargará automáticamente cuando esté listo
                </p>
              </div>
            )}
          </div>
        </div>
        )}
        </>
      )}
    </div>
  )
}
