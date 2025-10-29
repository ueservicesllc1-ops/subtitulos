'use client'

import { useState, useEffect } from 'react'
import { File, FilePlus, Save, FolderOpen, X } from 'lucide-react'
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

interface FileMenuProps {
  onNewProject: () => void
  onSave: () => void
  onSaveAs: () => void
  onLoadProject: (projectId: string) => void
  currentProjectId: string | null
  hasUnsavedChanges: boolean
}

export default function FileMenu({ 
  onNewProject, 
  onSave, 
  onSaveAs, 
  onLoadProject,
  currentProjectId,
  hasUnsavedChanges
}: FileMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [projects, setProjects] = useState<Project[]>([])
  const [showProjectsList, setShowProjectsList] = useState(false)

  // Cargar lista de proyectos
  useEffect(() => {
    if (showProjectsList) {
      loadProjects()
    }
  }, [showProjectsList])

  const loadProjects = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/projects`)
      if (response.data.success) {
        setProjects(response.data.projects || [])
      }
    } catch (error) {
      console.error('Error cargando proyectos:', error)
    }
  }

  const handleLoadProject = async (projectId: string) => {
    try {
      onLoadProject(projectId)
      setShowProjectsList(false)
      setIsOpen(false)
    } catch (error) {
      console.error('Error cargando proyecto:', error)
      alert('Error al cargar el proyecto')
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
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors flex items-center gap-2"
      >
        <File className="w-4 h-4" />
        Archivo
        {hasUnsavedChanges && (
          <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
        )}
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute top-full left-0 mt-2 bg-slate-800 border border-slate-700 rounded-lg shadow-xl z-20 min-w-[200px]">
            <div className="py-2">
              <button
                onClick={() => {
                  onNewProject()
                  setIsOpen(false)
                }}
                className="w-full px-4 py-2 text-left text-white hover:bg-slate-700 flex items-center gap-2 transition-colors"
              >
                <FilePlus className="w-4 h-4" />
                Nuevo Proyecto
              </button>

              <button
                onClick={() => {
                  setShowProjectsList(true)
                  setIsOpen(false)
                }}
                className="w-full px-4 py-2 text-left text-white hover:bg-slate-700 flex items-center gap-2 transition-colors"
              >
                <FolderOpen className="w-4 h-4" />
                Abrir Proyecto
              </button>

              <div className="border-t border-slate-700 my-2" />

              <button
                onClick={() => {
                  if (currentProjectId) {
                    onSave()
                  } else {
                    onSaveAs()
                  }
                  setIsOpen(false)
                }}
                disabled={!currentProjectId && !hasUnsavedChanges}
                className="w-full px-4 py-2 text-left text-white hover:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
              >
                <Save className="w-4 h-4" />
                Guardar
                {currentProjectId && <span className="text-xs text-slate-400">({currentProjectId})</span>}
              </button>

              <button
                onClick={() => {
                  onSaveAs()
                  setIsOpen(false)
                }}
                className="w-full px-4 py-2 text-left text-white hover:bg-slate-700 flex items-center gap-2 transition-colors"
              >
                <Save className="w-4 h-4" />
                Guardar Como...
              </button>
            </div>
          </div>
        </>
      )}

      {/* Modal de lista de proyectos */}
      {showProjectsList && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-30">
          <div className="bg-slate-800 border border-slate-700 rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-700 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">Abrir Proyecto</h2>
              <button
                onClick={() => setShowProjectsList(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 p-4">
              {projects.length === 0 ? (
                <div className="text-center text-slate-400 py-8">
                  No hay proyectos guardados
                </div>
              ) : (
                <div className="space-y-2">
                  {projects.map((project) => (
                    <div
                      key={project.id}
                      onClick={() => handleLoadProject(project.id)}
                      className="p-4 bg-slate-700 hover:bg-slate-600 rounded-lg cursor-pointer transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="font-semibold text-white">{project.name}</div>
                          <div className="text-sm text-slate-400 mt-1">
                            {project.subtitlesCount || 0} subtítulos
                            {project.videoFileName && ` • ${project.videoFileName}`}
                          </div>
                          <div className="text-xs text-slate-500 mt-1">
                            Actualizado: {project.updatedAt ? new Date(project.updatedAt).toLocaleString() : 'N/A'}
                          </div>
                        </div>
                        <button
                          onClick={(e) => handleDeleteProject(project.id, e)}
                          className="ml-4 p-2 text-red-400 hover:text-red-300 hover:bg-slate-700 rounded transition-colors"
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
          </div>
        </div>
      )}
    </div>
  )
}
