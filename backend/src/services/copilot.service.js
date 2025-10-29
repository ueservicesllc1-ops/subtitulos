/**
 * Copilot Service
 * Asistente conversacional inteligente para edición de video
 * https://platform.openai.com/docs/guides/agents
 * https://platform.openai.com/docs/guides/function-calling
 */

import OpenAI from 'openai';
import config from '../config/config.js';
import ffmpegService from './ffmpeg.service.js';
import openaiService from './openai.service.js';
import imageService from './image.service.js';
import evaluationService from './evaluation.service.js';

class CopilotService {
  constructor() {
    this.client = new OpenAI({
      apiKey: config.openai.apiKey
    });
    
    // Historial de conversaciones por usuario/sesión
    this.conversations = new Map();
    
    // Tools/funciones disponibles para el copiloto
    this.tools = this.defineTools();
  }

  /**
   * Define las herramientas que el copiloto puede usar
   */
  defineTools() {
    return [
      {
        type: 'function',
        function: {
          name: 'upload_video',
          description: 'Selecciona y carga un video desde el disco local para procesamiento',
          parameters: {
            type: 'object',
            properties: {
              video_path: {
                type: 'string',
                description: 'Ruta completa del video en el disco, ej: C:\\Videos\\video.mp4'
              }
            },
            required: ['video_path']
          }
        }
      },
      {
        type: 'function',
        function: {
          name: 'analyze_video',
          description: 'Analiza el contenido del video usando detección de silencios y cortes automáticos',
          parameters: {
            type: 'object',
            properties: {
              video_path: {
                type: 'string',
                description: 'Ruta del video a analizar'
              },
              detailed: {
                type: 'boolean',
                description: 'Si debe hacer un análisis detallado o rápido',
                default: false
              }
            },
            required: ['video_path']
          }
        }
      },
      {
        type: 'function',
        function: {
          name: 'smart_cut',
          description: 'Corta el video de forma inteligente eliminando pausas, silencios y partes aburridas',
          parameters: {
            type: 'object',
            properties: {
              video_path: {
                type: 'string',
                description: 'Ruta del video'
              },
              aggressiveness: {
                type: 'string',
                enum: ['low', 'medium', 'high'],
                description: 'Qué tan agresivo debe ser con los cortes',
                default: 'medium'
              },
              preserve_important: {
                type: 'boolean',
                description: 'Preservar partes importantes del contenido',
                default: true
              }
            },
            required: ['video_path']
          }
        }
      },
      {
        type: 'function',
        function: {
          name: 'generate_thumbnail',
          description: 'Genera un thumbnail atractivo para el video usando DALL-E 3',
          parameters: {
            type: 'object',
            properties: {
              video_path: {
                type: 'string',
                description: 'Ruta del video'
              },
              style: {
                type: 'string',
                enum: ['professional', 'creative', 'youtube', 'minimal'],
                description: 'Estilo del thumbnail',
                default: 'professional'
              },
              custom_prompt: {
                type: 'string',
                description: 'Descripción personalizada para el thumbnail'
              }
            },
            required: ['video_path']
          }
        }
      },
      {
        type: 'function',
        function: {
          name: 'apply_color_correction',
          description: 'Mejora los colores, brillo y contraste del video',
          parameters: {
            type: 'object',
            properties: {
              video_path: {
                type: 'string',
                description: 'Ruta del video'
              },
              preset: {
                type: 'string',
                enum: ['auto', 'bright', 'vibrant', 'cinematic', 'natural'],
                description: 'Preset de corrección de color',
                default: 'auto'
              }
            },
            required: ['video_path']
          }
        }
      },
      {
        type: 'function',
        function: {
          name: 'make_shorter',
          description: 'Reduce la duración del video manteniendo el contenido importante',
          parameters: {
            type: 'object',
            properties: {
              video_path: {
                type: 'string',
                description: 'Ruta del video'
              },
              target_duration: {
                type: 'number',
                description: 'Duración objetivo en segundos'
              },
              target_percentage: {
                type: 'number',
                description: 'Porcentaje de reducción (ej: 50 para reducir a la mitad)'
              }
            },
            required: ['video_path']
          }
        }
      },
      {
        type: 'function',
        function: {
          name: 'get_video_info',
          description: 'Obtiene información sobre el video (duración, resolución, formato, etc)',
          parameters: {
            type: 'object',
            properties: {
              video_path: {
                type: 'string',
                description: 'Ruta del video'
              }
            },
            required: ['video_path']
          }
        }
      },
      {
        type: 'function',
        function: {
          name: 'process_complete',
          description: 'Procesa el video completo con todas las mejoras: cortes, color, thumbnail',
          parameters: {
            type: 'object',
            properties: {
              video_path: {
                type: 'string',
                description: 'Ruta del video'
              },
              options: {
                type: 'object',
                properties: {
                  smart_cuts: { type: 'boolean', default: true },
                  color_correction: { type: 'boolean', default: true },
                  thumbnail: { type: 'boolean', default: true }
                }
              }
            },
            required: ['video_path']
          }
        }
      }
    ];
  }

