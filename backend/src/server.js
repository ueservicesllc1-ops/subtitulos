/**
 * Video Copilot Backend Server
 * Servidor Express con procesamiento de video usando IA
 */

import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import fs from 'fs';
import config from './config/config.js';

// Import routes
import uploadRoutes from './routes/upload.routes.js';
import processRoutes from './routes/process.routes.js';
import downloadRoutes from './routes/download.routes.js';
import advancedRoutes from './routes/advanced.routes.js';
import copilotRoutes from './routes/copilot.routes.js';
import modelsRoutes from './routes/models.routes.js';
import whisperRoutes from './routes/whisper.routes.js';
import projectsRoutes from './routes/projects.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

// Middleware
app.use(cors({
  origin: config.server.frontendUrl,
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Crear directorios necesarios
[config.upload.uploadDir, config.upload.outputDir, config.upload.tempDir, config.upload.projectsDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`📁 Directorio creado: ${dir}`);
  }
});

// Logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    services: {
      openai: !!config.openai.apiKey,
      ffmpeg: true
    }
  });
});

// API Routes
app.use('/api/upload', uploadRoutes);
app.use('/api/process', processRoutes);
app.use('/api/download', downloadRoutes);
app.use('/api/advanced', advancedRoutes);
app.use('/api/copilot', copilotRoutes);
app.use('/api/models', modelsRoutes);
app.use('/api/whisper', whisperRoutes);
app.use('/api/projects', projectsRoutes);

// Servir archivos estáticos (outputs y uploads)
app.use('/outputs', express.static(config.upload.outputDir));
app.use('/uploads', express.static(config.upload.uploadDir));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Error:', err);
  
  res.status(err.status || 500).json({
    error: true,
    message: err.message || 'Error interno del servidor',
    ...(config.server.env === 'development' && { stack: err.stack })
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: true,
    message: 'Endpoint no encontrado'
  });
});

// Start server
const PORT = config.server.port;

app.listen(PORT, () => {
  console.log('🚀 ========================================');
  console.log('🎬 Video Copilot Backend Server');
  console.log('🚀 ========================================');
  console.log(`🌐 Server running on: http://localhost:${PORT}`);
  console.log(`📁 Upload directory: ${config.upload.uploadDir}`);
  console.log(`📁 Output directory: ${config.upload.outputDir}`);
  console.log(`🤖 OpenAI API: ${config.openai.apiKey ? '✅ Configured' : '❌ Missing'}`);
  console.log(`🎥 FFmpeg: ${config.ffmpeg.path}`);
  console.log('🚀 ========================================');
});

export default app;

