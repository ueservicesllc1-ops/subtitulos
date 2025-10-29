/**
 * Model Validator Service
 * Valida y detecta modelos disponibles en OpenAI
 */

import OpenAI from 'openai';
import config from '../config/config.js';

class ModelValidatorService {
  constructor() {
    this.client = new OpenAI({
      apiKey: config.openai.apiKey
    });
    this.cachedModels = null;
  }

  /**
   * Lista todos los modelos disponibles en la cuenta
   */
  async listAvailableModels() {
    try {
      if (this.cachedModels) {
        return this.cachedModels;
      }

      const response = await this.client.models.list();
      this.cachedModels = response.data.map(model => ({
        id: model.id,
        created: model.created,
        owned_by: model.owned_by
      }));

      return this.cachedModels;
    } catch (error) {
      console.error('❌ Error listando modelos:', error.message);
      return [];
    }
  }

  /**
   * Verifica si un modelo específico está disponible
   */
  async isModelAvailable(modelName) {
    try {
      const models = await this.listAvailableModels();
      return models.some(m => m.id === modelName);
    } catch (error) {
      return false;
    }
  }

  /**
   * Obtiene el mejor modelo disponible para el copiloto
   */
  async getBestAvailableModel() {
    const preferredModels = [
      'gpt-5-nano',      // Si tienes acceso a beta
      'gpt-5',           // Futuro
      'gpt-4o',          // Actual recomendado
      'gpt-4o-mini',     // Económico
      'gpt-4-turbo',     // Anterior
      'gpt-4',           // Base
      'gpt-3.5-turbo'    // Fallback
    ];

    const availableModels = await this.listAvailableModels();
    
    for (const model of preferredModels) {
      if (availableModels.some(m => m.id === model)) {
        return model;
      }
    }

    // Fallback por defecto
    return 'gpt-4o';
  }

  /**
   * Valida el modelo configurado
   */
  async validateConfiguredModel() {
    const configuredModel = config.openai.model;
    const isAvailable = await this.isModelAvailable(configuredModel);

    if (!isAvailable) {
      console.warn(`⚠️ Modelo configurado "${configuredModel}" no disponible`);
      const bestModel = await this.getBestAvailableModel();
      console.log(`✅ Usando modelo alternativo: ${bestModel}`);
      return bestModel;
    }

    console.log(`✅ Modelo configurado "${configuredModel}" disponible`);
    return configuredModel;
  }

  /**
   * Test rápido del modelo
   */
  async testModel(modelName) {
    try {
      const response = await this.client.chat.completions.create({
        model: modelName,
        messages: [
          { role: 'user', content: 'Responde con "OK" si me entiendes.' }
        ],
        max_tokens: 10
      });

      return {
        success: true,
        model: modelName,
        response: response.choices[0].message.content
      };
    } catch (error) {
      return {
        success: false,
        model: modelName,
        error: error.message
      };
    }
  }

  /**
   * Obtiene información del modelo configurado
   */
  getModelInfo(modelName) {
    const modelInfo = {
      'gpt-5-nano': {
        name: 'GPT-5 Nano',
        description: 'Modelo de próxima generación (beta privada)',
        capabilities: ['chat', 'function-calling', 'vision'],
        contextWindow: '128K tokens (estimado)',
        pricing: 'TBD'
      },
      'gpt-4o': {
        name: 'GPT-4 Omni',
        description: 'Modelo multimodal más reciente disponible públicamente',
        capabilities: ['chat', 'function-calling', 'vision', 'audio'],
        contextWindow: '128K tokens',
        pricing: '$2.50/$10 por 1M tokens (input/output)'
      },
      'gpt-4o-mini': {
        name: 'GPT-4 Omni Mini',
        description: 'Versión económica de GPT-4o',
        capabilities: ['chat', 'function-calling', 'vision'],
        contextWindow: '128K tokens',
        pricing: '$0.15/$0.60 por 1M tokens (input/output)'
      },
      'o1-preview': {
        name: 'O1 Preview',
        description: 'Modelo de razonamiento avanzado',
        capabilities: ['reasoning', 'math', 'science'],
        contextWindow: '128K tokens',
        pricing: '$15/$60 por 1M tokens (input/output)',
        limitations: ['No function calling', 'No system messages']
      },
      'gpt-4-turbo': {
        name: 'GPT-4 Turbo',
        description: 'Anterior generación de GPT-4',
        capabilities: ['chat', 'function-calling', 'vision'],
        contextWindow: '128K tokens',
        pricing: '$10/$30 por 1M tokens (input/output)'
      }
    };

    return modelInfo[modelName] || {
      name: modelName,
      description: 'Modelo personalizado o no documentado',
      capabilities: ['Desconocido'],
      contextWindow: 'Desconocido',
      pricing: 'Desconocido'
    };
  }
}

export default new ModelValidatorService();