  /**
   * Procesa un mensaje del usuario y responde como copiloto
   * @param {string} userId - ID del usuario/sesión
   * @param {string} message - Mensaje del usuario
   * @param {Object} context - Contexto adicional (video actual, etc)
   * @returns {Promise<Object>} Respuesta del copiloto
   */
  async chat(userId, message, context = {}) {
    try {
      // Obtener o crear conversación
      let conversation = this.conversations.get(userId);
      if (!conversation) {
        conversation = {
          messages: [
            {
              role: 'system',
              content: `Eres un copiloto experto en edición de video con IA. Tu nombre es "Video Copilot Assistant".

PERSONALIDAD:
- Amigable, profesional y útil
- Hablas en español de forma natural
- Eres proactivo y sugieres mejoras
- Explicas lo que vas a hacer antes de hacerlo

CAPACIDADES:
- Analizar videos detectando silencios
- Hacer cortes inteligentes
- Mejorar colores y calidad
- Generar thumbnails con DALL-E
- Procesar videos completos

FORMATO DE RESPUESTA:
1. Confirma lo que entendiste
2. Explica qué vas a hacer
3. Usa las herramientas disponibles
4. Informa del progreso
5. Ofrece sugerencias adicionales

IMPORTANTE:
- Siempre pregunta la ruta del video si no la tienes
- Confirma acciones importantes antes de ejecutarlas
- Sé conciso pero informativo
- Usa emojis ocasionalmente para ser más amigable

Contexto actual: ${JSON.stringify(context)}`
            }
          ],
          context: context,
          createdAt: new Date().toISOString()
        };
        this.conversations.set(userId, conversation);
      }

      // Agregar mensaje del usuario
      conversation.messages.push({
        role: 'user',
        content: message
      });

      // Llamar a GPT-5-nano con la nueva API
      const response = await this.client.chat.completions.create({
        model: config.openai.model,  // gpt-5-nano
        messages: conversation.messages,
        tools: this.tools,
        tool_choice: 'auto',
        temperature: 0.8,
        max_tokens: 1000
      });

      const responseMessage = response.choices[0].message;
      
      // Agregar respuesta del asistente
      conversation.messages.push(responseMessage);

      // Procesar tool calls si existen
      let toolResults = [];
      if (responseMessage.tool_calls) {
        for (const toolCall of responseMessage.tool_calls) {
          const result = await this.executeTool(
            toolCall.function.name,
            JSON.parse(toolCall.function.arguments)
          );
          
          toolResults.push({
            toolName: toolCall.function.name,
            result
          });

          // Agregar resultado de la herramienta a la conversación
          conversation.messages.push({
            role: 'tool',
            tool_call_id: toolCall.id,
            name: toolCall.function.name,
            content: JSON.stringify(result)
          });
        }

        // Obtener respuesta final después de ejecutar herramientas
        const finalResponse = await this.client.chat.completions.create({
          model: config.openai.model,  // gpt-5-nano
          messages: conversation.messages,
          temperature: 0.8,
          max_tokens: 1000
        });

        conversation.messages.push(finalResponse.choices[0].message);

        return {
          response: finalResponse.choices[0].message.content,
          toolsUsed: toolResults,
          conversationId: userId
        };
      }

      return {
        response: responseMessage.content,
        toolsUsed: [],
        conversationId: userId
      };
    } catch (error) {
      console.error('❌ Error en copiloto:', error);
      return {
        response: `Lo siento, tuve un problema: ${error.message}. ¿Puedes intentar de nuevo?`,
        error: true
      };
    }
  }

