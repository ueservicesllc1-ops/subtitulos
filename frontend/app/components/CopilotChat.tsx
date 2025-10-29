'use client'

import { useState, useRef, useEffect } from 'react'
import axios from 'axios'
import { MessageCircle, Send, RotateCcw, Sparkles, Loader2 } from 'lucide-react'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

interface Message {
  role: 'user' | 'assistant'
  content: string
  toolsUsed?: any[]
  timestamp: Date
}

export default function CopilotChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: '👋 ¡Hola! Soy tu copiloto de edición de video con IA. Puedo ayudarte a:\n\n• Analizar videos\n• Añadir subtítulos automáticos\n• Hacer cortes inteligentes\n• Mejorar colores\n• Generar thumbnails\n• Y mucho más!\n\n¿En qué te puedo ayudar hoy?',
      timestamp: new Date()
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSend = async () => {
    if (!input.trim() || loading) return

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const response = await axios.post(`${API_URL}/api/copilot/chat`, {
        message: input,
        userId: 'user-' + Date.now(),
        context: {
          currentVideo: null
        }
      })

      const assistantMessage: Message = {
        role: 'assistant',
        content: response.data.response,
        toolsUsed: response.data.toolsUsed,
        timestamp: new Date()
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch (error: any) {
      console.error('Error:', error)
      
      const errorMessage: Message = {
        role: 'assistant',
        content: `❌ Lo siento, hubo un error: ${error.response?.data?.message || error.message}. ¿Puedes intentar de nuevo?`,
        timestamp: new Date()
      }
      
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  const handleReset = async () => {
    try {
      await axios.post(`${API_URL}/api/copilot/reset`, {
        userId: 'user-' + Date.now()
      })
      
      setMessages([
        {
          role: 'assistant',
          content: '🔄 Conversación reseteada. ¿En qué puedo ayudarte?',
          timestamp: new Date()
        }
      ])
    } catch (error) {
      console.error('Error resetting:', error)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Chat Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-full p-4 shadow-lg flex items-center gap-2 transition-all hover:scale-105"
        >
          <Sparkles className="w-6 h-6" />
          <span className="font-semibold">Copiloto IA</span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="bg-slate-900 rounded-xl shadow-2xl border border-slate-700 w-96 h-[600px] flex flex-col">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-4 rounded-t-xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-white" />
              <h3 className="font-semibold text-white">Video Copilot AI</h3>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleReset}
                className="text-white/80 hover:text-white transition-colors"
                title="Resetear conversación"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white/80 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg p-3 ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-800 text-slate-200'
                  }`}
                >
                  <div className="text-sm whitespace-pre-wrap">{msg.content}</div>
                  
                  {/* Tools Used */}
                  {msg.toolsUsed && msg.toolsUsed.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-slate-700">
                      <div className="text-xs text-slate-400 mb-1">🔧 Herramientas usadas:</div>
                      {msg.toolsUsed.map((tool, i) => (
                        <div key={i} className="text-xs text-slate-300 bg-slate-900/50 rounded px-2 py-1 mb-1">
                          • {tool.toolName}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="text-xs opacity-60 mt-1">
                    {msg.timestamp.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-slate-800 text-slate-200 rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm">Copiloto pensando...</span>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-slate-700">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Escribe tu mensaje..."
                disabled={loading}
                className="flex-1 bg-slate-800 border border-slate-600 rounded-lg px-4 py-2 text-sm text-slate-200 placeholder-slate-400 focus:outline-none focus:border-blue-500 disabled:opacity-50"
              />
              <button
                onClick={handleSend}
                disabled={loading || !input.trim()}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-lg px-4 py-2 transition-colors"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
            
            <div className="mt-2 text-xs text-slate-400 text-center">
              Presiona Enter para enviar • Shift+Enter para nueva línea
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

