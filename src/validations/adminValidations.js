const Joi = require("joi");
const approveRendererValidation = Joi.object({
  notes: Joi.string().optional().max(500),
  hourlyRate: Joi.number().positive().optional(),
  availability: Joi.object().optional(),
});

const rejectRendererValidation = Joi.object({
  reason: Joi.string().required().max(500),
  notes: Joi.string().optional().max(500),
});
const createServiceValidation = Joi.object({
  name: Joi.string().required().max(100),
  description: Joi.string().required().max(1000),
  category: Joi.string().required().max(50),
  basePrice: Joi.number().positive().required(),
  estimatedDuration: Joi.number().integer().positive().optional(),
  requirements: Joi.object().optional(),
  status: Joi.string()
    .valid("active", "inactive", "pending", "suspended")
    .default("active"),
});

const updateServiceValidation = Joi.object({
  name: Joi.string().max(100),
  description: Joi.string().max(1000),
  category: Joi.string().max(50),
  basePrice: Joi.number().positive(),
  estimatedDuration: Joi.number().integer().positive(),
  requirements: Joi.object(),
  status: Joi.string().valid("active", "inactive", "pending", "suspended"),
});

const createServiceTypeValidation = Joi.object({
  serviceId: Joi.number().integer().positive().required(),
  name: Joi.string().required().max(100),
  description: Joi.string().optional().max(500),
  basePrice: Joi.number().positive().required(),
  estimatedDuration: Joi.number().integer().positive().optional(),
  requirements: Joi.object().optional(),
});

const updateServiceTypeValidation = Joi.object({
  serviceId: Joi.number().integer().positive(),
  name: Joi.string().max(100),
  description: Joi.string().max(500),
  basePrice: Joi.number().positive(),
  estimatedDuration: Joi.number().integer().positive(),
  requirements: Joi.object(),
});
const createToolValidation = Joi.object({
  name: Joi.string().required().max(100),
  description: Joi.string().required().max(1000),
  category: Joi.string().required().max(50),
  basePrice: Joi.number().positive().optional(),
  requirements: Joi.object().optional(),
  status: Joi.string()
    .valid("active", "inactive", "rented", "maintenance")
    .default("active"),
});

const updateToolValidation = Joi.object({
  name: Joi.string().max(100),
  description: Joi.string().max(1000),
  category: Joi.string().max(50),
  basePrice: Joi.number().positive(),
  requirements: Joi.object(),
  status: Joi.string().valid("active", "inactive", "rented", "maintenance"),
});
const updateUserStatusValidation = Joi.object({
  status: Joi.string()
    .valid("active", "pending", "suspended", "banned")
    .required(),
  reason: Joi.string().optional().max(500),
});

module.exports = {
  approveRendererValidation,
  rejectRendererValidation,
  createServiceValidation,
  updateServiceValidation,
  createServiceTypeValidation,
  updateServiceTypeValidation,
  createToolValidation,
  updateToolValidation,
  updateUserStatusValidation,
};
