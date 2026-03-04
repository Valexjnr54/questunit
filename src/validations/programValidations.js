const Joi = require("joi");

const createProgramValidation = Joi.object({
  title: Joi.string().required().max(150),
  description: Joi.string().optional().allow("").max(1000),
  isActive: Joi.boolean().default(true),
  order: Joi.number().integer().min(0).default(0),
});

const updateProgramValidation = Joi.object({
  title: Joi.string().max(150),
  description: Joi.string().allow("").max(1000),
  isActive: Joi.boolean(),
  order: Joi.number().integer().min(0),
});

const createStageValidation = Joi.object({
  programId: Joi.number().integer().required(),
  title: Joi.string().required().max(200),
  shortTitle: Joi.string().optional().allow("").max(100),
  order: Joi.number().integer().min(0).default(0),
  isActive: Joi.boolean().default(true),
});

const updateStageValidation = Joi.object({
  title: Joi.string().max(200),
  shortTitle: Joi.string().allow("").max(100),
  order: Joi.number().integer().min(0),
  isActive: Joi.boolean(),
});

const createVideoValidation = Joi.object({
  stageId: Joi.number().integer().required(),
  title: Joi.string().required().max(255),
  youtubeUrl: Joi.string().uri().required(),
  category: Joi.string().optional().allow("").max(100),
  level: Joi.string().optional().allow("").max(100),
  difficulty: Joi.string().optional().allow("").max(100),
  equipment: Joi.string().optional().allow("").max(255),
  duration: Joi.string().optional().allow("").max(50),
  order: Joi.number().integer().min(0).default(0),
  isActive: Joi.boolean().default(true),
});

const updateVideoValidation = Joi.object({
  title: Joi.string().max(255),
  youtubeUrl: Joi.string().uri(),
  category: Joi.string().allow("").max(100),
  level: Joi.string().allow("").max(100),
  difficulty: Joi.string().allow("").max(100),
  equipment: Joi.string().allow("").max(255),
  duration: Joi.string().allow("").max(50),
  order: Joi.number().integer().min(0),
  isActive: Joi.boolean(),
});

module.exports = {
  createProgramValidation,
  updateProgramValidation,
  createStageValidation,
  updateStageValidation,
  createVideoValidation,
  updateVideoValidation,
};
