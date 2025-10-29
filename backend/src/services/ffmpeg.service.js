/**
 * FFmpeg Service
 * Procesamiento de video usando fluent-ffmpeg
 * Incluye: cortes, transiciones, efectos, corrección de color
 */

import ffmpeg from 'fluent-ffmpeg';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import config from '../config/config.js';

class FFmpegService {
  constructor() {
    // Configurar rutas de FFmpeg
    ffmpeg.setFfmpegPath(config.ffmpeg.path);
    ffmpeg.setFfprobePath(config.ffmpeg.probePath);
  }

  /**
   * Obtiene información detallada del video
   * @param {string} videoPath - Ruta al video
   * @returns {Promise<Object>} Metadatos del video
   */
  async getVideoInfo(videoPath) {
    return new Promise((resolve, reject) => {
      ffmpeg.ffprobe(videoPath, (err, metadata) => {
        if (err) {
          reject(new Error(`Error obteniendo info del video: ${err.message}`));
          return;
        }

        const videoStream = metadata.streams.find(s => s.codec_type === 'video');
        const audioStream = metadata.streams.find(s => s.codec_type === 'audio');

        resolve({
          duration: metadata.format.duration,
          size: metadata.format.size,
          bitrate: metadata.format.bit_rate,
          format: metadata.format.format_name,
          video: videoStream ? {
            codec: videoStream.codec_name,
            width: videoStream.width,
            height: videoStream.height,
            fps: eval(videoStream.r_frame_rate),
            bitrate: videoStream.bit_rate
          } : null,
          audio: audioStream ? {
            codec: audioStream.codec_name,
            sampleRate: audioStream.sample_rate,
            channels: audioStream.channels,
            bitrate: audioStream.bit_rate
          } : null
        });
      });
    });
  }

  /**
   * Extrae audio del video
   * @param {string} videoPath - Ruta al video
   * @param {string} outputPath - Ruta de salida del audio
   * @returns {Promise<string>} Ruta del archivo de audio
   */
  async extractAudio(videoPath, outputPath) {
    return new Promise((resolve, reject) => {
      console.log('🎵 Extrayendo audio del video...');
      
      ffmpeg(videoPath)
        .noVideo()
        .audioCodec('libmp3lame')
        .audioBitrate('192k')
        .toFormat('mp3')
        .on('end', () => {
          console.log('✅ Audio extraído exitosamente');
          resolve(outputPath);
        })
        .on('error', (err) => {
          reject(new Error(`Error extrayendo audio: ${err.message}`));
        })
        .save(outputPath);
    });
  }

  /**
   * Detecta silencios en el video para cortes automáticos
   * @param {string} videoPath - Ruta al video
   * @returns {Promise<Array>} Intervalos de silencio
   */
  async detectSilences(videoPath) {
    return new Promise((resolve, reject) => {
      console.log('🔇 Detectando silencios...');
      
      const silences = [];
      let currentSilence = null;

      ffmpeg(videoPath)
        .audioFilters([
          `silencedetect=n=${config.video.silenceThreshold}dB:d=${config.video.silenceDuration}`
        ])
        .on('stderr', (stderrLine) => {
          // Parsear output de silencedetect
          const silenceStart = stderrLine.match(/silence_start: ([\d.]+)/);
          const silenceEnd = stderrLine.match(/silence_end: ([\d.]+)/);
          
          if (silenceStart) {
            currentSilence = { start: parseFloat(silenceStart[1]) };
          }
          if (silenceEnd && currentSilence) {
            currentSilence.end = parseFloat(silenceEnd[1]);
            currentSilence.duration = currentSilence.end - currentSilence.start;
            silences.push(currentSilence);
            currentSilence = null;
          }
        })
        .on('end', () => {
          console.log(`✅ Detectados ${silences.length} intervalos de silencio`);
          resolve(silences);
        })
        .on('error', (err) => {
          reject(new Error(`Error detectando silencios: ${err.message}`));
        })
        .format('null')
        .save('-');
    });
  }

  /**
   * Aplica corrección de color al video
   * @param {string} inputPath - Video de entrada
   * @param {string} outputPath - Video de salida
   * @param {Object} correction - Parámetros de corrección
   * @returns {Promise<string>} Ruta del video procesado
   */
  async applyColorCorrection(inputPath, outputPath, correction = {}) {
    return new Promise((resolve, reject) => {
      console.log('🎨 Aplicando corrección de color...');
      
      const { brightness = 0, contrast = 1.0, saturation = 1.0 } = correction;
      
      // Filtro de corrección de color
      const colorFilter = `eq=brightness=${brightness}:contrast=${contrast}:saturation=${saturation}`;

      ffmpeg(inputPath)
        .videoFilters(colorFilter)
        .videoCodec(config.video.videoCodec)
        .audioCodec('copy')
        .on('progress', (progress) => {
          if (progress.percent) {
            console.log(`🎨 Progreso: ${Math.round(progress.percent)}%`);
          }
        })
        .on('end', () => {
          console.log('✅ Corrección de color completada');
          resolve(outputPath);
        })
        .on('error', (err) => {
          reject(new Error(`Error aplicando corrección de color: ${err.message}`));
        })
        .save(outputPath);
    });
  }

