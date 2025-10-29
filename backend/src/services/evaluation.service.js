/**
 * Evaluation Service
 * Sistema de evaluación para mejorar la calidad de los cortes de video
 * https://platform.openai.com/docs/guides/evaluation-getting-started
 * https://platform.openai.com/docs/guides/evals
 */

import OpenAI from 'openai';
import fs from 'fs';
import path from 'path';
import config from '../config/config.js';

class EvaluationService {
  constructor() {
    this.client = new OpenAI({
      apiKey: config.openai.apiKey
    });
    
    // Almacenar evaluaciones para aprendizaje
    this.evaluationsHistory = [];
  }

  /**
   * Evalúa la calidad de los cortes realizados por la IA
   * @param {Object} editingScript - Script de edición aplicado
   * @param {Object} originalVideo - Info del video original
   * @param {Object} editedVideo - Info del video editado
   * @returns {Promise<Object>} Evaluación detallada
   */
  async evaluateCuts(editingScript, originalVideo, editedVideo) {
    try {
      console.log('📊 Evaluando calidad de los cortes...');
      
      const evaluation = {
        timestamp: new Date().toISOString(),
        originalDuration: originalVideo.duration,
        editedDuration: editedVideo.duration,
        reductionPercentage: ((originalVideo.duration - editedVideo.duration) / originalVideo.duration * 100).toFixed(2),
        cutsApplied: editingScript.cuts?.length || 0,
        metrics: {},
        score: 0,
        recommendations: []
      };

      // Métricas de evaluación
      evaluation.metrics = {
        // 1. Eficiencia de cortes
        cutEfficiency: this.evaluateCutEfficiency(editingScript.cuts, originalVideo.duration),
        
        // 2. Coherencia del contenido
        contentCoherence: await this.evaluateContentCoherence(editingScript, originalVideo),
        
        // 3. Calidad de transiciones
        transitionQuality: this.evaluateTransitions(editingScript.transitions),
        
        // 4. Preservación de información importante
        informationPreservation: this.evaluateInformationPreservation(editingScript),
        
        // 5. Fluidez del resultado
        fluidity: this.evaluateFluidity(editingScript.cuts)
      };

      // Calcular score general (0-100)
      const weights = {
        cutEfficiency: 0.25,
        contentCoherence: 0.30,
        transitionQuality: 0.15,
        informationPreservation: 0.20,
        fluidity: 0.10
      };

      evaluation.score = Object.entries(evaluation.metrics).reduce((total, [key, value]) => {
        return total + (value * weights[key]);
      }, 0);

      // Generar recomendaciones
      evaluation.recommendations = this.generateRecommendations(evaluation.metrics);

      // Guardar evaluación
      this.saveEvaluation(evaluation);

      console.log(`✅ Evaluación completada: ${evaluation.score.toFixed(2)}/100`);
      
      return evaluation;
    } catch (error) {
      console.error('❌ Error en evaluación:', error.message);
      throw error;
    }
  }

  /**
   * Evalúa la eficiencia de los cortes (cuánto se redujo sin perder contenido)
   */
  evaluateCutEfficiency(cuts, originalDuration) {
    if (!cuts || cuts.length === 0) return 50; // Neutral si no hay cortes
    
    const totalCutTime = cuts.reduce((sum, cut) => sum + (cut.end - cut.start), 0);
    const reductionRatio = totalCutTime / originalDuration;
    
    // Óptimo: 20-40% de reducción
    if (reductionRatio >= 0.2 && reductionRatio <= 0.4) return 100;
    if (reductionRatio > 0.4 && reductionRatio <= 0.6) return 80; // Buena reducción
    if (reductionRatio < 0.2) return 60; // Poco agresivo
    if (reductionRatio > 0.6) return 40; // Demasiado agresivo
    
    return 50;
  }

