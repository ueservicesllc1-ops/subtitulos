/**
 * Generador Simple de Subtítulos
 * Solo genera subtítulos usando Whisper API
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import OpenAI from 'openai';
import ffmpeg from 'fluent-ffmpeg';

dotenv.config();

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

// OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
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
  limits: { fileSize: 500 * 1024 * 1024 } // 500MB
});

/**
 * POST /api/generate-subtitles
 * Genera subtítulos para un video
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

    console.log(`\n📹 Video recibido: ${req.file.originalname}`);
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

    // Verificar tamaño del audio
    const audioStats = fs.statSync(audioPath);
    const audioSizeMB = audioStats.size / (1024 * 1024);
    console.log(`📊 Tamaño audio: ${audioSizeMB.toFixed(2)} MB`);

    if (audioSizeMB > 25) {
      throw new Error('El archivo de audio supera los 25MB permitidos por Whisper API');
    }

    // Paso 2: Generar subtítulos con Whisper
    console.log('🎤 Generando subtítulos con Whisper...');
    const audioFile = fs.createReadStream(audioPath);
    
    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: 'whisper-1',
      response_format: 'verbose_json',
      timestamp_granularities: ['segment']
    });

    console.log(`✅ Transcripción completada`);
    console.log(`📝 Idioma detectado: ${transcription.language}`);
    console.log(`📊 Segmentos: ${transcription.segments?.length || 0}`);

    // Paso 3: Convertir a formato SRT
    const srtContent = convertToSRT(transcription.segments || []);
    const srtFilename = `${videoName}-subtitles.srt`;
    const srtPath = path.join(outputsDir, srtFilename);
    
    fs.writeFileSync(srtPath, srtContent, 'utf-8');
    console.log(`✅ Archivo SRT generado: ${srtFilename}`);

    // Limpiar archivos temporales
    if (fs.existsSync(videoPath)) fs.unlinkSync(videoPath);
    if (fs.existsSync(audioPath)) fs.unlinkSync(audioPath);

    // Responder
    res.json({
      success: true,
      message: 'Subtítulos generados exitosamente',
      language: transcription.language,
      duration: transcription.duration,
      segments: transcription.segments?.length || 0,
      subtitles: transcription.segments || [],
      downloadUrl: `/outputs/${srtFilename}`,
      srtContent: srtContent
    });

  } catch (error) {
    console.error('❌ Error:', error);
    
    // Limpiar en caso de error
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
 * Genera subtítulos desde un archivo local
 */
app.post('/api/generate-subtitles-local', async (req, res) => {
  let audioPath = null;
  
  try {
    const { videoPath } = req.body;

    if (!videoPath) {
      return res.status(400).json({
        error: true,
        message: 'No se proporcionó la ruta del video'
      });
    }

    if (!fs.existsSync(videoPath)) {
      return res.status(404).json({
        error: true,
        message: 'El archivo no existe'
      });
    }

    const videoName = path.parse(videoPath).name;
    audioPath = path.join(tempDir, `${Date.now()}-audio.mp3`);

    console.log(`\n📹 Video local: ${path.basename(videoPath)}`);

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

    // Verificar tamaño
    const audioStats = fs.statSync(audioPath);
    const audioSizeMB = audioStats.size / (1024 * 1024);
    console.log(`📊 Tamaño audio: ${audioSizeMB.toFixed(2)} MB`);

    if (audioSizeMB > 25) {
      throw new Error('El archivo de audio supera los 25MB permitidos por Whisper API');
    }

    // Paso 2: Generar subtítulos con Whisper
    console.log('🎤 Generando subtítulos con Whisper...');
    const audioFile = fs.createReadStream(audioPath);
    
    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: 'whisper-1',
      response_format: 'verbose_json',
      timestamp_granularities: ['segment']
    });

    console.log(`✅ Transcripción completada`);
    console.log(`📝 Idioma: ${transcription.language}`);
    console.log(`📊 Segmentos: ${transcription.segments?.length || 0}`);

    // Paso 3: Convertir a SRT
    const srtContent = convertToSRT(transcription.segments || []);
    const srtFilename = `${videoName}-subtitles.srt`;
    const srtPath = path.join(outputsDir, srtFilename);
    
    fs.writeFileSync(srtPath, srtContent, 'utf-8');
    console.log(`✅ SRT: ${srtFilename}`);

    // Limpiar
    if (audioPath && fs.existsSync(audioPath)) {
      fs.unlinkSync(audioPath);
    }

    res.json({
      success: true,
      message: 'Subtítulos generados exitosamente',
      language: transcription.language,
      duration: transcription.duration,
      segments: transcription.segments?.length || 0,
      subtitles: transcription.segments || [],
      downloadUrl: `/outputs/${srtFilename}`,
      srtPath: srtPath,
      srtContent: srtContent
    });

  } catch (error) {
    console.error('❌ Error:', error);
    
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
 * GET /health
 * Health check
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Subtitle Generator',
    whisper: !!process.env.OPENAI_API_KEY
  });
});

/**
 * Convierte segmentos de Whisper a formato SRT
 */
function convertToSRT(segments) {
  return segments.map((segment, index) => {
    const startTime = formatSRTTime(segment.start);
    const endTime = formatSRTTime(segment.end);
    const text = segment.text.trim();
    
    return `${index + 1}\n${startTime} --> ${endTime}\n${text}\n`;
  }).join('\n');
}

/**
 * Formatea tiempo en formato SRT (HH:MM:SS,mmm)
 */
function formatSRTTime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const millis = Math.floor((seconds % 1) * 1000);
  
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')},${String(millis).padStart(3, '0')}`;
}

// Iniciar servidor
app.listen(PORT, () => {
  console.log('\n🎬 ========================================');
  console.log('   GENERADOR DE SUBTÍTULOS CON WHISPER');
  console.log('========================================\n');
  console.log(`✅ Servidor corriendo en: http://localhost:${PORT}`);
  console.log(`✅ Whisper API: ${process.env.OPENAI_API_KEY ? 'Configurado' : '❌ NO configurado'}`);
  console.log('\n📝 Endpoints:');
  console.log(`   POST /api/generate-subtitles (archivo subido)`);
  console.log(`   POST /api/generate-subtitles-local (archivo local)`);
  console.log(`   GET  /health`);
  console.log('\n📁 Directortios:');
  console.log(`   Uploads: ${uploadsDir}`);
  console.log(`   Outputs: ${outputsDir}`);
  console.log('\n========================================\n');
});

