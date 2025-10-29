/**
 * Models Routes
 * Endpoints para verificar y gestionar modelos de OpenAI
 */

import express from 'express';
import modelValidator from '../services/model-validator.service.js';
import config from '../config/config.js';

const router = express.Router();

/**
 * GET /api/models/available
 * Lista todos los modelos disponibles en tu cuenta
 */
router.get('/available', async (req, res) => {
  try {
    const models = await modelValidator.listAvailableModels();
    
    res.json({
      success: true,
      total: models.length,
      models: models,
      configured: config.openai.model
    });
  } catch (error) {
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
});

/**
 * GET /api/models/current
 * Obtiene información del modelo configurado
 */
router.get('/current', async (req, res) => {
  try {
    const currentModel = config.openai.model;
    const isAvailable = await modelValidator.isModelAvailable(currentModel);
    const info = modelValidator.getModelInfo(currentModel);

    res.json({
      success: true,
      model: currentModel,
      available: isAvailable,
      info: info
    });
  } catch (error) {
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
});

/**
 * POST /api/models/test
 * Prueba un modelo específico
 */
router.post('/test', async (req, res) => {
  try {
    const { model } = req.body;
    
    if (!model) {
      return res.status(400).json({
        error: true,
        message: 'El parámetro "model" es requerido'
      });
    }

    const result = await modelValidator.testModel(model);

    res.json({
      success: result.success,
      ...result
    });
  } catch (error) {
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
});

/**
 * GET /api/models/best
 * Obtiene el mejor modelo disponible automáticamente
 */
router.get('/best', async (req, res) => {
  try {
    const bestModel = await modelValidator.getBestAvailableModel();
    const info = modelValidator.getModelInfo(bestModel);

    res.json({
      success: true,
      model: bestModel,
      info: info,
      recommendation: 'Este es el mejor modelo disponible en tu cuenta'
    });
  } catch (error) {
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
});

/**
 * GET /api/models/validate
 * Valida el modelo configurado
 */
router.get('/validate', async (req, res) => {
  try {
    const validatedModel = await modelValidator.validateConfiguredModel();
    const info = modelValidator.getModelInfo(validatedModel);

    res.json({
      success: true,
      configured: config.openai.model,
      validated: validatedModel,
      changed: config.openai.model !== validatedModel,
      info: info
    });
  } catch (error) {
    res.status(500).json({
      error: true,
      message: error.message
    });
  }
});

export default router;

