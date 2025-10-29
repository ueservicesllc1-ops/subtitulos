/**
 * Download Routes
 * Maneja la descarga de videos procesados
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import config from '../config/config.js';
import ffmpegService from '../services/ffmpeg.service.js';

const router = express.Router();

/**
 * POST /api/download/export
 * Exporta video con subtítulos quemados
 */
router.post('/export', async (req, res) => {
  try {
    console.log('🔍 DEBUG - req.body completo:', JSON.stringify(req.body, null, 2));
    console.log('🔍 DEBUG - Keys en req.body:', Object.keys(req.body));
    
    const { 
      videoPath, 
      subtitles, 
      quality = 'high', 
      brightness, 
      contrast, 
      saturation,
            subtitleColor = '#FFFFFF',
            karaokeColor = '#FFD700',
            backgroundColor = 'rgba(0, 0, 0, 0.5)',
            fontSize = 24,
            fontFamily = 'Arial',
            positionY = 20,
            previewWidth,
            previewHeight,
            borderEnabled = false,
            borderColor = '#000000',
            borderSize = 2
    } = req.body;
    
    console.log('🔍 DEBUG - Valores extraídos:', {
      subtitleColor,
      karaokeColor,
      backgroundColor,
      fontSize,
      fontFamily,
      borderEnabled,
      borderColor,
      borderSize
    });

    if (!videoPath) {
      return res.status(400).json({
        error: true,
        message: 'videoPath es requerido'
      });
    }

    if (!subtitles || !Array.isArray(subtitles) || subtitles.length === 0) {
      return res.status(400).json({
        error: true,
        message: 'subtitles es requerido y debe ser un array no vacío'
      });
    }

    // Verificar que el video existe
    if (!fs.existsSync(videoPath)) {
      return res.status(404).json({
        error: true,
        message: 'Video no encontrado en la ruta especificada'
      });
    }

    console.log(`📤 Exportando video: ${videoPath}`);
    console.log(`📝 Subtítulos: ${subtitles.length}`);
    console.log(`🎬 Calidad: ${quality}`);

    // Extraer projectId del videoPath si es posible
    const pathParts = videoPath.split(/[/\\]/);
    const filename = pathParts[pathParts.length - 1];
    // Remover extensión del nombre del archivo para obtener el projectId
    const projectId = filename.replace(/\.[^/.]+$/, ''); // Elimina la extensión (.mp4, .mov, etc.)
    
    console.log(`📋 ProjectId extraído: ${projectId}`);

    console.log(`📊 Datos recibidos:`, {
      videoPath,
      subtitlesCount: subtitles.length,
      quality,
      brightness,
      contrast,
      saturation,
      subtitleColor,
      karaokeColor,
      backgroundColor,
      fontSize,
      fontFamily,
      firstSubtitle: subtitles[0]
    });

          const result = await ffmpegService.exportVideoWithSubtitles(videoPath, subtitles, {
            projectId,
            quality,
            brightness,
            contrast,
            saturation,
            subtitleColor,
            karaokeColor,
            backgroundColor,
            fontSize,
            fontFamily,
            positionY,
            previewWidth,
            previewHeight,
            borderEnabled,
            borderColor,
            borderSize
          });

    res.json({
      success: true,
      ...result,
      message: 'Video exportado exitosamente'
    });
  } catch (error) {
    console.error('❌ Error exportando video:', error);
    console.error('Stack trace:', error.stack);
    res.status(500).json({
      error: true,
      message: error.message || 'Error exportando video',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

/**
 * GET /api/download/:projectId/:filename
 * Descarga un video procesado
 */
router.get('/:projectId/:filename', (req, res) => {
  try {
    const { projectId, filename } = req.params;
    
    // Validar que el filename contenga el projectId para seguridad
    if (!filename.includes(projectId)) {
      return res.status(403).json({
        error: true,
        message: 'Acceso denegado'
      });
    }

    const filePath = path.join(config.upload.outputDir, filename);

    // Verificar que el archivo existe
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        error: true,
        message: 'Archivo no encontrado'
      });
    }

    console.log(`📥 Descargando: ${filename}`);

    // Enviar archivo
    res.download(filePath, filename, (err) => {
      if (err) {
        console.error('❌ Error en descarga:', err);
        if (!res.headersSent) {
          res.status(500).json({
            error: true,
            message: 'Error descargando archivo'
          });
        }
      }
    });
  } catch (error) {
    console.error('❌ Error en descarga:', error);
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
});

/**
 * GET /api/download/list/:projectId
 * Lista todos los archivos procesados de un proyecto
 */
router.get('/list/:projectId', (req, res) => {
  try {
    const { projectId } = req.params;
    
    const files = fs.readdirSync(config.upload.outputDir);
    const projectFiles = files
      .filter(f => f.includes(projectId))
      .map(filename => {
        const filePath = path.join(config.upload.outputDir, filename);
        const stats = fs.statSync(filePath);
        
        return {
          filename,
          size: stats.size,
          sizeMB: (stats.size / 1024 / 1024).toFixed(2),
          createdAt: stats.birthtime,
          downloadUrl: `/api/download/${projectId}/${filename}`
        };
      });

    res.json({
      projectId,
      files: projectFiles,
      count: projectFiles.length
    });
  } catch (error) {
    console.error('❌ Error listando archivos:', error);
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
});

/**
 * DELETE /api/download/:projectId/:filename
 * Elimina un archivo procesado
 */
router.delete('/:projectId/:filename', (req, res) => {
  try {
    const { projectId, filename } = req.params;
    
    // Validar que el filename contenga el projectId para seguridad
    if (!filename.includes(projectId)) {
      return res.status(403).json({
        error: true,
        message: 'Acceso denegado'
      });
    }

    const filePath = path.join(config.upload.outputDir, filename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        error: true,
        message: 'Archivo no encontrado'
      });
    }

    fs.unlinkSync(filePath);
    console.log(`🗑️ Archivo eliminado: ${filename}`);

    res.json({
      success: true,
      message: 'Archivo eliminado exitosamente'
    });
  } catch (error) {
    console.error('❌ Error eliminando archivo:', error);
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
});

export default router;

