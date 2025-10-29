'use client'

import { useState } from 'react'
import LocalFileSelector from './components/LocalFileSelector'
import ProcessingPanel from './components/ProcessingPanel'
import PreviewPanel from './components/PreviewPanel'
import CopilotChat from './components/CopilotChat'
import { Film, Edit3 } from 'lucide-react'
import Link from 'next/link'

export default function Home() {
  const [projectId, setProjectId] = useState<string | null>(null)
  const [videoInfo, setVideoInfo] = useState<any>(null)
  const [videoPath, setVideoPath] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)
  const [result, setResult] = useState<any>(null)

  const handleFileSelect = (data: any) => {
    setProjectId(data.project.id)
    setVideoInfo(data.videoInfo)
    setVideoPath(data.project.path)
    setResult(null)
  }

  const handleProcessingComplete = (data: any) => {
    setResult(data)
    setProcessing(false)
  }

  return (
    <main className="min-h-screen p-8">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Film className="w-10 h-10 text-blue-500" />
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-transparent">
            Video Copilot
          </h1>
        </div>
        <p className="text-slate-400 text-lg">
          Editor de video automático con IA • Powered by GPT-4
        </p>
        <div className="mt-2 flex gap-3">
          <div className="px-4 py-2 bg-green-500/10 border border-green-500/30 rounded-lg inline-block">
            <p className="text-sm text-green-300">
              🖥️ <strong>App de Escritorio:</strong> Procesa videos directamente desde tu disco sin subirlos
            </p>
          </div>
          <Link
            href="/editor"
            className="px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-lg inline-flex items-center gap-2 transition-all"
          >
            <Edit3 className="w-5 h-5" />
            Abrir Editor Filmora
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Panel */}
        <div className="space-y-6">
          <LocalFileSelector 
            onFileSelect={handleFileSelect}
            disabled={processing}
          />
          
          {projectId && (
            <ProcessingPanel
              projectId={projectId}
              videoInfo={videoInfo}
              videoPath={videoPath}
              onProcessingStart={() => setProcessing(true)}
              onProcessingComplete={handleProcessingComplete}
              disabled={processing}
            />
          )}
        </div>

        {/* Right Panel */}
        <div>
          <PreviewPanel
            result={result}
            processing={processing}
          />
        </div>
      </div>

      {/* Features Footer */}
      <div className="max-w-7xl mx-auto mt-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-6 bg-slate-800/30 rounded-lg border border-slate-700">
          <div className="text-center">
            <div className="text-3xl mb-2">✂️</div>
            <h3 className="font-semibold mb-1">Cortes Inteligentes</h3>
            <p className="text-sm text-slate-400">Detección de silencios</p>
          </div>
          <div className="text-center">
            <div className="text-3xl mb-2">🎨</div>
            <h3 className="font-semibold mb-1">Efectos Visuales</h3>
            <p className="text-sm text-slate-400">Con FFmpeg</p>
          </div>
          <div className="text-center">
            <div className="text-3xl mb-2">⚡</div>
            <h3 className="font-semibold mb-1">Procesamiento Rápido</h3>
            <p className="text-sm text-slate-400">Node.js Backend</p>
          </div>
        </div>
      </div>

      {/* Copilot Chat */}
      <CopilotChat />
    </main>
  )
}