  /**
   * Evalúa la coherencia del contenido usando GPT-4
   */
  async evaluateContentCoherence(editingScript, originalVideo) {
    try {
      // Crear resumen de los cortes
      const cutsDescription = editingScript.cuts?.map((cut, i) => 
        `Corte ${i + 1}: ${cut.start}s - ${cut.end}s (${cut.reason || 'sin razón'})`
      ).join('\n') || 'Sin cortes';

      const prompt = `Como experto en edición de video, evalúa la coherencia de los siguientes cortes:

DURACIÓN ORIGINAL: ${originalVideo.duration}s
CORTES REALIZADOS:
${cutsDescription}

Evalúa (0-100):
1. ¿Los cortes mantienen la narrativa coherente?
2. ¿Se preserva el mensaje principal?
3. ¿Las transiciones entre segmentos tienen sentido?

Responde SOLO con un número entre 0 y 100.`;

      const response = await this.client.chat.completions.create({
        model: config.openai.model,  // gpt-5-nano
        messages: [
          { role: 'system', content: 'Eres un evaluador experto de edición de video. Respondes solo con números.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3,
        max_tokens: 10
      });

      const score = parseInt(response.choices[0].message.content.trim()) || 50;
      return Math.max(0, Math.min(100, score));
    } catch (error) {
      console.warn('⚠️ Error evaluando coherencia, usando score por defecto:', error.message);
      return 70; // Score por defecto si falla
    }
  }

  /**
   * Evalúa la calidad de las transiciones
   */
  evaluateTransitions(transitions) {
    if (!transitions || transitions.length === 0) return 70; // Neutral
    
    // Verificar que las transiciones sean apropiadas
    const appropriateTransitions = transitions.filter(t => 
      t.duration >= 0.3 && t.duration <= 1.0 && // Duración apropiada
      ['fade', 'dissolve', 'wipeleft', 'wiperight'].includes(t.type)
    );
    
    const ratio = appropriateTransitions.length / transitions.length;
    return ratio * 100;
  }

  /**
   * Evalúa si se preservó información importante
   */
  evaluateInformationPreservation(editingScript) {
    const cuts = editingScript.cuts || [];
    const preservedSegments = cuts.filter(cut => 
      cut.importance && cut.importance >= 7 // Importancia alta
    );
    
    if (cuts.length === 0) return 100; // Sin cortes, todo preservado
    
    // Si se mantuvieron los segmentos importantes
    const preservationRatio = preservedSegments.length / cuts.length;
    return preservationRatio * 100;
  }

  /**
   * Evalúa la fluidez del resultado
   */
  evaluateFluidity(cuts) {
    if (!cuts || cuts.length === 0) return 100;
    
    // Verificar que no haya cortes muy bruscos (< 2 segundos entre cortes)
    let abruptCuts = 0;
    for (let i = 1; i < cuts.length; i++) {
      const gap = cuts[i].start - cuts[i-1].end;
      if (gap < 2) abruptCuts++;
    }
    
    const fluidityRatio = 1 - (abruptCuts / cuts.length);
    return fluidityRatio * 100;
  }

  /**
   * Genera recomendaciones basadas en las métricas
   */
  generateRecommendations(metrics) {
    const recommendations = [];

    if (metrics.cutEfficiency < 60) {
      recommendations.push({
        type: 'cut_efficiency',
        severity: 'medium',
        message: 'Los cortes podrían ser más agresivos. Considera eliminar más pausas largas.',
        suggestion: 'Ajusta el parámetro silenceThreshold a -35 dB para detectar más silencios.'
      });
    }

    if (metrics.contentCoherence < 70) {
      recommendations.push({
        type: 'content_coherence',
        severity: 'high',
        message: 'La coherencia del contenido se ve afectada por los cortes.',
        suggestion: 'Aumenta minClipDuration a 5 segundos para preservar más contexto.'
      });
    }

    if (metrics.transitionQuality < 80) {
      recommendations.push({
        type: 'transition_quality',
        severity: 'low',
        message: 'Las transiciones podrían mejorarse.',
        suggestion: 'Usa transiciones más suaves como "dissolve" en lugar de cortes directos.'
      });
    }

    if (metrics.informationPreservation < 75) {
      recommendations.push({
        type: 'information_preservation',
        severity: 'high',
        message: 'Se está perdiendo información importante en los cortes.',
        suggestion: 'Revisa el análisis de GPT-4 y asegúrate de mantener segmentos con importance >= 7.'
      });
    }

    if (metrics.fluidity < 80) {
      recommendations.push({
        type: 'fluidity',
        severity: 'medium',
        message: 'Hay cortes muy cercanos que afectan la fluidez.',
        suggestion: 'Deja al menos 3 segundos entre cortes consecutivos.'
      });
    }

    return recommendations;
  }

  /**
   * Guarda la evaluación para análisis posterior
   */
  saveEvaluation(evaluation) {
    this.evaluationsHistory.push(evaluation);
    
    // Guardar en archivo para persistencia
    const evaluationsFile = path.join(config.upload.outputDir, 'evaluations.json');
    
    let allEvaluations = [];
    if (fs.existsSync(evaluationsFile)) {
      const data = fs.readFileSync(evaluationsFile, 'utf8');
      allEvaluations = JSON.parse(data);
    }
    
    allEvaluations.push(evaluation);
    
    // Mantener solo las últimas 100 evaluaciones
    if (allEvaluations.length > 100) {
      allEvaluations = allEvaluations.slice(-100);
    }
    
    fs.writeFileSync(evaluationsFile, JSON.stringify(allEvaluations, null, 2));
    console.log(`💾 Evaluación guardada en ${evaluationsFile}`);
  }

  /**
   * Obtiene estadísticas de todas las evaluaciones
   */
  getEvaluationStats() {
    const evaluationsFile = path.join(config.upload.outputDir, 'evaluations.json');
    
    if (!fs.existsSync(evaluationsFile)) {
      return {
        totalEvaluations: 0,
        averageScore: 0,
        trends: {}
      };
    }
    
    const allEvaluations = JSON.parse(fs.readFileSync(evaluationsFile, 'utf8'));
    
    const stats = {
      totalEvaluations: allEvaluations.length,
      averageScore: allEvaluations.reduce((sum, e) => sum + e.score, 0) / allEvaluations.length,
      averageReduction: allEvaluations.reduce((sum, e) => sum + parseFloat(e.reductionPercentage), 0) / allEvaluations.length,
      averageMetrics: {
        cutEfficiency: allEvaluations.reduce((sum, e) => sum + e.metrics.cutEfficiency, 0) / allEvaluations.length,
        contentCoherence: allEvaluations.reduce((sum, e) => sum + e.metrics.contentCoherence, 0) / allEvaluations.length,
        transitionQuality: allEvaluations.reduce((sum, e) => sum + e.metrics.transitionQuality, 0) / allEvaluations.length,
        informationPreservation: allEvaluations.reduce((sum, e) => sum + e.metrics.informationPreservation, 0) / allEvaluations.length,
        fluidity: allEvaluations.reduce((sum, e) => sum + e.metrics.fluidity, 0) / allEvaluations.length
      },
      recentTrend: this.calculateTrend(allEvaluations.slice(-10))
    };
    
    return stats;
  }

  /**
   * Calcula tendencia de mejora
   */
  calculateTrend(recentEvals) {
    if (recentEvals.length < 2) return 'insufficient_data';
    
    const first = recentEvals[0].score;
    const last = recentEvals[recentEvals.length - 1].score;
    
    const change = last - first;
    
    if (change > 5) return 'improving';
    if (change < -5) return 'declining';
    return 'stable';
  }

  /**
   * Obtiene recomendaciones optimizadas basadas en historial
   */
  getOptimizedSettings() {
    const stats = this.getEvaluationStats();
    
    if (stats.totalEvaluations < 5) {
      return {
        message: 'Insuficientes evaluaciones para optimizar. Continúa procesando videos.',
        settings: null
      };
    }
    
    const optimized = {
      silenceThreshold: -30,
      silenceDuration: 2.0,
      minClipDuration: 3
    };
    
    // Ajustar basado en métricas
    if (stats.averageMetrics.cutEfficiency < 60) {
      optimized.silenceThreshold = -35; // Más agresivo
      optimized.silenceDuration = 1.5;
    }
    
    if (stats.averageMetrics.contentCoherence < 70) {
      optimized.minClipDuration = 5; // Clips más largos
    }
    
    if (stats.averageMetrics.fluidity < 80) {
      optimized.minClipDuration = 4; // Más espacio entre cortes
    }
    
    return {
      message: 'Configuración optimizada basada en evaluaciones previas',
      settings: optimized,
      basedOn: `${stats.totalEvaluations} evaluaciones`,
      averageScore: stats.averageScore.toFixed(2)
    };
  }
}

export default new EvaluationService();

