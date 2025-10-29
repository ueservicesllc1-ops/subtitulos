/**
 * OpenAI Service
 * Integración con OpenAI API para GPT-4 (análisis de video)
 */

import OpenAI from 'openai';
import fs from 'fs';
import config from '../config/config.js';

class OpenAIService {
  constructor() {
    this.client = new OpenAI({
      apiKey: config.openai.apiKey
    });
  }

  /**
   * Analiza el video usando GPT-4 para determinar cortes, transiciones y mejoras
   * @param {Object} videoInfo - Información del video (duración, metadata, silencios, etc)
   * @returns {Promise<Object>} Recomendaciones de edición
   */
  async analyzeVideoForEditing(videoInfo) {
    try {
      console.log('🤖 Analizando video con GPT-4...');
      
      const { duration, silences, metadata } = videoInfo;

      // Preparar contexto para GPT-4
      const silencesText = silences?.map((s, i) => 
        `Silencio ${i + 1}: ${s.start.toFixed(2)}s - ${s.end.toFixed(2)}s (${s.duration.toFixed(2)}s)`
      ).join('\n') || 'Sin silencios detectados';

      const prompt = `Eres un editor de video experto. Analiza esta información de un video de ${duration} segundos.

SILENCIOS DETECTADOS:
${silencesText}

TAREA:
1. Identifica los SEGMENTOS donde hay contenido continuo (sin silencios)
2. Sugiere CORTES para eliminar pausas largas o contenido redundante
3. Recomienda TRANSICIONES apropiadas entre segmentos
4. Sugiere EFECTOS visuales que mejoren la presentación
5. Identifica momentos clave para mejorar

Responde en formato JSON con esta estructura:
{
  "segments": [
    {
      "start": tiempo_inicio_en_segundos,
      "end": tiempo_fin_en_segundos,
      "keep": true/false,
      "reason": "razón para mantener o eliminar",
      "importance": número_del_1_al_10
    }
  ],
  "transitions": [
    {
      "position": tiempo_en_segundos,
      "type": "fade|dissolve|wipe",
      "duration": duración_en_segundos
    }
  ],
  "effects": [
    {
      "start": tiempo_inicio,
      "end": tiempo_fin,
      "type": "zoom|highlight|slowmotion|speedup",
      "intensity": número_del_0_al_1
    }
  ],
  "colorCorrection": {
    "brightness": valor_entre_-1_y_1,
    "contrast": valor_entre_0.5_y_2,
    "saturation": valor_entre_0.5_y_2
  },
  "summary": "resumen_de_las_recomendaciones"
}`;

      // Usar Chat Completions API según docs oficiales
      // https://platform.openai.com/docs/guides/text
      // https://platform.openai.com/docs/guides/structured-outputs
      const response = await this.client.chat.completions.create({
        model: config.openai.model,
        messages: [
          {
            role: 'system',
            content: 'Eres un editor de video profesional experto en crear contenido atractivo y dinámico. Respondes siempre en formato JSON válido.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        response_format: { type: 'json_object' },
        temperature: 0.7,
        max_tokens: 4000 // Limitar tokens para controlar costos
      });

      const analysis = JSON.parse(response.choices[0].message.content);
      console.log('✅ Análisis de video completado');
      console.log(`📊 Segmentos identificados: ${analysis.segments?.length || 0}`);
      console.log(`🎬 Transiciones sugeridas: ${analysis.transitions?.length || 0}`);
      console.log(`✨ Efectos recomendados: ${analysis.effects?.length || 0}`);

      return analysis;
    } catch (error) {
      console.error('❌ Error analizando video:', error.message);
      throw new Error(`Error en GPT-4 API: ${error.message}`);
    }
  }

  /**
   * Genera un script de edición optimizado
   * @param {Object} analysis - Análisis de GPT-4
   * @returns {Object} Script de edición detallado
   */
  generateEditingScript(analysis) {
    const script = {
      cuts: [],
      transitions: analysis.transitions || [],
      effects: analysis.effects || [],
      colorCorrection: analysis.colorCorrection || {
        brightness: 0,
        contrast: 1.0,
        saturation: 1.0
      }
    };

    // Procesar segmentos para generar cortes
    if (analysis.segments) {
      const keepSegments = analysis.segments
        .filter(seg => seg.keep && seg.importance >= 5)
        .sort((a, b) => a.start - b.start);

      script.cuts = keepSegments.map(seg => ({
        start: seg.start,
        end: seg.end,
        reason: seg.reason,
        importance: seg.importance
      }));
    }

    return script;
  }

  /**
   * Formatea tiempo en segundos a formato legible
   */
  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
}

export default new OpenAIService();

