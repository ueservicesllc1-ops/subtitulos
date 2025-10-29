/**
 * Image Service
 * Generación de thumbnails e imágenes usando DALL-E 3
 * https://platform.openai.com/docs/guides/image-generation
 */

import OpenAI from 'openai';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import config from '../config/config.js';
import https from 'https';

class ImageService {
  constructor() {
    this.client = new OpenAI({
      apiKey: config.openai.apiKey
    });
  }

  /**
   * Genera un thumbnail para el video usando DALL-E 3
   * @param {Object} videoInfo - Información del video (título, descripción, análisis)
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Object>} Ruta del thumbnail generado
   */
  async generateThumbnail(videoInfo, projectId) {
    try {
      console.log('🎨 Generando thumbnail con DALL-E 3...');
      
      const { title, description, analysis } = videoInfo;
      
      // Crear prompt basado en el contenido del video
      const prompt = this.createThumbnailPrompt(title, description, analysis);
      
      console.log(`📝 Prompt: ${prompt.substring(0, 100)}...`);

      // Generar imagen con DALL-E 3
      // https://platform.openai.com/docs/guides/image-generation?image-generation-model=gpt-image-1
      const response = await this.client.images.generate({
        model: 'dall-e-3',
        prompt: prompt,
        n: 1,
        size: '1792x1024', // Formato 16:9 ideal para YouTube/videos
        quality: 'hd',
        style: 'vivid' // 'vivid' para colores vibrantes o 'natural' para realista
      });

      const imageUrl = response.data[0].url;
      console.log(`✅ Imagen generada: ${imageUrl}`);

      // Descargar y guardar la imagen
      const thumbnailPath = await this.downloadImage(imageUrl, projectId);
      
      return {
        success: true,
        thumbnailPath,
        imageUrl,
        revised_prompt: response.data[0].revised_prompt,
        size: '1792x1024'
      };
    } catch (error) {
      console.error('❌ Error generando thumbnail:', error.message);
      
      // Manejo de errores específicos
      if (error.code === 'content_policy_violation') {
        throw new Error('El contenido viola las políticas de OpenAI. Intenta con otro video.');
      } else if (error.code === 'billing_hard_limit_reached') {
        throw new Error('Límite de facturación alcanzado. Verifica tu cuenta de OpenAI.');
      }
      
      throw new Error(`Error en DALL-E: ${error.message}`);
    }
  }

  /**
   * Genera múltiples variaciones de thumbnail
   * @param {string} originalImagePath - Ruta de la imagen original
   * @param {number} count - Número de variaciones (1-10)
   * @returns {Promise<Array>} Array de rutas de variaciones
   */
  async generateThumbnailVariations(originalImagePath, count = 3) {
    try {
      console.log(`🎨 Generando ${count} variaciones del thumbnail...`);
      
      // Leer la imagen original
      const imageBuffer = fs.readFileSync(originalImagePath);
      
      // Crear un File object para la API
      const imageFile = new File([imageBuffer], 'thumbnail.png', { type: 'image/png' });

      // Generar variaciones
      const response = await this.client.images.createVariation({
        image: imageFile,
        n: Math.min(count, 10), // Máximo 10 variaciones
        size: '1024x1024'
      });

      const variations = [];
      for (let i = 0; i < response.data.length; i++) {
        const imageUrl = response.data[i].url;
        const projectId = `var_${uuidv4()}`;
        const varPath = await this.downloadImage(imageUrl, projectId);
        variations.push(varPath);
      }

      console.log(`✅ ${variations.length} variaciones generadas`);
      
      return variations;
    } catch (error) {
      console.error('❌ Error generando variaciones:', error.message);
      throw new Error(`Error en variaciones: ${error.message}`);
    }
  }

  /**
   * Edita una imagen existente (requiere imagen con transparencia)
   * @param {string} imagePath - Ruta de la imagen a editar
   * @param {string} prompt - Descripción de los cambios
   * @returns {Promise<Object>} Imagen editada
   */
  async editImage(imagePath, prompt) {
    try {
      console.log('✏️ Editando imagen con DALL-E...');
      
      const imageBuffer = fs.readFileSync(imagePath);
      const imageFile = new File([imageBuffer], 'image.png', { type: 'image/png' });

      const response = await this.client.images.edit({
        image: imageFile,
        prompt: prompt,
        n: 1,
        size: '1024x1024'
      });

      const editedUrl = response.data[0].url;
      const projectId = `edit_${uuidv4()}`;
      const editedPath = await this.downloadImage(editedUrl, projectId);

      console.log('✅ Imagen editada exitosamente');
      
      return {
        success: true,
        editedPath,
        imageUrl: editedUrl
      };
    } catch (error) {
      console.error('❌ Error editando imagen:', error.message);
      throw new Error(`Error en edición: ${error.message}`);
    }
  }

