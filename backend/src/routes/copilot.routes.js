/**
 * Copilot Routes
 * API para el asistente conversacional de video
 */

import express from 'express';
import copilotService from '../services/copilot.service.js';

const router = express.Router();

/**
 * POST /api/copilot/chat
 * Envía un mensaje al copiloto y recibe respuesta
 */
router.post('/chat', async (req, res) => {
  try {
    const { message, userId, context } = req.body;

    if (!message) {
      return res.status(400).json({
        error: true,
        message: 'El mensaje es requerido'
      });
    }

    const userSessionId = userId || req.ip || 'default';

    const response = await copilotService.chat(userSessionId, message, context || {});

    res.json({
      success: true,
      ...response
    });
  } catch (error) {
    console.error('❌ Error en chat del copiloto:', error);
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
});

/**
 * POST /api/copilot/reset
 * Resetea la conversación del copiloto
 */
router.post('/reset', (req, res) => {
  try {
    const { userId } = req.body;
    const userSessionId = userId || req.ip || 'default';

    const result = copilotService.resetConversation(userSessionId);

    res.json({
      success: true,
      ...result
    });
  } catch (error) {
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
});

/**
 * GET /api/copilot/help
 * Obtiene ayuda sobre cómo usar el copiloto
 */
router.get('/help', (req, res) => {
  res.json({
    name: 'Video Copilot Assistant',
    description: 'Asistente de IA para edición de video conversacional',
    examples: [
      {
        user: 'Analiza este video: C:\\Videos\\mi-video.mp4',
        response: 'Analizará el video y te dirá qué contiene'
      },
      {
        user: 'Hazlo más corto y añade subtítulos',
        response: 'Aplicará cortes inteligentes y generará subtítulos automáticos'
      },
      {
        user: 'Genera un thumbnail atractivo',
        response: 'Creará un thumbnail profesional con DALL-E 3'
      },
      {
        user: 'Mejora los colores del video',
        response: 'Aplicará corrección de color automática'
      },
      {
        user: 'Procesa todo el video con todas las mejoras',
        response: 'Aplicará subtítulos, cortes, corrección de color y generará thumbnail'
      }
    ],
    capabilities: [
      'Análisis de video con IA',
      'Generación de subtítulos automáticos',
      'Cortes inteligentes',
      'Corrección de color',
      'Generación de thumbnails con DALL-E',
      'Procesamiento completo',
      'Comprensión de lenguaje natural'
    ],
    tips: [
      'Puedes hablarle de forma natural',
      'Especifica la ruta del video cuando lo menciones',
      'Puedes darle múltiples instrucciones a la vez',
      'Pregunta si tienes dudas sobre qué puede hacer'
    ]
  });
});

export default router;

