/**
 * Whisper Local Routes
 * Genera subtítulos usando Whisper local (sin API, sin costos)
 */

import express from 'express';
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const router = express.Router();

/**
 * POST /api/whisper/generate
 * Genera subtítulos desde archivo local usando Whisper
 */
router.post('/generate', async (req, res) => {
  console.log('🎤 /api/whisper/generate - Iniciando generación con Whisper local');
  
  try {
    const { videoPath, modelSize = 'base', language = 'es', maxWords = 10 } = req.body;

    if (!videoPath) {
      return res.status(400).json({
        success: false,
        error: 'No se proporcionó la ruta del video'
      });
    }

    // Verificar que el archivo existe
    if (!fs.existsSync(videoPath)) {
      return res.status(404).json({
        success: false,
        error: 'Archivo no encontrado',
        path: videoPath
      });
    }

    console.log(`📹 Video: ${videoPath}`);
    console.log(`🤖 Modelo: ${modelSize}`);
    console.log(`🌍 Idioma: ${language}`);
    console.log(`📝 Máx palabras: ${maxWords}`);

    // Ruta al script de Python (está en backend/)
    const pythonScript = path.join(__dirname, '..', '..', 'whisper_service.py');
    
    console.log(`🐍 Ejecutando: python ${pythonScript}`);

    // Ejecutar Whisper local
    const python = spawn('python', [
      pythonScript,
      videoPath,
      modelSize,
      language,
      maxWords.toString()
    ]);

    let output = '';
    let errorOutput = '';

    python.stdout.on('data', (data) => {
      output += data.toString();
    });

    python.stderr.on('data', (data) => {
      const message = data.toString();
      errorOutput += message;
      // Mostrar progreso en consola
      if (message.includes('Cargando') || message.includes('Transcribiendo') || message.includes('Generados')) {
        console.log(message.trim());
      }
    });

    python.on('close', (code) => {
      if (code !== 0) {
        console.error('❌ Error en Whisper:', errorOutput);
        return res.status(500).json({
          success: false,
          error: 'Error ejecutando Whisper',
          details: errorOutput
        });
      }

      try {
        // Limpiar output: eliminar barras de progreso y tomar solo el JSON
        const lines = output.split('\n').filter(line => line.trim().length > 0);
        let jsonString = '';
        
        // Buscar la línea que contiene el JSON (empieza con {)
        for (let line of lines) {
          if (line.trim().startsWith('{')) {
            jsonString = line.trim();
            break;
          }
        }
        
        if (!jsonString) {
          jsonString = output.trim();
        }
        
        const result = JSON.parse(jsonString);
        console.log(`✅ Whisper completado: ${result.total_segments} subtítulos generados`);
        res.json(result);
      } catch (err) {
        console.error('❌ Error parseando resultado:', err);
        console.error('Output recibido:', output);
        res.status(500).json({
          success: false,
          error: 'Error parseando resultado de Whisper',
          details: err.message,
          raw_output: output.substring(0, 500)
        });
      }
    });

  } catch (error) {
    console.error('❌ Error en ruta whisper:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/whisper/models
 * Lista los modelos disponibles de Whisper
 */
router.get('/models', (req, res) => {
  res.json({
    models: [
      {
        name: 'tiny',
        size: '~39 MB',
        speed: 'Muy rápido',
        accuracy: 'Básica',
        recommended: 'Pruebas rápidas'
      },
      {
        name: 'base',
        size: '~74 MB',
        speed: 'Rápido',
        accuracy: 'Buena',
        recommended: 'Uso general'
      },
      {
        name: 'small',
        size: '~244 MB',
        speed: 'Moderado',
        accuracy: 'Muy buena',
        recommended: 'Balance calidad/velocidad'
      },
      {
        name: 'medium',
        size: '~769 MB',
        speed: 'Lento',
        accuracy: 'Excelente',
        recommended: 'Alta calidad'
      },
      {
        name: 'large',
        size: '~1550 MB',
        speed: 'Muy lento',
        accuracy: 'Máxima',
        recommended: 'Producción profesional'
      }
    ],
    languages: [
      { code: 'es', name: 'Español' },
      { code: 'en', name: 'English' },
      { code: 'fr', name: 'Français' },
      { code: 'de', name: 'Deutsch' },
      { code: 'it', name: 'Italiano' },
      { code: 'pt', name: 'Português' },
      { code: 'ru', name: 'Русский' },
      { code: 'ja', name: '日本語' },
      { code: 'zh', name: '中文' },
      { code: 'ko', name: '한국어' }
    ]
  });
});

/**
 * GET /api/whisper/status
 * Verifica si Whisper está instalado
 */
router.get('/status', async (req, res) => {
  try {
    const python = spawn('python', ['-c', 'import whisper; print("OK")']);
    
    let output = '';
    python.stdout.on('data', (data) => {
      output += data.toString();
    });

    python.on('close', (code) => {
      if (code === 0 && output.includes('OK')) {
        res.json({
          installed: true,
          ready: true,
          message: 'Whisper está instalado y listo para usar'
        });
      } else {
        res.json({
          installed: false,
          ready: false,
          message: 'Whisper no está instalado. Ejecuta: pip install openai-whisper'
        });
      }
    });

  } catch (error) {
    res.json({
      installed: false,
      ready: false,
      message: 'Python o Whisper no disponible',
      error: error.message
    });
  }
});

export default router;