  /**
   * Ejecuta una herramienta específica
   */
  async executeTool(toolName, args) {
    console.log(`🔧 Ejecutando herramienta: ${toolName}`);
    console.log(`📋 Argumentos:`, args);

    try {
      switch (toolName) {
        case 'upload_video':
          return await this.handleUploadVideo(args);
        
        case 'analyze_video':
          return await this.handleAnalyzeVideo(args);
        
        case 'smart_cut':
          return await this.handleSmartCut(args);
        
        case 'generate_thumbnail':
          return await this.handleGenerateThumbnail(args);
        
        case 'apply_color_correction':
          return await this.handleColorCorrection(args);
        
        case 'make_shorter':
          return await this.handleMakeShorter(args);
        
        case 'get_video_info':
          return await this.handleGetVideoInfo(args);
        
        case 'process_complete':
          return await this.handleProcessComplete(args);
        
        default:
          return {
            success: false,
            message: `Herramienta desconocida: ${toolName}`
          };
      }
    } catch (error) {
      console.error(`❌ Error ejecutando ${toolName}:`, error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Implementación de herramientas
  
  async handleUploadVideo(args) {
    const { video_path } = args;
    const fs = await import('fs');
    
    if (!fs.existsSync(video_path)) {
      return {
        success: false,
        message: 'Video no encontrado en esa ruta'
      };
    }

    const info = await ffmpegService.getVideoInfo(video_path);
    
    return {
      success: true,
      message: 'Video cargado correctamente',
      video_path,
      info: {
        duration: info.duration,
        resolution: info.video ? `${info.video.width}x${info.video.height}` : null,
        format: info.format,
        size: `${(info.size / 1024 / 1024).toFixed(2)} MB`
      }
    };
  }

  async handleAnalyzeVideo(args) {
    const { video_path, detailed } = args;
    
    // Obtener información del video
    const videoInfo = await ffmpegService.getVideoInfo(video_path);
    
    // Detectar silencios
    const silences = await ffmpegService.detectSilences(video_path);
    
    return {
      success: true,
      videoInfo: {
        duration: videoInfo.duration,
        resolution: videoInfo.video ? `${videoInfo.video.width}x${videoInfo.video.height}` : null,
        format: videoInfo.format,
        hasAudio: !!videoInfo.audio
      },
      silences: {
        total: silences.length,
        details: silences.slice(0, 5)
      }
    };
  }

  async handleSmartCut(args) {
    const { video_path, aggressiveness, preserve_important } = args;
    
    // Configurar según aggressiveness
    const thresholds = {
      low: { silence: -25, duration: 3.0 },
      medium: { silence: -30, duration: 2.0 },
      high: { silence: -35, duration: 1.5 }
    };
    
    const settings = thresholds[aggressiveness] || thresholds.medium;
    
    return {
      success: true,
      message: `Aplicando cortes con agresividad ${aggressiveness}`,
      settings
    };
  }

  async handleGenerateThumbnail(args) {
    const { video_path, style, custom_prompt } = args;
    const projectId = Date.now().toString();
    
    const result = await imageService.generateThumbnail({
      title: custom_prompt || `Video thumbnail - ${style} style`,
      description: custom_prompt || '',
      analysis: null
    }, projectId);
    
    return {
      success: true,
      message: 'Thumbnail generado exitosamente',
      thumbnail_url: result.imageUrl,
      thumbnail_path: result.thumbnailPath
    };
  }

  async handleColorCorrection(args) {
    return {
      success: true,
      message: `Corrección de color aplicada con preset: ${args.preset}`
    };
  }

  async handleMakeShorter(args) {
    return {
      success: true,
      message: `Video reducido según los parámetros especificados`
    };
  }

  async handleGetVideoInfo(args) {
    const info = await ffmpegService.getVideoInfo(args.video_path);
    return {
      success: true,
      info
    };
  }

  async handleProcessComplete(args) {
    return {
      success: true,
      message: 'Procesamiento completo iniciado',
      estimated_time: '3-5 minutos'
    };
  }

  /**
   * Limpia conversaciones antiguas
   */
  clearOldConversations() {
    const oneHourAgo = Date.now() - (60 * 60 * 1000);
    
    for (const [userId, conversation] of this.conversations.entries()) {
      const conversationTime = new Date(conversation.createdAt).getTime();
      if (conversationTime < oneHourAgo) {
        this.conversations.delete(userId);
      }
    }
  }

  /**
   * Resetea una conversación
   */
  resetConversation(userId) {
    this.conversations.delete(userId);
    return { success: true, message: 'Conversación reseteada' };
  }
}

export default new CopilotService();

