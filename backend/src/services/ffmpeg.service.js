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

  /**
   * Exporta video con subtítulos usando ASS para karaoke y bordes redondeados
   * @param {string} videoPath - Ruta al video
   * @param {Array} subtitles - Array de subtítulos con palabras y timing
   * @param {Object} options - Opciones de exportación (calidad, colores, fuente, etc.)
   * @returns {Promise<Object>} Resultado con ruta del video exportado
   */
  async exportVideoWithSubtitles(videoPath, subtitles, options = {}) {
    try {
      const {
        projectId = uuidv4(),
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
        previewHeight
      } = options;

      console.log(`📤 Exportando video: ${videoPath}`);
      console.log(`📝 Subtítulos: ${subtitles?.length || 0}`);

      // Normalizar subtítulos
      const normalizedSubtitles = (subtitles || []).map((sub, idx) => ({
        id: sub.id || idx,
        start: parseFloat(sub.start) || 0,
        end: parseFloat(sub.end) || 0,
        text: String(sub.text || ''),
        words: sub.words || []
      }));

      // Verificar si hay subtítulos con karaoke
      const hasKaraoke = normalizedSubtitles.some(sub => sub.words && sub.words.length > 0);

      // Crear directorio temporal si no existe
      const tempDir = config.upload.tempDir;
      if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
      }

      // Obtener información del video para calcular tamaño proporcional ANTES de generar ASS
      let videoInfo = null;
      try {
        videoInfo = await this.getVideoInfo(videoPath);
        console.log(`📹 Resolución del video: ${videoInfo.video?.width}x${videoInfo.video?.height}`);
      } catch (error) {
        console.warn('⚠️ No se pudo obtener información del video, usando valores por defecto:', error.message);
      }

      // Obtener dimensiones del video REAL (sin escalar)
      const videoWidth = videoInfo?.video?.width || 1920;
      const videoHeight = videoInfo?.video?.height || 1080;
      
      // Las dimensiones del preview son el tamaño del contenedor donde se muestra el video escalado
      const actualPreviewWidth = previewWidth || 960;
      const actualPreviewHeight = previewHeight || 540;
      
      // Calcular cómo el video se escala en la vista previa para mantener la proporción
      // El video usa maxWidth: 100% y maxHeight: auto, así que se escala para que quepa
      const videoAspectRatio = videoWidth / videoHeight;
      const previewAspectRatio = actualPreviewWidth / actualPreviewHeight;
      
      // Las dimensiones del preview pueden ser del contenedor o del video renderizado
      // Si coinciden con el aspect ratio del video, son las dimensiones renderizadas
      // Si no, son las dimensiones del contenedor y necesitamos calcular las renderizadas
      let renderedVideoWidth, renderedVideoHeight;
      const previewRatioMatch = Math.abs((actualPreviewWidth / actualPreviewHeight) - videoAspectRatio) < 0.01;
      
      if (previewRatioMatch) {
        // Las dimensiones ya coinciden con el aspect ratio del video, son las renderizadas
        renderedVideoWidth = actualPreviewWidth;
        renderedVideoHeight = actualPreviewHeight;
      } else {
        // Son las dimensiones del contenedor, calcular las dimensiones renderizadas
        if (videoAspectRatio > previewAspectRatio) {
          // Video es más ancho: se escala por el ancho disponible
          renderedVideoWidth = actualPreviewWidth;
          renderedVideoHeight = actualPreviewWidth / videoAspectRatio;
        } else {
          // Video es más alto: se escala por la altura disponible  
          renderedVideoHeight = actualPreviewHeight;
          renderedVideoWidth = actualPreviewHeight * videoAspectRatio;
        }
      }
      
      // ENFOQUE SIMPLIFICADO: ASS con ScaledBorderAndShadow escala automáticamente
      // Solo necesitamos convertir de preview a base ASS (1080px altura)
      const assBaseHeight = 1080;
      const previewToASSFactor = assBaseHeight / renderedVideoHeight;
      
      // Reducir mucho el tamaño - factor 0.4 para que quede más pequeño
      const assScaledFontSize = Math.max(10, Math.round(fontSize * previewToASSFactor * 0.4));
      const scaledPositionY = Math.round(positionY * previewToASSFactor * 0.4);
      const assScaleFactor = previewToASSFactor * 0.4;
      
      console.log(`📐 Video: ${videoWidth}x${videoHeight}, Preview: ${renderedVideoWidth.toFixed(0)}x${renderedVideoHeight.toFixed(0)}`);
      console.log(`📊 Factor: ${previewToASSFactor.toFixed(3)}x → reducido a 0.4x`);
      console.log(`📝 FontSize: ${fontSize}px → ${assScaledFontSize}px`);
      console.log(`📍 PositionY: ${positionY}px → ${scaledPositionY}px`);

      // Generar archivo ASS
      // Calcular padding escalado proporcional al fontSize
      // En el preview: padding vertical 8px, fontSize original
      // Mantener la misma proporción en ASS
      const paddingRatio = 8 / (fontSize || 24); // Ratio padding/fontSize del preview
      const scaledPadding = Math.round(assScaledFontSize * paddingRatio);
      
      const subtitlePath = path.join(tempDir, `subtitles_${projectId}.ass`);
      const subtitleContent = this.generateASS(
        normalizedSubtitles,
        subtitleColor,
        karaokeColor,
        backgroundColor,
        assScaledFontSize,
        fontFamily,
        scaledPositionY,
        scaledPadding,
        videoWidth,
        videoHeight,
        actualPreviewWidth,
        actualPreviewHeight
      );

      // Escribir archivo ASS
      fs.writeFileSync(subtitlePath, subtitleContent, 'utf8');
      console.log(`📝 Archivo de subtítulos creado: ${subtitlePath}`);

      // Preparar ruta de salida
      const outputDir = config.upload.outputDir;
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      let outputFilename = `export_${projectId}_${Date.now()}.mp4`;
      let outputPath = path.join(outputDir, outputFilename);

      // Acortar ruta si es muy larga (Windows)
      if (outputPath.length > 260) {
        const shortId = projectId.substring(0, 8);
        outputFilename = `exp_${shortId}.mp4`;
        outputPath = path.join(outputDir, outputFilename);
      }

      console.log(`🎬 Exportando video con calidad ${quality}...`);

      // positionY ya fue escalado arriba

      // Construir filtros de video
      const videoFilters = [];

      // Aplicar ajustes de video si existen - usar los mismos valores que en la vista previa
      if (brightness !== undefined && brightness !== 100) {
        videoFilters.push(`eq=brightness=${(brightness / 100).toFixed(2)}`);
      }
      if (contrast !== undefined && contrast !== 100) {
        videoFilters.push(`eq=contrast=${(contrast / 100).toFixed(2)}`);
      }
      if (saturation !== undefined && saturation !== 100) {
        videoFilters.push(`eq=saturation=${(saturation / 100).toFixed(2)}`);
      }

      // Combinar filtros de video con el filtro de subtítulos ASS
      let finalFilter = '';
      if (videoFilters.length > 0) {
        finalFilter = videoFilters.join(',');
      }

      // Agregar filtro de subtítulos ASS
      const escapedSubtitlePath = subtitlePath.replace(/\\/g, '/').replace(/:/g, '\\:');
      const subtitlesFilter = `subtitles='${escapedSubtitlePath}':force_style='MarginV=${scaledPositionY}'`;

      if (finalFilter) {
        finalFilter = `${finalFilter},${subtitlesFilter}`;
      } else {
        finalFilter = subtitlesFilter;
      }

      console.log(`🎬 Usando filtro ASS (subtitles) para renderizar con karaoke y bordes redondeados`);
      console.log(`📍 PositionY escalado: ${positionY}px → ${scaledPositionY}px desde abajo`);

      // Configurar calidad
      const qualitySettings = {
        low: { videoBitrate: '1000k', resolution: '854x480' },
        medium: { videoBitrate: '2500k', resolution: '1280x720' },
        high: { videoBitrate: '5000k', resolution: null }
      };
      const settings = qualitySettings[quality] || qualitySettings.high;

      // Ejecutar FFmpeg
      return new Promise((resolve, reject) => {
        const ffmpegCommand = ffmpeg(videoPath)
          .videoFilters(finalFilter)
          .videoCodec('libx264')
          .audioCodec('aac');

        if (settings.videoBitrate) {
          ffmpegCommand.videoBitrate(settings.videoBitrate);
        }
        if (settings.resolution) {
          ffmpegCommand.size(settings.resolution);
        }

        ffmpegCommand
          .on('progress', (progress) => {
            if (progress.percent) {
              console.log(`📊 Progreso: ${Math.round(progress.percent)}%`);
            }
          })
          .on('end', () => {
            console.log('✅ Video exportado exitosamente');
            resolve({
              success: true,
              outputPath,
              filename: outputFilename,
              downloadUrl: `/api/download/${projectId}/${outputFilename}`
            });
          })
          .on('error', (err) => {
            console.error('❌ Error en FFmpeg:', err);
            reject(new Error(`Error exportando video: ${err.message}`));
          })
          .save(outputPath);
      });
    } catch (error) {
      console.error('❌ Error exportando video:', error);
      throw new Error(`Error exportando video: ${error.message}`);
    }
  }

  /**
   * Convierte color hexadecimal a ASS (BGR sin alpha)
   */
  hexToASSColor(hex) {
    const hexColor = hex.replace('#', '');
    const r = parseInt(hexColor.substring(0, 2), 16);
    const g = parseInt(hexColor.substring(2, 4), 16);
    const b = parseInt(hexColor.substring(4, 6), 16);
    // ASS usa formato BGR
    return `&H${b.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${r.toString(16).padStart(2, '0')}&`;
  }

  /**
   * Convierte color rgba a ASS (BGR con alpha)
   */
  rgbaToASSColor(rgba) {
    const match = rgba.match(/rgba?\(([^)]+)\)/);
    if (!match) {
      if (rgba.startsWith('#')) {
        return this.hexToASSColor(rgba);
      }
      return '&H80000000&'; // Negro semi-transparente por defecto
    }

    const values = match[1].split(/[,\s]+/).map(v => parseFloat(v.trim()));
    const r = Math.round(values[0] || 0);
    const g = Math.round(values[1] || 0);
    const b = Math.round(values[2] || 0);
    const alpha = (values[3] !== undefined ? values[3] : 1) * 255;
    const alphaInverted = 255 - Math.round(alpha);

    return `&H${b.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${r.toString(16).padStart(2, '0')}${alphaInverted.toString(16).padStart(2, '0')}&`;
  }

  /**
   * Genera contenido ASS con efecto karaoke
   */
  generateASS(subtitles, subtitleColor = '#FFFFFF', karaokeColor = '#FFD700', backgroundColor = 'rgba(0, 0, 0, 0.5)', fontSize = 24, fontFamily = 'Arial', scaledPositionY = 20, scaledPadding = 8, videoWidth = 1920, videoHeight = 1080, previewWidth = 960, previewHeight = 540) {
    try {
      const assColor = this.hexToASSColor(subtitleColor);
      const assKaraokeColor = this.hexToASSColor(karaokeColor);
      const assBackgroundColor = this.rgbaToASSColor(backgroundColor);
      const cleanFontFamily = fontFamily.replace(/['"]/g, '').trim() || 'Arial';

      // BorderStyle 3 = caja opaca con fondo (sin borde negro)
      // Outline = 0 (sin borde), Shadow = 0 (sin sombra)
      // ScaledBorderAndShadow: yes - ASS escala automáticamente basándose en la resolución del video
      let assContent = `[Script Info]
Title: Subtítulos con Karaoke
ScriptType: v4.00+
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,${cleanFontFamily},${fontSize},${assKaraokeColor},${assColor},${assColor},${assBackgroundColor},0,0,0,0,100,100,0,0,3,0,0,2,10,10,${scaledPositionY},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

      // Generar eventos de subtítulos con karaoke
      subtitles.forEach((sub) => {
        const startTime = this.formatASSTime(sub.start);
        const endTime = this.formatASSTime(sub.end);

        if (sub.words && Array.isArray(sub.words) && sub.words.length > 0) {
          let dialogueText = `{\\2c${assColor}}`;
          sub.words.forEach((word, idx) => {
            const wordStart = word.start !== undefined ? word.start : sub.start;
            const wordEnd = word.end !== undefined ? word.end : (idx < sub.words.length - 1 ? sub.words[idx + 1].start : sub.end);
            const duration = (wordEnd - wordStart) * 100;
            const wordStartTime = this.formatASSTime(wordStart);
            const wordEndTime = this.formatASSTime(wordEnd);
            
            // EFECTO OPUS CLIP: Las letras crecen mientras cambian de color
            // \t() anima entre dos estados
            // \fscx y \fscy escalan horizontal y verticalmente (100 = tamaño normal, 120 = crece 20%)
            // \2c cambia el color secundario (el color que se muestra durante karaoke)
            const wordDuration = (wordEnd - wordStart) * 1000; // en centésimas
            dialogueText += `{\\k${Math.round(duration)}\\t(${Math.round(duration * 0)},${Math.round(duration)},\\fscx120\\fscy120\\2c${assKaraokeColor})}${word.word}`;
            if (idx < sub.words.length - 1) {
              dialogueText += ` {\\2c${assColor}\\fscx100\\fscy100}`;
            }
          });
          assContent += `Dialogue: 0,${startTime},${endTime},Default,,0,0,0,,${dialogueText}\n`;
        } else {
          const cleanText = String(sub.text || '').replace(/\r\n/g, '\\N').replace(/\r/g, '\\N').replace(/\n/g, '\\N');
          assContent += `Dialogue: 0,${startTime},${endTime},Default,,0,0,0,,${cleanText}\n`;
        }
      });

      return assContent;
    } catch (error) {
      console.error('❌ Error generando ASS:', error);
      throw new Error(`Error generando formato ASS: ${error.message}`);
    }
  }

  /**
   * Formatea tiempo para ASS (HH:MM:SS.CC)
   */
  formatASSTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    const centiseconds = Math.floor((seconds % 1) * 100);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`;
  }
}

export default new FFmpegService();

