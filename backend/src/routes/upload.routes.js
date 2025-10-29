/**
 * Upload Routes
 * Maneja la subida de videos desde el frontend
 */

import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import config from '../config/config.js';
import ffmpegService from '../services/ffmpeg.service.js';

const router = express.Router();

console.log('✅ Upload routes loaded - /local endpoint available');

// Configurar multer para subida de archivos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, config.upload.uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueId = uuidv4();
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueId}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: config.upload.maxFileSize
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    
    if (!config.upload.allowedFormats.includes(ext)) {
      return cb(new Error(`Formato no soportado. Formatos permitidos: ${config.upload.allowedFormats.join(', ')}`));
    }
    
    cb(null, true);
  }
});

/**
 * POST /api/upload
 * Sube un video para procesamiento (mantener compatibilidad)
 */
router.post('/', upload.single('video'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: true,
        message: 'No se proporcionó ningún archivo'
      });
    }

    const projectId = path.basename(req.file.filename, path.extname(req.file.filename));
    
    console.log(`📤 Video subido: ${req.file.originalname}`);
    console.log(`📁 Guardado como: ${req.file.filename}`);
    console.log(`💾 Tamaño: ${(req.file.size / 1024 / 1024).toFixed(2)} MB`);

    // Obtener información del video
    const videoInfo = await ffmpegService.getVideoInfo(req.file.path);

    res.json({
      success: true,
      message: 'Video subido exitosamente',
      project: {
        id: projectId,
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        path: req.file.path,
        uploadedAt: new Date().toISOString()
      },
      videoInfo: {
        duration: videoInfo.duration,
        format: videoInfo.format,
        size: videoInfo.size,
        resolution: videoInfo.video ? `${videoInfo.video.width}x${videoInfo.video.height}` : null,
        fps: videoInfo.video?.fps,
        hasAudio: !!videoInfo.audio
      }
    });
  } catch (error) {
    console.error('❌ Error en upload:', error);
    res.status(500).json({
      error: true,
      message: error.message || 'Error subiendo video'
    });
  }
});

/**
 * POST /api/upload/local
 * Procesa un video desde una ruta local del disco (para app de escritorio)
 */
router.post('/local', async (req, res) => {
  console.log('📥 /api/upload/local endpoint hit');
  try {
    const { filePath } = req.body;

    if (!filePath) {
      return res.status(400).json({
        error: true,
        message: 'No se proporcionó la ruta del archivo'
      });
    }

    // Verificar que el archivo existe
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        error: true,
        message: 'El archivo no existe en la ruta especificada'
      });
    }

    // Validar extensión
    const ext = path.extname(filePath).toLowerCase();
    if (!config.upload.allowedFormats.includes(ext)) {
      return res.status(400).json({
        error: true,
        message: `Formato no soportado. Formatos permitidos: ${config.upload.allowedFormats.join(', ')}`
      });
    }

    const projectId = uuidv4();
    const filename = path.basename(filePath);
    const stats = fs.statSync(filePath);

    console.log(`📂 Video local seleccionado: ${filename}`);
    console.log(`📁 Ruta: ${filePath}`);
    console.log(`💾 Tamaño: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);

    // Obtener información del video
    const videoInfo = await ffmpegService.getVideoInfo(filePath);

    res.json({
      success: true,
      message: 'Video local cargado exitosamente',
      project: {
        id: projectId,
        filename: filename,
        originalName: filename,
        size: stats.size,
        path: filePath,
        isLocal: true,
        uploadedAt: new Date().toISOString()
      },
      videoInfo: {
        duration: videoInfo.duration,
        format: videoInfo.format,
        size: videoInfo.size,
        resolution: videoInfo.video ? `${videoInfo.video.width}x${videoInfo.video.height}` : null,
        fps: videoInfo.video?.fps,
        hasAudio: !!videoInfo.audio
      }
    });
  } catch (error) {
    console.error('❌ Error cargando video local:', error);
    res.status(500).json({
      error: true,
      message: error.message || 'Error cargando video local'
    });
  }
});

/**
 * GET /api/upload/limits
 * Obtiene los límites de subida
 */
router.get('/limits', (req, res) => {
  res.json({
    maxFileSize: config.upload.maxFileSize,
    maxFileSizeMB: config.upload.maxFileSize / 1024 / 1024,
    allowedFormats: config.upload.allowedFormats
  });
});

export default router;

