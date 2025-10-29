/**
 * Generador de Subtítulos con Whisper LOCAL
 * 100% GRATIS - Sin API - Código Abierto
 */

import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import ffmpeg from 'fluent-ffmpeg';
import { spawn } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Crear directorios
const uploadsDir = path.join(__dirname, 'uploads');
const tempDir = path.join(__dirname, 'temp');
const outputsDir = path.join(__dirname, 'outputs');

[uploadsDir, tempDir, outputsDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use('/outputs', express.static(outputsDir));

// Configurar multer
const storage = multer.diskStorage({
  destination: uploadsDir,
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 }
});

/**
 * Ejecuta Whisper local
 */
async function runWhisperLocal(audioPath, modelSize = 'base') {
  return new Promise((resolve, reject) => {
    const pythonScript = path.join(__dirname, 'whisper_local.py');
    const python = spawn('python', [pythonScript, audioPath, modelSize]);
    
    let stdout = '';
    let stderr = '';
    
    python.stdout.on('data', (data) => {
      stdout += data.toString();
    });
    
    python.stderr.on('data', (data) => {
      stderr += data.toString();
      console.log(stderr.trim());
    });
    
    python.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(stderr || 'Error ejecutando Whisper'));
        return;
      }
      
      try {
        const result = JSON.parse(stdout);
        resolve(result);
      } catch (error) {
        reject(new Error('Error parseando resultado de Whisper'));
      }
    });
  });
}

/**
 * POST /api/generate-subtitles
 * Genera subtítulos con Whisper LOCAL
 */
app.post('/api/generate-subtitles', upload.single('video'), async (req, res) => {
  let audioPath = null;
  
  try {
    if (!req.file) {
      return res.status(400).json({
        error: true,
        message: 'No se proporcionó ningún video'
      });
    }

    const videoPath = req.file.path;
    const videoName = path.parse(req.file.originalname).name;
    audioPath = path.join(tempDir, `${Date.now()}-audio.mp3`);

    console.log(`\n📹 Video: ${req.file.originalname}`);
    console.log(`📊 Tamaño: ${(req.file.size / 1024 / 1024).toFixed(2)} MB`);

    // Paso 1: Extraer audio
    console.log('🎵 Extrayendo audio...');
    await new Promise((resolve, reject) => {
      ffmpeg(videoPath)
        .output(audioPath)
        .audioCodec('libmp3lame')
        .audioBitrate('128k')
        .on('end', resolve)
        .on('error', reject)
        .run();
    });

    console.log('✅ Audio extraído');

    // Paso 2: Generar subtítulos con Whisper LOCAL
    const modelSize = req.body.model || 'base';
    console.log(`🎤 Generando subtítulos con Whisper LOCAL (modelo: ${modelSize})...`);
    const result = await runWhisperLocal(audioPath, modelSize);

    console.log(`✅ Transcripción completada`);
    console.log(`📝 Idioma: ${result.language}`);
    console.log(`📊 Segmentos: ${result.segments.length}`);

    // Paso 3: Guardar SRT
    const srtFilename = `${videoName}-subtitles.srt`;
    const srtPath = path.join(outputsDir, srtFilename);
    
    fs.writeFileSync(srtPath, result.srt, 'utf-8');
    console.log(`✅ SRT generado: ${srtFilename}`);

    // Limpiar
    if (fs.existsSync(videoPath)) fs.unlinkSync(videoPath);
    if (fs.existsSync(audioPath)) fs.unlinkSync(audioPath);

    res.json({
      success: true,
      message: 'Subtítulos generados con Whisper LOCAL',
      language: result.language,
      duration: result.duration,
      segments: result.segments.length,
      subtitles: result.segments,
      downloadUrl: `/outputs/${srtFilename}`,
      srtContent: result.srt,
      model: modelSize,
      cost: 'GRATIS (Whisper local)'
    });

  } catch (error) {
    console.error('❌ Error:', error);
    
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    if (audioPath && fs.existsSync(audioPath)) {
      fs.unlinkSync(audioPath);
    }

    res.status(500).json({
      error: true,
      message: error.message || 'Error generando subtítulos'
    });
  }
});

/**
 * POST /api/generate-subtitles-local
 * Genera subtítulos desde archivo local
 */
app.post('/api/generate-subtitles-local', async (req, res) => {
  let audioPath = null;
  
  try {
    const { videoPath } = req.body;

    if (!videoPath || !fs.existsSync(videoPath)) {
      return res.status(404).json({
        error: true,
        message: 'El archivo no existe'
      });
    }

    const videoName = path.parse(videoPath).name;
    audioPath = path.join(tempDir, `${Date.now()}-audio.mp3`);

    console.log(`\n📹 Video local: ${path.basename(videoPath)}`);

    // Extraer audio
    console.log('🎵 Extrayendo audio...');
    await new Promise((resolve, reject) => {
      ffmpeg(videoPath)
        .output(audioPath)
        .audioCodec('libmp3lame')
        .audioBitrate('128k')
        .on('end', resolve)
        .on('error', reject)
        .run();
    });

    console.log('✅ Audio extraído');

    // Generar subtítulos
    const modelSize = req.body.model || 'base';
    console.log(`🎤 Generando subtítulos (modelo: ${modelSize})...`);
    const result = await runWhisperLocal(audioPath, modelSize);

    console.log(`✅ Completado`);

    // Guardar SRT
    const srtFilename = `${videoName}-subtitles.srt`;
    const srtPath = path.join(outputsDir, srtFilename);
    fs.writeFileSync(srtPath, result.srt, 'utf-8');

    // Limpiar
    if (audioPath && fs.existsSync(audioPath)) {
      fs.unlinkSync(audioPath);
    }

    res.json({
      success: true,
      message: 'Subtítulos generados con Whisper LOCAL',
      language: result.language,
      duration: result.duration,
      segments: result.segments.length,
      subtitles: result.segments,
      downloadUrl: `/outputs/${srtFilename}`,
      srtPath: srtPath,
      srtContent: result.srt,
      model: modelSize,
      cost: 'GRATIS'
    });

  } catch (error) {
    console.error('❌ Error:', error);
    
    if (audioPath && fs.existsSync(audioPath)) {
      fs.unlinkSync(audioPath);
    }

    res.status(500).json({
      error: true,
      message: error.message
    });
  }
});

/**
 * GET /health
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Subtitle Generator LOCAL',
    whisper: 'Local (gratis)',
    cost: '💰 GRATIS'
  });
});

// Iniciar
app.listen(PORT, () => {
  console.log('\n🎬 ========================================');
  console.log('   GENERADOR DE SUBTÍTULOS - WHISPER LOCAL');
  console.log('   💰 100% GRATIS - SIN API');
  console.log('========================================\n');
  console.log(`✅ Servidor: http://localhost:${PORT}`);
  console.log(`✅ Whisper: LOCAL (código abierto)`);
  console.log(`💰 Costo: GRATIS`);
  console.log('\n📝 Modelos disponibles:');
  console.log('   - tiny:   Rápido, menos preciso');
  console.log('   - base:   Balance (recomendado)');
  console.log('   - small:  Buena precisión');
  console.log('   - medium: Muy buena precisión');
  console.log('   - large:  Mejor precisión');
  console.log('\n========================================\n');
});

