'use client'

import { useState, useRef } from 'react'
import axios from 'axios'
import { Upload, Film, CheckCircle, AlertCircle } from 'lucide-react'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

interface UploadSectionProps {
  onUploadSuccess: (data: any) => void
  disabled: boolean
}

export default function UploadSection({ onUploadSuccess, disabled }: UploadSectionProps) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }

  const handleFile = async (file: File) => {
    setError(null)
    setUploading(true)

    try {
      const formData = new FormData()
      formData.append('video', file)

      const response = await axios.post(`${API_URL}/api/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / (progressEvent.total || 1)
          )
          console.log(`Upload: ${percentCompleted}%`)
        },
      })

      console.log('✅ Upload success:', response.data)
      onUploadSuccess(response.data)
    } catch (err: any) {
      console.error('❌ Upload error:', err)
      setError(err.response?.data?.message || 'Error subiendo video')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
      <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
        <Upload className="w-5 h-5 text-blue-500" />
        Subir Video
      </h2>

      <div
        className={`
          border-2 border-dashed rounded-lg p-8 text-center transition-all
          ${dragActive ? 'border-blue-500 bg-blue-500/10' : 'border-slate-600 hover:border-slate-500'}
          ${disabled || uploading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !disabled && !uploading && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*"
          onChange={handleChange}
          disabled={disabled || uploading}
          className="hidden"
        />

        {uploading ? (
          <div className="space-y-3">
            <div className="w-12 h-12 mx-auto border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-slate-300">Subiendo video...</p>
          </div>
        ) : (
          <div className="space-y-3">
            <Film className="w-16 h-16 mx-auto text-slate-400" />
            <div>
              <p className="text-slate-300 font-medium">
                Arrastra tu video aquí o haz clic para seleccionar
              </p>
              <p className="text-sm text-slate-400 mt-1">
                Formatos soportados: MP4, AVI, MOV, MKV, WebM
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Tamaño máximo: 500 MB
              </p>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-4 p-3 bg-red-500/10 border border-red-500 rounded-lg flex items-start gap-2">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}
    </div>
  )
}

