'use client'

import { useState, useEffect } from 'react'
import { FilePlus, FolderOpen, Upload, X } from 'lucide-react'
import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

interface Project {
  id: string
  name: string
  filename?: string
  createdAt?: string
  updatedAt?: string
  videoPath?: string
  videoFileName?: string
  subtitlesCount?: number
}

interface WelcomeModalProps {
  onNewProject: (projectName: string) => void
  onLoadProject: (projectId: string) => void
  onLoadFile: (file: File) => void
}

export default function WelcomeModal({ onNewProject, onLoadProject, onLoadFile }: WelcomeModalProps) {
  const [showNewProjectInput, setShowNewProjectInput] = useState(false)
  const [projectName, setProjectName] = useState(`Proyecto ${new Date().toLocaleDateString()}`)
  const [showProjectsList, setShowProjectsList] = useState(false)
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(false)

  // Cargar lista de proyectos cuando se muestra la lista
  useEffect(() => {
    if (showProjectsList) {
      loadProjects()
    }
  }, [showProjectsList])

  const loadProjects = async () => {
    setLoading(true)
    try {
      const response = await axios.get(`${API_URL}/api/projects`)
      if (response.data.success) {
        setProjects(response.data.projects || [])
      }
    } catch (error) {
      console.error('Error cargando proyectos:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleNewProject = () => {
    if (projectName.trim()) {
      onNewProject(projectName.trim())
    }
  }

  const handleLoadProject = (projectId: string) => {
    onLoadProject(projectId)
  }

  const handleLoadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && file.name.endsWith('.veproj')) {
      onLoadFile(file)
    } else {
      alert('Por favor selecciona un archivo .veproj válido')
    }
  }

  const handleDeleteProject = async (projectId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!confirm('¿Estás seguro de que quieres eliminar este proyecto?')) {
      return
    }

    try {
      await axios.delete(`${API_URL}/api/projects/${projectId}`)
      loadProjects()
    } catch (error) {
      console.error('Error eliminando proyecto:', error)
      alert('Error al eliminar el proyecto')
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50">
      <div className="bg-slate-800 border border-slate-700 rounded-lg shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-slate-700">
          <h1 className="text-3xl font-bold text-white mb-2 text-center">
            🎬 Video Copilot Editor
          </h1>
          <p className="text-slate-400 text-center">
            Selecciona una opción para comenzar
          </p>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Nuevo Proyecto */}
            <div className="bg-slate-700/50 rounded-lg p-6 hover:bg-slate-700 transition-colors">
              {!showNewProjectInput ? (
                <button
                  onClick={() => setShowNewProjectInput(true)}
                  className="w-full text-left"
                >
                  <div className="flex items-center gap-4 mb-3">
                    <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                      <FilePlus className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-white">Nuevo Proyecto</h3>
                      <p className="text-sm text-slate-400">Crea un proyecto desde cero</p>
                    </div>
                  </div>
                  <p className="text-slate-300 text-sm">
                    Comienza con un proyecto nuevo y agrega tu video y subtítulos.
                  </p>
                </button>
              ) : (
                <div>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                      <FilePlus className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-white">Nuevo Proyecto</h3>
                      <p className="text-sm text-slate-400">Ingresa el nombre del proyecto</p>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        handleNewProject()
                      }
                    }}
                    className="w-full p-3 bg-slate-800 border border-slate-600 rounded-lg text-white mb-4 focus:outline-none focus:border-blue-500"
                    placeholder="Nombre del proyecto..."
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleNewProject}
                      className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
                    >
                      Crear Proyecto
                    </button>
                    <button
                      onClick={() => {
                        setShowNewProjectInput(false)
                        setProjectName(`Proyecto ${new Date().toLocaleDateString()}`)
                      }}
                      className="px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded-lg transition-colors"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Abrir Proyecto */}
            <div className="bg-slate-700/50 rounded-lg p-6 hover:bg-slate-700 transition-colors">
              {!showProjectsList ? (
                <button
                  onClick={() => setShowProjectsList(true)}
                  className="w-full text-left"
                >
                  <div className="flex items-center gap-4 mb-3">
                    <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center">
                      <FolderOpen className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-white">Abrir Proyecto</h3>
                      <p className="text-sm text-slate-400">Carga un proyecto guardado</p>
                    </div>
                  </div>
                  <p className="text-slate-300 text-sm">
                    Continúa trabajando en un proyecto existente.
                  </p>
                </button>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center">
                        <FolderOpen className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-white">Abrir Proyecto</h3>
                        <p className="text-sm text-slate-400">Selecciona un proyecto</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowProjectsList(false)}
                      className="text-slate-400 hover:text-white transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {loading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full mx-auto mb-2"></div>
                      <p className="text-slate-400">Cargando proyectos...</p>
                    </div>
                  ) : projects.length === 0 ? (
                    <div className="text-center py-8 text-slate-400">
                      No hay proyectos guardados
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {projects.map((project) => (
                        <div
                          key={project.id}
                          onClick={() => handleLoadProject(project.id)}
                          className="p-3 bg-slate-800 hover:bg-slate-600 rounded-lg cursor-pointer transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="font-semibold text-white">{project.name}</div>
                              <div className="text-xs text-slate-400 mt-1">
                                {project.subtitlesCount || 0} subtítulos
                                {project.videoFileName && ` • ${project.videoFileName}`}
                              </div>
                              <div className="text-xs text-slate-500 mt-1">
                                {project.updatedAt ? new Date(project.updatedAt).toLocaleString() : 'N/A'}
                              </div>
                            </div>
                            <button
                              onClick={(e) => handleDeleteProject(project.id, e)}
                              className="ml-2 p-1 text-red-400 hover:text-red-300 hover:bg-slate-700 rounded transition-colors"
                              title="Eliminar proyecto"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Abrir desde archivo */}
          <div className="mt-6 pt-6 border-t border-slate-700">
            <label className="block">
              <div className="bg-slate-700/50 rounded-lg p-6 hover:bg-slate-700 transition-colors cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center">
                    <Upload className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-white">Abrir desde Archivo</h3>
                    <p className="text-sm text-slate-400">Carga un archivo .veproj desde tu computadora</p>
                  </div>
                </div>
              </div>
              <input
                type="file"
                accept=".veproj"
                onChange={handleLoadFile}
                className="hidden"
                id="project-file-input"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  )
}
