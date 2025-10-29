import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import config from '../config/config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const router = express.Router();

// Asegurar que el directorio de proyectos existe
const projectsDir = config.upload.projectsDir;
if (!fs.existsSync(projectsDir)) {
  fs.mkdirSync(projectsDir, { recursive: true });
  console.log(`✅ Directorio de proyectos creado: ${projectsDir}`);
}

/**
 * GET /api/projects
 * Lista todos los proyectos guardados
 * IMPORTANTE: Esta ruta debe ir ANTES de /:id para que no la capture
 */
router.get('/', (req, res) => {
  try {
    const projects = [];
    
    if (fs.existsSync(projectsDir)) {
      const files = fs.readdirSync(projectsDir);
      
      files.forEach(file => {
        if (file.endsWith('.json')) {
          const filePath = path.join(projectsDir, file);
          try {
            const stats = fs.statSync(filePath);
            const content = fs.readFileSync(filePath, 'utf8');
            const project = JSON.parse(content);
            
            projects.push({
              id: project.id,
              name: project.name || file.replace('.json', ''),
              filename: file,
              createdAt: project.createdAt || stats.birthtime,
              updatedAt: project.updatedAt || stats.mtime,
              videoPath: project.videoPath ? path.basename(project.videoPath) : null,
              subtitlesCount: project.subtitles?.length || 0
            });
          } catch (error) {
            console.warn(`⚠️ Error leyendo proyecto ${file}:`, error.message);
          }
        }
      });
    }
    
    // Ordenar por fecha de actualización (más recientes primero)
    projects.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    
    res.json({
      success: true,
      projects
    });
  } catch (error) {
    console.error('❌ Error listando proyectos:', error);
    res.status(500).json({
      error: true,
      message: 'Error listando proyectos',
      details: error.message
    });
  }
});

/**
 * POST /api/projects
 * Guarda un nuevo proyecto o actualiza uno existente
 * IMPORTANTE: Esta ruta debe ir ANTES de /:id
 */
router.post('/', (req, res) => {
  try {
    const { 
      id, 
      name, 
      videoPath, 
      videoFileName,
      videoUrl,
      subtitles, 
      metadata,
      settings,
      createdAt,
      updatedAt
    } = req.body;
    
    if (!id || !name) {
      return res.status(400).json({
        error: true,
        message: 'id y name son requeridos'
      });
    }
    
    const project = {
      id,
      name,
      videoPath: videoPath || null,
      videoFileName: videoFileName || null,
      videoUrl: videoUrl || null,
      subtitles: subtitles || [],
      metadata: metadata || {},
      settings: settings || {},
      createdAt: createdAt || new Date().toISOString(),
      updatedAt: updatedAt || new Date().toISOString(),
      version: '1.0.0'
    };
    
    const filePath = path.join(projectsDir, `${id}.json`);
    
    // Guardar el proyecto
    fs.writeFileSync(filePath, JSON.stringify(project, null, 2), 'utf8');
    
    console.log(`✅ Proyecto guardado: ${name} (${id}.json)`);
    
    res.json({
      success: true,
      message: 'Proyecto guardado exitosamente',
      project: {
        id: project.id,
        name: project.name,
        filename: `${id}.json`,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt
      }
    });
  } catch (error) {
    console.error('❌ Error guardando proyecto:', error);
    res.status(500).json({
      error: true,
      message: 'Error guardando proyecto',
      details: error.message
    });
  }
});

/**
 * GET /api/projects/:id
 * Obtiene un proyecto específico
 */
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const filePath = path.join(projectsDir, `${id}.json`);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        error: true,
        message: 'Proyecto no encontrado'
      });
    }
    
    const content = fs.readFileSync(filePath, 'utf8');
    const project = JSON.parse(content);
    
    res.json({
      success: true,
      project
    });
  } catch (error) {
    console.error('❌ Error cargando proyecto:', error);
    res.status(500).json({
      error: true,
      message: 'Error cargando proyecto',
      details: error.message
    });
  }
});

/**
 * DELETE /api/projects/:id
 * Elimina un proyecto
 */
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const filePath = path.join(projectsDir, `${id}.json`);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        error: true,
        message: 'Proyecto no encontrado'
      });
    }
    
    fs.unlinkSync(filePath);
    
    console.log(`✅ Proyecto eliminado: ${id}.json`);
    
    res.json({
      success: true,
      message: 'Proyecto eliminado exitosamente'
    });
  } catch (error) {
    console.error('❌ Error eliminando proyecto:', error);
    res.status(500).json({
      error: true,
      message: 'Error eliminando proyecto',
      details: error.message
    });
  }
});

export default router;