  /**
   * Crea un prompt optimizado para thumbnail de video
   */
  createThumbnailPrompt(title, description, analysis) {
    // Extraer keywords del análisis si existe
    const keywords = analysis?.summary 
      ? this.extractKeywords(analysis.summary)
      : [];

    // Crear prompt estructurado
    let prompt = `Create a professional, eye-catching YouTube-style thumbnail for a video`;
    
    if (title) {
      prompt += ` titled "${title}"`;
    }
    
    if (description) {
      prompt += `. The video is about: ${description.substring(0, 150)}`;
    }
    
    if (keywords.length > 0) {
      prompt += `. Key elements: ${keywords.slice(0, 5).join(', ')}`;
    }
    
    prompt += `. Style: vibrant colors, dynamic composition, professional lighting, high contrast, modern design. Include bold text overlay space. 16:9 aspect ratio.`;
    
    // Limitar a 4000 caracteres (límite de DALL-E)
    return prompt.substring(0, 4000);
  }

  /**
   * Extrae keywords relevantes de un texto
   */
  extractKeywords(text) {
    // Palabras comunes a ignorar
    const stopWords = ['el', 'la', 'de', 'que', 'y', 'a', 'en', 'un', 'ser', 'se', 'no', 'haber', 'por', 'con', 'su', 'para', 'como', 'estar', 'tener', 'le', 'lo', 'todo', 'pero', 'más', 'hacer', 'o', 'poder', 'decir', 'este', 'ir', 'otro', 'ese', 'la', 'si', 'me', 'ya', 'ver', 'porque', 'dar', 'cuando', 'él', 'muy', 'sin', 'vez', 'mucho', 'saber', 'qué', 'sobre', 'mi', 'alguno', 'mismo', 'yo', 'también', 'hasta', 'año', 'dos', 'querer', 'entre', 'así', 'primero', 'desde', 'grande', 'eso', 'ni', 'nos', 'llegar', 'pasar', 'tiempo', 'ella', 'sí', 'día', 'uno', 'bien', 'poco', 'deber', 'entonces', 'poner', 'cosa', 'tanto', 'hombre', 'parecer', 'nuestro', 'tan', 'donde', 'ahora', 'parte', 'después', 'vida', 'quedar', 'siempre', 'creer', 'hablar', 'llevar', 'dejar', 'nada', 'cada', 'seguir', 'menos', 'nuevo', 'encontrar', 'algo', 'solo', 'decir', 'trabajo', 'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at', 'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she', 'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their'];
    
    const words = text
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 3 && !stopWords.includes(word));
    
    // Contar frecuencias
    const frequency = {};
    words.forEach(word => {
      frequency[word] = (frequency[word] || 0) + 1;
    });
    
    // Ordenar por frecuencia y retornar top keywords
    return Object.entries(frequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([word]) => word);
  }

  /**
   * Descarga una imagen desde una URL y la guarda localmente
   */
  async downloadImage(imageUrl, projectId) {
    return new Promise((resolve, reject) => {
      const filename = `thumbnail_${projectId}_${Date.now()}.png`;
      const outputPath = path.join(config.upload.outputDir, filename);
      const file = fs.createWriteStream(outputPath);

      https.get(imageUrl, (response) => {
        response.pipe(file);
        
        file.on('finish', () => {
          file.close();
          console.log(`💾 Thumbnail guardado: ${filename}`);
          resolve(outputPath);
        });
      }).on('error', (err) => {
        fs.unlink(outputPath, () => {});
        reject(new Error(`Error descargando imagen: ${err.message}`));
      });
    });
  }

  /**
   * Genera un thumbnail a partir de un frame del video
   * (Alternativa sin usar IA)
   */
  async extractVideoFrame(videoPath, timestamp = 5) {
    try {
      console.log(`📸 Extrayendo frame del video en ${timestamp}s...`);
      
      const ffmpeg = (await import('fluent-ffmpeg')).default;
      const projectId = uuidv4();
      const outputPath = path.join(config.upload.outputDir, `frame_${projectId}.png`);

      return new Promise((resolve, reject) => {
        ffmpeg(videoPath)
          .screenshots({
            timestamps: [timestamp],
            filename: `frame_${projectId}.png`,
            folder: config.upload.outputDir,
            size: '1920x1080'
          })
          .on('end', () => {
            console.log('✅ Frame extraído exitosamente');
            resolve(outputPath);
          })
          .on('error', (err) => {
            reject(new Error(`Error extrayendo frame: ${err.message}`));
          });
      });
    } catch (error) {
      throw new Error(`Error en extracción de frame: ${error.message}`);
    }
  }
}

export default new ImageService();

