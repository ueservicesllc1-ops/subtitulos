/**
 * Configuración centralizada de la aplicación
 * Carga variables de entorno y proporciona valores por defecto
 */

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config();

const config = {
  // OpenAI Configuration
  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
    // Modelos disponibles: gpt-4o, gpt-4o-mini, gpt-4-turbo, o1-preview, o1-mini
    // Si tienes acceso a gpt-5-nano, cámbialo en .env
    model: process.env.OPENAI_MODEL || 'gpt-4o'
  },

  // Server Configuration
  server: {
    port: process.env.PORT || 5000,
    env: process.env.NODE_ENV || 'development',
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000'
  },

  // Upload Configuration
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 500 * 1024 * 1024, // 500MB
    uploadDir: path.resolve(process.env.UPLOAD_DIR || './uploads'),
    outputDir: path.resolve(process.env.OUTPUT_DIR || './outputs'),
    tempDir: path.resolve(process.env.TEMP_DIR || './temp'),
    allowedFormats: ['.mp4', '.avi', '.mov', '.mkv', '.webm', '.flv', '.wmv'],
    projectsDir: path.resolve(process.env.PROJECTS_DIR || './projects')
  },

  // FFmpeg Configuration
  ffmpeg: {
    path: process.env.FFMPEG_PATH || 'ffmpeg',
    probePath: process.env.FFPROBE_PATH || 'ffprobe'
  },

  // Video Processing Configuration
  video: {
    // Configuración de cortes automáticos
    silenceThreshold: -30, // dB
    silenceDuration: 2.0, // segundos
    minClipDuration: 3, // segundos mínimos por clip
    
    // Configuración de efectos
    transitions: ['fade', 'dissolve', 'wipeleft', 'wiperight', 'slidedown'],
    defaultTransitionDuration: 0.5, // segundos
    
    // Configuración de corrección de color
    colorCorrection: {
      brightness: 0.0,
      contrast: 1.0,
      saturation: 1.0
    },
    
    // Configuración de output
    outputFormat: 'mp4',
    videoCodec: 'libx264',
    audioCodec: 'aac',
    videoBitrate: '2000k',
    audioBitrate: '128k',
    fps: 30,
    resolution: '1920x1080'
  }
};

export default config;

