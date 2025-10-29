/**
 * Download Routes
 * Maneja la descarga de videos procesados
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import config from '../config/config.js';

const router = express.Router();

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

