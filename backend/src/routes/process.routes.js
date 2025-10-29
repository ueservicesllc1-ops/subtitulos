/**
 * Process Routes
 * Procesa videos usando IA (GPT-4) y FFmpeg
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import config from '../config/config.js';
import openaiService from '../services/openai.service.js';
import ffmpegService from '../services/ffmpeg.service.js';
import imageService from '../services/image.service.js';
import evaluationService from '../services/evaluation.service.js';

const router = express.Router();

// Almacenamiento en memoria para estado de procesamiento
// En producción, usar Redis o base de datos
const processingJobs = new Map();

/**
 * POST /api/process/:projectId
 * Inicia el procesamiento de un video
 */
router.post('/:projectId', async (req, res) => {
  const { projectId } = req.params;
  const { 
    enableAICuts = true,
    enableColorCorrection = true,
    enableTransitions = true 
  } = req.body;

  try {
    const { videoPath: customVideoPath } = req.body;
    let videoPath;

    // Si se proporciona una ruta personalizada (archivo local), usarla
    if (customVideoPath) {
      if (!fs.existsSync(customVideoPath)) {
        return res.status(404).json({
          error: true,
          message: 'Archivo no encontrado en la ruta especificada'
        });
      }
      videoPath = customVideoPath;
      console.log(`📂 Procesando video local: ${videoPath}`);
    } else {
      // Buscar el archivo del proyecto en uploads
      const files = fs.readdirSync(config.upload.uploadDir);
      const videoFile = files.find(f => f.startsWith(projectId));

      if (!videoFile) {
        return res.status(404).json({
          error: true,
          message: 'Proyecto no encontrado'
        });
      }

      videoPath = path.join(config.upload.uploadDir, videoFile);
    }

    // Inicializar estado del job
    console.log(`📊 Registrando job ${projectId} en processingJobs`);
    processingJobs.set(projectId, {
      status: 'processing',
      progress: 0,
      message: 'Iniciando procesamiento...',
      startedAt: new Date().toISOString()
    });
    console.log(`✅ Job ${projectId} registrado. Total jobs: ${processingJobs.size}`);

    // Procesar en segundo plano
    processVideoAsync(projectId, videoPath, {
      enableAICuts,
      enableColorCorrection,
      enableTransitions
    }).catch(error => {
      console.error(`❌ Error procesando ${projectId}:`, error);
      processingJobs.set(projectId, {
        status: 'error',
        progress: 0,
        message: error.message,
        error: true
      });
    });

    res.json({
      success: true,
      message: 'Procesamiento iniciado',
      projectId,
      statusUrl: `/api/process/status/${projectId}`
    });
  } catch (error) {
    console.error('❌ Error iniciando procesamiento:', error);
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
});

/**
 * GET /api/process/status/:projectId
 * Obtiene el estado del procesamiento
 */
router.get('/status/:projectId', (req, res) => {
  const { projectId } = req.params;
  console.log(`📊 Consultando status de ${projectId}. Jobs activos: ${processingJobs.size}`);
  
  const status = processingJobs.get(projectId);

  if (!status) {
    console.log(`❌ Job ${projectId} no encontrado. IDs disponibles:`, Array.from(processingJobs.keys()));
    return res.status(404).json({
      error: true,
      message: 'Proyecto no encontrado o no iniciado'
    });
  }

  console.log(`✅ Status encontrado para ${projectId}:`, status.status);

  res.json({
    projectId,
    ...status
  });
});

/**
 * Procesa el video de forma asíncrona
 */
async function processVideoAsync(projectId, videoPath, options) {
  try {
    // Paso 1: Obtener información del video
    updateProgress(projectId, 5, 'Analizando video...');
    const videoInfo = await ffmpegService.getVideoInfo(videoPath);

    let analysis = null;
    let editingScript = {};

    // Paso 2: Detectar silencios para cortes automáticos
    if (options.enableAICuts) {
      updateProgress(projectId, 25, 'Detectando silencios...');
      const silences = await ffmpegService.detectSilences(videoPath);
      
      console.log(`✅ Detectados ${silences.length} silencios`);

      // Generar script de edición básico sin análisis IA
      editingScript = {
        cuts: [],
        transitions: [],
        effects: [],
        colorCorrection: {
          brightness: 0,
          contrast: 1.0,
          saturation: 1.0
        }
      };
    } else {
      // Sin análisis, usar configuración por defecto
      editingScript = {
        cuts: [],
        transitions: [],
        effects: [],
        colorCorrection: {
          brightness: 0,
          contrast: 1.0,
          saturation: 1.0
        }
      };
    }

    // Aplicar opciones del usuario
    if (!options.enableColorCorrection) {
      editingScript.colorCorrection = null;
    }
    if (!options.enableTransitions) {
      editingScript.transitions = [];
    }

    // Paso 4: Procesar video con FFmpeg
    updateProgress(projectId, 60, 'Procesando video con FFmpeg...');
    
    const result = await ffmpegService.processVideoComplete(
      videoPath,
      editingScript,
      projectId
    );

    // Paso 5: Generar thumbnail con DALL-E (opcional)
    let thumbnailInfo = null;
    try {
      updateProgress(projectId, 92, 'Generando thumbnail con DALL-E...');
      thumbnailInfo = await imageService.generateThumbnail({
        title: `Video editado ${projectId}`,
        description: '',
        analysis
      }, projectId);
      console.log('✅ Thumbnail generado');
    } catch (error) {
      console.warn('⚠️ No se pudo generar thumbnail:', error.message);
    }

    // Paso 6: Evaluar calidad del procesamiento
    let evaluationResult = null;
    try {
      updateProgress(projectId, 96, 'Evaluando calidad del procesamiento...');
      evaluationResult = await evaluationService.evaluateCuts(
        editingScript,
        { duration: videoInfo.duration },
        { duration: result.info?.duration || videoInfo.duration }
      );
      console.log(`✅ Evaluación: ${evaluationResult.score.toFixed(2)}/100`);
    } catch (error) {
      console.warn('⚠️ No se pudo evaluar:', error.message);
    }

    // Paso 7: Finalizado
    updateProgress(projectId, 100, 'Procesamiento completado', {
      status: 'completed',
      result: {
        ...result,
        analysis: analysis ? {
          summary: analysis.summary,
          segmentsAnalyzed: analysis.segments?.length || 0,
          transitionsSuggested: analysis.transitions?.length || 0,
          effectsApplied: analysis.effects?.length || 0
        } : null,
        cutsApplied: editingScript.cuts?.length || 0,
        thumbnail: thumbnailInfo ? {
          path: thumbnailInfo.thumbnailPath,
          url: thumbnailInfo.imageUrl,
          size: thumbnailInfo.size
        } : null,
        evaluation: evaluationResult ? {
          score: evaluationResult.score,
          reductionPercentage: evaluationResult.reductionPercentage,
          recommendations: evaluationResult.recommendations
        } : null
      }
    });

    console.log(`✅ Proyecto ${projectId} completado exitosamente`);
  } catch (error) {
    console.error(`❌ Error procesando ${projectId}:`, error);
    throw error;
  }
}

/**
 * Actualiza el progreso de un job
 */
function updateProgress(projectId, progress, message, additionalData = {}) {
  const current = processingJobs.get(projectId) || {};
  
  processingJobs.set(projectId, {
    ...current,
    progress,
    message,
    ...additionalData,
    updatedAt: new Date().toISOString()
  });

  console.log(`📊 ${projectId}: ${progress}% - ${message}`);
}

export default router;

