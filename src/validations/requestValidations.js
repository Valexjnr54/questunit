const Joi = require("joi");
const createRequestValidation = Joi.object({
  serviceId: Joi.number().integer().required(),
  serviceTypeId: Joi.number().integer().optional(),
  scheduledAt: Joi.date().iso().required(),
  addressText: Joi.string().max(500).required(),
  lat: Joi.number().required(),
  lng: Joi.number().required(),
  config: Joi.object().optional(),
  estimatedPrice: Joi.number().positive().optional(),
  currency: Joi.string().default("NGN").optional(),
  specialInstructions: Joi.string().max(1000).optional(),
  emergencyContact: Joi.object({
    name: Joi.string().required(),
    phone: Joi.string().required(),
    relationship: Joi.string().optional(),
  }).optional(),
});
const updateRequestValidation = Joi.object({
  scheduledAt: Joi.date().iso().optional(),
  addressText: Joi.string().max(500).optional(),
  lat: Joi.number().optional(),
  lng: Joi.number().optional(),
  config: Joi.object().optional(),
  estimatedPrice: Joi.number().positive().optional(),
  specialInstructions: Joi.string().max(1000).optional(),
  emergencyContact: Joi.object({
    name: Joi.string().required(),
    phone: Joi.string().required(),
    relationship: Joi.string().optional(),
  }).optional(),
});
const cancelRequestValidation = Joi.object({
  reason: Joi.string().max(500).required(),
});
const completeRequestValidation = Joi.object({
  finalPrice: Joi.number().positive().optional(),
  notes: Joi.string().max(1000).optional(),
});

module.exports = {
  createRequestValidation,
  updateRequestValidation,
  cancelRequestValidation,
  completeRequestValidation,
};
