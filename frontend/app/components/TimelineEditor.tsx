'use client'

import { useRef, useEffect } from 'react'

interface Subtitle {
  id: number
  start: number
  end: number
  text: string
  style: any
}

interface TimelineProps {
  duration: number
  currentTime: number
  subtitles: Subtitle[]
  onSeek: (time: number) => void
  onSubtitleClick: (id: number) => void
  selectedSubtitleId?: number | null
}

export default function Timeline({ 
  duration, 
  currentTime, 
  subtitles, 
  onSeek, 
  onSubtitleClick,
  selectedSubtitleId 
}: TimelineProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    drawTimeline()
  }, [duration, currentTime, subtitles, selectedSubtitleId])

  const drawTimeline = () => {
    const canvas = canvasRef.current
    if (!canvas || !duration) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height

    // Clear canvas
    ctx.clearRect(0, 0, width, height)

    // Background
    ctx.fillStyle = '#1e293b'
    ctx.fillRect(0, 0, width, height)

    // Draw time markers
    const pixelsPerSecond = width / duration
    ctx.fillStyle = '#64748b'
    ctx.font = '10px Arial'

    for (let i = 0; i <= duration; i += 5) {
      const x = i * pixelsPerSecond
      ctx.fillRect(x, 0, 1, 10)
      
      const mins = Math.floor(i / 60)
      const secs = Math.floor(i % 60)
      ctx.fillText(`${mins}:${secs.toString().padStart(2, '0')}`, x + 2, 20)
    }

    // Draw subtitles
    subtitles.forEach(subtitle => {
      const startX = subtitle.start * pixelsPerSecond
      const endX = subtitle.end * pixelsPerSecond
      const subtitleWidth = endX - startX
      const isSelected = subtitle.id === selectedSubtitleId

      // Subtitle bar
      ctx.fillStyle = isSelected ? '#10b981' : '#8b5cf6'
      ctx.fillRect(startX, 30, subtitleWidth, 40)

      // Border
      ctx.strokeStyle = isSelected ? '#34d399' : '#a78bfa'
      ctx.lineWidth = isSelected ? 3 : 2
      ctx.strokeRect(startX, 30, subtitleWidth, 40)

      // Text
      ctx.fillStyle = '#ffffff'
      ctx.font = isSelected ? 'bold 12px Arial' : '12px Arial'
      const truncatedText = subtitle.text.substring(0, 20) + (subtitle.text.length > 20 ? '...' : '')
      ctx.fillText(truncatedText, startX + 5, 50)
    })

    // Draw playhead
    const playheadX = currentTime * pixelsPerSecond
    ctx.strokeStyle = '#ef4444'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(playheadX, 0)
    ctx.lineTo(playheadX, height)
    ctx.stroke()

    // Playhead triangle
    ctx.fillStyle = '#ef4444'
    ctx.beginPath()
    ctx.moveTo(playheadX - 6, 0)
    ctx.lineTo(playheadX + 6, 0)
    ctx.lineTo(playheadX, 10)
    ctx.closePath()
    ctx.fill()
  }

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas || !duration) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const time = (x / canvas.width) * duration

    // Check if clicked on a subtitle
    const pixelsPerSecond = canvas.width / duration
    const clickedSubtitle = subtitles.find(sub => {
      const startX = sub.start * pixelsPerSecond
      const endX = sub.end * pixelsPerSecond
      return x >= startX && x <= endX && e.clientY - rect.top >= 30 && e.clientY - rect.top <= 70
    })

    if (clickedSubtitle) {
      onSubtitleClick(clickedSubtitle.id)
    } else {
      onSeek(time)
    }
  }

  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current && containerRef.current) {
        canvasRef.current.width = containerRef.current.clientWidth
        drawTimeline()
      }
    }

    window.addEventListener('resize', handleResize)
    handleResize()

    return () => window.removeEventListener('resize', handleResize)
  }, [duration, subtitles, currentTime, selectedSubtitleId])

  return (
    <div ref={containerRef} className="h-full p-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-white">Línea de Tiempo</h3>
        <div className="text-xs text-slate-400">
          {subtitles.length} subtítulos
        </div>
      </div>
      <canvas
        ref={canvasRef}
        height={80}
        onClick={handleClick}
        className="w-full border border-slate-700 rounded cursor-pointer"
      />
      <div className="mt-2 text-xs text-slate-400">
        💡 Click en la línea de tiempo para navegar | Click en un subtítulo para editarlo | Click de nuevo para deseleccionar
      </div>
    </div>
  )
}

