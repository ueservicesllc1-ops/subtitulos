/**
 * Advanced Routes
 * Rutas para características avanzadas: DALL-E, Sora, Realtime, Evaluaciones
 */

import express from 'express';
import imageService from '../services/image.service.js';
import soraService from '../services/sora.service.js';
import realtimeService from '../services/realtime.service.js';
import evaluationService from '../services/evaluation.service.js';

const router = express.Router();

// ==================== DALL-E ROUTES ====================

/**
 * POST /api/advanced/generate-thumbnail
 * Genera un thumbnail usando DALL-E 3
 */
router.post('/generate-thumbnail', async (req, res) => {
  try {
    const { title, description, analysis, projectId } = req.body;

    if (!projectId) {
      return res.status(400).json({
        error: true,
        message: 'projectId es requerido'
      });
    }

    const result = await imageService.generateThumbnail(
      { title, description, analysis },
      projectId
    );

    res.json({
      success: true,
      message: 'Thumbnail generado exitosamente',
      ...result
    });
  } catch (error) {
    console.error('❌ Error generando thumbnail:', error);
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
});

/**
 * POST /api/advanced/extract-frame
 * Extrae un frame del video como thumbnail alternativo
 */
router.post('/extract-frame', async (req, res) => {
  try {
    const { videoPath, timestamp = 5 } = req.body;

    if (!videoPath) {
      return res.status(400).json({
        error: true,
        message: 'videoPath es requerido'
      });
    }

    const framePath = await imageService.extractVideoFrame(videoPath, timestamp);

    res.json({
      success: true,
      framePath,
      timestamp
    });
  } catch (error) {
    console.error('❌ Error extrayendo frame:', error);
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
});

// ==================== SORA ROUTES ====================

/**
 * GET /api/advanced/sora/status
 * Verifica disponibilidad de Sora
 */
router.get('/sora/status', async (req, res) => {
  try {
    const available = await soraService.checkAvailability();
    const useCases = soraService.getSuggestedUseCases();

    res.json({
      available,
      status: available ? 'available' : 'not_available',
      message: available 
        ? 'Sora está disponible en tu cuenta'
        : 'Sora aún no está disponible públicamente',
      ...useCases
    });
  } catch (error) {
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
});

/**
 * POST /api/advanced/sora/generate
 * Genera un video con Sora (cuando esté disponible)
 */
router.post('/sora/generate', async (req, res) => {
  try {
    const { prompt, options } = req.body;

    if (!prompt) {
      return res.status(400).json({
        error: true,
        message: 'prompt es requerido'
      });
    }

    const result = await soraService.generateVideoFromText(prompt, options);

    if (!result.success) {
      return res.status(503).json(result);
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
});

// ==================== REALTIME ROUTES ====================

/**
 * POST /api/advanced/realtime/session
 * Crea una sesión de procesamiento en tiempo real
 */
router.post('/realtime/session', async (req, res) => {
  try {
    const { projectId } = req.body;

    if (!projectId) {
      return res.status(400).json({
        error: true,
        message: 'projectId es requerido'
      });
    }

    const session = await realtimeService.createRealtimeSession(projectId);

    res.json({
      success: true,
      session,
      websocketUrl: `/api/advanced/realtime/ws/${projectId}`
    });
  } catch (error) {
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
});

/**
 * GET /api/advanced/realtime/session/:projectId
 * Obtiene el estado de una sesión realtime
 */
router.get('/realtime/session/:projectId', (req, res) => {
  try {
    const { projectId } = req.params;
    const status = realtimeService.getSessionStatus(projectId);

    if (!status.found) {
      return res.status(404).json(status);
    }

    res.json(status);
  } catch (error) {
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
});

/**
 * DELETE /api/advanced/realtime/session/:projectId
 * Cierra una sesión realtime
 */
router.delete('/realtime/session/:projectId', (req, res) => {
  try {
    const { projectId } = req.params;
    const closed = realtimeService.closeSession(projectId);

    if (!closed) {
      return res.status(404).json({
        error: true,
        message: 'Sesión no encontrada'
      });
    }

    res.json({
      success: true,
      message: 'Sesión cerrada exitosamente'
    });
  } catch (error) {
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
});

/**
 * GET /api/advanced/realtime/stats
 * Obtiene estadísticas de sesiones activas
 */
router.get('/realtime/stats', (req, res) => {
  try {
    const stats = realtimeService.getStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
});

// ==================== EVALUATION ROUTES ====================

/**
 * POST /api/advanced/evaluate
 * Evalúa la calidad de un video procesado
 */
router.post('/evaluate', async (req, res) => {
  try {
    const { editingScript, originalVideo, editedVideo } = req.body;

    if (!editingScript || !originalVideo || !editedVideo) {
      return res.status(400).json({
        error: true,
        message: 'editingScript, originalVideo y editedVideo son requeridos'
      });
    }

    const evaluation = await evaluationService.evaluateCuts(
      editingScript,
      originalVideo,
      editedVideo
    );

    res.json({
      success: true,
      evaluation
    });
  } catch (error) {
    console.error('❌ Error en evaluación:', error);
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
});

/**
 * GET /api/advanced/evaluation/stats
 * Obtiene estadísticas de todas las evaluaciones
 */
router.get('/evaluation/stats', (req, res) => {
  try {
    const stats = evaluationService.getEvaluationStats();
    res.json({
      success: true,
      stats
    });
  } catch (error) {
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
});

/**
 * GET /api/advanced/evaluation/optimized-settings
 * Obtiene configuración optimizada basada en evaluaciones
 */
router.get('/evaluation/optimized-settings', (req, res) => {
  try {
    const optimized = evaluationService.getOptimizedSettings();
    res.json({
      success: true,
      ...optimized
    });
  } catch (error) {
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
});

// ==================== FEATURE DISCOVERY ====================

/**
 * GET /api/advanced/features
 * Lista todas las características avanzadas disponibles
 */
router.get('/features', async (req, res) => {
  try {
    const soraAvailable = await soraService.checkAvailability();
    
    res.json({
      features: {
        dalle: {
          name: 'DALL-E 3 Thumbnails',
          status: 'available',
          description: 'Genera thumbnails profesionales usando IA',
          endpoints: [
            'POST /api/advanced/generate-thumbnail',
            'POST /api/advanced/extract-frame'
          ]
        },
        sora: {
          name: 'Sora Video Generation',
          status: soraAvailable ? 'available' : 'coming_soon',
          description: 'Genera videos con IA',
          endpoints: [
            'GET /api/advanced/sora/status',
            'POST /api/advanced/sora/generate'
          ],
          estimatedLaunch: '2024-Q4 / 2025-Q1'
        },
        realtime: {
          name: 'Realtime Processing',
          status: 'available',
          description: 'Procesamiento con updates en tiempo real',
          endpoints: [
            'POST /api/advanced/realtime/session',
            'GET /api/advanced/realtime/session/:id',
            'WS /api/advanced/realtime/ws/:id'
          ]
        },
        evaluation: {
          name: 'Quality Evaluation',
          status: 'available',
          description: 'Evaluación y mejora continua de cortes',
          endpoints: [
            'POST /api/advanced/evaluate',
            'GET /api/advanced/evaluation/stats',
            'GET /api/advanced/evaluation/optimized-settings'
          ]
        }
      },
      documentation: 'https://platform.openai.com/docs'
    });
  } catch (error) {
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
});

export default router;

