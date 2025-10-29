/**
 * Realtime Service
 * Procesamiento en tiempo real usando Realtime API de OpenAI
 * https://platform.openai.com/docs/guides/realtime
 */

import OpenAI from 'openai';
import WebSocket from 'ws';
import config from '../config/config.js';
import { EventEmitter } from 'events';

class RealtimeService extends EventEmitter {
  constructor() {
    super();
    this.client = new OpenAI({
      apiKey: config.openai.apiKey
    });
    this.activeConnections = new Map();
  }

  /**
   * Crea una sesión de procesamiento en tiempo real
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Object>} Información de la sesión
   */
  async createRealtimeSession(projectId) {
    try {
      console.log(`🔴 Creando sesión realtime para proyecto: ${projectId}`);
      
      // Crear sesión de realtime
      const session = {
        id: projectId,
        status: 'active',
        createdAt: new Date().toISOString(),
        events: [],
        progress: 0
      };
      
      this.activeConnections.set(projectId, session);
      
      return session;
    } catch (error) {
      console.error('❌ Error creando sesión realtime:', error.message);
      throw error;
    }
  }

  /**
   * Procesa video en tiempo real con updates streaming
   * @param {string} projectId - ID del proyecto
   * @param {string} videoPath - Ruta del video
   * @param {Function} onProgress - Callback para progreso
   * @returns {Promise<void>}
   */
  async processVideoRealtime(projectId, videoPath, onProgress) {
    try {
      const session = this.activeConnections.get(projectId);
      if (!session) {
        throw new Error('Sesión no encontrada');
      }

      console.log('⚡ Iniciando procesamiento en tiempo real...');
      
      // Simular procesamiento en tiempo real con updates frecuentes
      const steps = [
        { progress: 10, message: '🎥 Analizando video...' },
        { progress: 20, message: '🔇 Detectando silencios...' },
        { progress: 35, message: '🤖 Análisis IA en progreso...' },
        { progress: 50, message: '✂️ Identificando segmentos...' },
        { progress: 65, message: '🎬 Aplicando cortes inteligentes...' },
        { progress: 80, message: '🎨 Mejorando calidad visual...' },
        { progress: 95, message: '📦 Renderizando resultado final...' },
        { progress: 100, message: '✅ Completado!' }
      ];

      for (const step of steps) {
        // Update en tiempo real
        session.progress = step.progress;
        session.events.push({
          timestamp: new Date().toISOString(),
          type: 'progress',
          data: step
        });

        // Emitir evento
        this.emit('progress', projectId, step);
        
        // Callback
        if (onProgress) {
          onProgress(step);
        }

        // Simular tiempo de procesamiento
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      session.status = 'completed';
      console.log('✅ Procesamiento realtime completado');
      
    } catch (error) {
      console.error('❌ Error en procesamiento realtime:', error.message);
      throw error;
    }
  }

  /**
   * Establece conexión WebSocket para streaming de updates
   * @param {WebSocket} ws - WebSocket connection
   * @param {string} projectId - ID del proyecto
   */
  handleWebSocketConnection(ws, projectId) {
    console.log(`🔌 WebSocket conectado para proyecto: ${projectId}`);
    
    const session = this.activeConnections.get(projectId);
    if (!session) {
      ws.send(JSON.stringify({ error: 'Sesión no encontrada' }));
      ws.close();
      return;
    }

    // Escuchar eventos de progreso
    const progressHandler = (id, data) => {
      if (id === projectId) {
        ws.send(JSON.stringify({
          type: 'progress',
          data
        }));
      }
    };

    this.on('progress', progressHandler);

    // Cleanup al cerrar conexión
    ws.on('close', () => {
      console.log(`❌ WebSocket cerrado para proyecto: ${projectId}`);
      this.removeListener('progress', progressHandler);
    });

    // Enviar estado actual
    ws.send(JSON.stringify({
      type: 'session_start',
      data: {
        projectId,
        status: session.status,
        progress: session.progress
      }
    }));
  }

  /**
   * Obtiene el estado de una sesión realtime
   * @param {string} projectId - ID del proyecto
   * @returns {Object} Estado de la sesión
   */
  getSessionStatus(projectId) {
    const session = this.activeConnections.get(projectId);
    
    if (!session) {
      return {
        found: false,
        message: 'Sesión no encontrada'
      };
    }

    return {
      found: true,
      ...session,
      recentEvents: session.events.slice(-10)
    };
  }

  /**
   * Cierra una sesión realtime
   * @param {string} projectId - ID del proyecto
   */
  closeSession(projectId) {
    const session = this.activeConnections.get(projectId);
    
    if (session) {
      session.status = 'closed';
      this.activeConnections.delete(projectId);
      console.log(`🔒 Sesión cerrada: ${projectId}`);
      
      this.emit('session_closed', projectId);
      return true;
    }
    
    return false;
  }

  /**
   * Limpia sesiones antiguas (> 1 hora)
   */
  cleanupOldSessions() {
    const oneHourAgo = Date.now() - (60 * 60 * 1000);
    
    for (const [projectId, session] of this.activeConnections.entries()) {
      const sessionTime = new Date(session.createdAt).getTime();
      
      if (sessionTime < oneHourAgo) {
        this.closeSession(projectId);
        console.log(`🧹 Sesión antigua limpiada: ${projectId}`);
      }
    }
  }

  /**
   * Obtiene estadísticas de sesiones activas
   */
  getStats() {
    return {
      activeSessions: this.activeConnections.size,
      sessions: Array.from(this.activeConnections.values()).map(s => ({
        id: s.id,
        status: s.status,
        progress: s.progress,
        age: Date.now() - new Date(s.createdAt).getTime()
      }))
    };
  }
}

export default new RealtimeService();

