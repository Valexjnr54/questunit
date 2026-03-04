const Joi = require("joi");
const searchRenderersValidation = Joi.object({
  serviceId: Joi.number().integer().required(),
  lat: Joi.number().required(),
  lng: Joi.number().required(),
  radiusKm: Joi.number().positive().optional().default(5),
  scheduledAt: Joi.date().iso().optional(),
  page: Joi.number().integer().min(1).optional().default(1),
  limit: Joi.number().integer().min(1).max(100).optional().default(20),
});

module.exports = {
  searchRenderersValidation,
};