  /**
   * Corta y une segmentos del video con transiciones
   * @param {string} inputPath - Video de entrada
   * @param {string} outputPath - Video de salida
   * @param {Array} cuts - Array de cortes con start y end
   * @param {Array} transitions - Array de transiciones
   * @returns {Promise<string>} Ruta del video final
   */
  async cutAndMergeWithTransitions(inputPath, outputPath, cuts, transitions = []) {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('✂️ Cortando y uniendo segmentos...');
        console.log(`📋 Total de cortes: ${cuts.length}`);

        // Si no hay cortes, copiar el video original
        if (!cuts || cuts.length === 0) {
          fs.copyFileSync(inputPath, outputPath);
          resolve(outputPath);
          return;
        }

        const tempDir = config.upload.tempDir;
        const segmentPaths = [];

        // Cortar cada segmento
        for (let i = 0; i < cuts.length; i++) {
          const cut = cuts[i];
          const segmentPath = path.join(tempDir, `segment_${i}_${uuidv4()}.mp4`);
          
          await this.cutSegment(inputPath, segmentPath, cut.start, cut.end);
          segmentPaths.push(segmentPath);
        }

        // Unir segmentos con transiciones
        await this.mergeSegmentsWithTransitions(segmentPaths, outputPath, transitions);

        // Limpiar archivos temporales
        segmentPaths.forEach(segPath => {
          if (fs.existsSync(segPath)) {
            fs.unlinkSync(segPath);
          }
        });

        console.log('✅ Video cortado y unido exitosamente');
        resolve(outputPath);
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Corta un segmento específico del video
   */
  async cutSegment(inputPath, outputPath, startTime, endTime) {
    return new Promise((resolve, reject) => {
      const duration = endTime - startTime;
      
      ffmpeg(inputPath)
        .setStartTime(startTime)
        .setDuration(duration)
        .videoCodec(config.video.videoCodec)
        .audioCodec(config.video.audioCodec)
        .on('end', () => resolve(outputPath))
        .on('error', (err) => reject(new Error(`Error cortando segmento: ${err.message}`)))
        .save(outputPath);
    });
  }

  /**
   * Une múltiples segmentos con transiciones
   */
  async mergeSegmentsWithTransitions(segmentPaths, outputPath, transitions) {
    return new Promise((resolve, reject) => {
      console.log('🔗 Uniendo segmentos con transiciones...');
      
      // Crear archivo de lista para concatenación
      const listPath = path.join(config.upload.tempDir, `concat_${uuidv4()}.txt`);
      const listContent = segmentPaths.map(p => `file '${p}'`).join('\n');
      fs.writeFileSync(listPath, listContent);

      // Por ahora, concatenación simple. Las transiciones complejas requieren xfade
      ffmpeg()
        .input(listPath)
        .inputOptions(['-f', 'concat', '-safe', '0'])
        .videoCodec(config.video.videoCodec)
        .audioCodec(config.video.audioCodec)
        .videoBitrate(config.video.videoBitrate)
        .audioBitrate(config.video.audioBitrate)
        .on('progress', (progress) => {
          if (progress.percent) {
            console.log(`🔗 Progreso: ${Math.round(progress.percent)}%`);
          }
        })
        .on('end', () => {
          fs.unlinkSync(listPath);
          console.log('✅ Segmentos unidos exitosamente');
          resolve(outputPath);
        })
        .on('error', (err) => {
          if (fs.existsSync(listPath)) fs.unlinkSync(listPath);
          reject(new Error(`Error uniendo segmentos: ${err.message}`));
        })
        .save(outputPath);
    });
  }

  /**
   * Proceso completo de edición de video
   * @param {string} inputPath - Video original
   * @param {Object} editingScript - Script de edición generado por IA
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Object>} Resultado del procesamiento
   */
  async processVideoComplete(inputPath, editingScript, projectId) {
    const outputFilename = `edited_${projectId}_${Date.now()}.mp4`;
    const finalOutputPath = path.join(config.upload.outputDir, outputFilename);
    
    try {
      console.log('🎬 Iniciando procesamiento completo del video...');
      
      let currentPath = inputPath;
      const tempFiles = [];

      // Paso 1: Cortar y unir segmentos si hay cortes
      if (editingScript.cuts && editingScript.cuts.length > 0) {
        const cutPath = path.join(config.upload.tempDir, `cut_${projectId}.mp4`);
        tempFiles.push(cutPath);
        
        await this.cutAndMergeWithTransitions(
          currentPath,
          cutPath,
          editingScript.cuts,
          editingScript.transitions
        );
        currentPath = cutPath;
      }

      // Paso 2: Aplicar corrección de color
      if (editingScript.colorCorrection) {
        const colorPath = path.join(config.upload.tempDir, `color_${projectId}.mp4`);
        tempFiles.push(colorPath);
        
        await this.applyColorCorrection(currentPath, colorPath, editingScript.colorCorrection);
        currentPath = colorPath;
      }

      // Copiar el archivo procesado al destino final
      fs.copyFileSync(currentPath, finalOutputPath);

      // Limpiar archivos temporales
      tempFiles.forEach(file => {
        if (fs.existsSync(file)) {
          fs.unlinkSync(file);
        }
      });

      const finalInfo = await this.getVideoInfo(finalOutputPath);

      console.log('✅ Procesamiento completo finalizado');
      
      return {
        success: true,
        outputPath: finalOutputPath,
        filename: outputFilename,
        info: finalInfo,
        downloadUrl: `/api/download/${projectId}/${outputFilename}`
      };
    } catch (error) {
      console.error('❌ Error en procesamiento:', error);
      throw error;
    }
  }
}

export default new FFmpegService();

