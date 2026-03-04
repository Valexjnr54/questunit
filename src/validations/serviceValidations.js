const Joi = require("joi");
const addUserServiceValidation = Joi.object({
  serviceId: Joi.number().integer().required(),
  customPricing: Joi.object({
    hourlyRate: Joi.number().positive().optional(),
    dailyRate: Joi.number().positive().optional(),
    weeklyRate: Joi.number().positive().optional(),
    monthlyRate: Joi.number().positive().optional(),
  }).optional(),
  experience: Joi.number().integer().min(0).max(50).optional(),
  certification: Joi.array()
    .items(
      Joi.object({
        name: Joi.string().required(),
        issuer: Joi.string().required(),
        issueDate: Joi.date().max("now").required(),
        expiryDate: Joi.date().optional(),
        certificateUrl: Joi.string().uri().optional(),
      })
    )
    .optional(),
  portfolio: Joi.array()
    .items(
      Joi.object({
        title: Joi.string().required(),
        description: Joi.string().optional(),
        imageUrl: Joi.string().uri().optional(),
        projectUrl: Joi.string().uri().optional(),
        completedAt: Joi.date().max("now").optional(),
      })
    )
    .optional(),
  availability: Joi.object({
    monday: Joi.array()
      .items(Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/))
      .optional(),
    tuesday: Joi.array()
      .items(Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/))
      .optional(),
    wednesday: Joi.array()
      .items(Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/))
      .optional(),
    thursday: Joi.array()
      .items(Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/))
      .optional(),
    friday: Joi.array()
      .items(Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/))
      .optional(),
    saturday: Joi.array()
      .items(Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/))
      .optional(),
    sunday: Joi.array()
      .items(Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/))
      .optional(),
  }).optional(),
  serviceArea: Joi.object({
    radius: Joi.number().positive().optional(), 
    cities: Joi.array().items(Joi.string()).optional(),
    states: Joi.array().items(Joi.string()).optional(),
  }).optional(),
  description: Joi.string().max(1000).optional(),
});
const updateUserServiceValidation = Joi.object({
  customPricing: Joi.object({
    hourlyRate: Joi.number().positive().optional(),
    dailyRate: Joi.number().positive().optional(),
    weeklyRate: Joi.number().positive().optional(),
    monthlyRate: Joi.number().positive().optional(),
  }).optional(),
  experience: Joi.number().integer().min(0).max(50).optional(),
  certification: Joi.array()
    .items(
      Joi.object({
        name: Joi.string().required(),
        issuer: Joi.string().required(),
        issueDate: Joi.date().max("now").required(),
        expiryDate: Joi.date().optional(),
        certificateUrl: Joi.string().uri().optional(),
      })
    )
    .optional(),
  portfolio: Joi.array()
    .items(
      Joi.object({
        title: Joi.string().required(),
        description: Joi.string().optional(),
        imageUrl: Joi.string().uri().optional(),
        projectUrl: Joi.string().uri().optional(),
        completedAt: Joi.date().max("now").optional(),
      })
    )
    .optional(),
  availability: Joi.object({
    monday: Joi.array()
      .items(Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/))
      .optional(),
    tuesday: Joi.array()
      .items(Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/))
      .optional(),
    wednesday: Joi.array()
      .items(Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/))
      .optional(),
    thursday: Joi.array()
      .items(Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/))
      .optional(),
    friday: Joi.array()
      .items(Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/))
      .optional(),
    saturday: Joi.array()
      .items(Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/))
      .optional(),
    sunday: Joi.array()
      .items(Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/))
      .optional(),
  }).optional(),
  serviceArea: Joi.object({
    radius: Joi.number().positive().optional(), 
    cities: Joi.array().items(Joi.string()).optional(),
    states: Joi.array().items(Joi.string()).optional(),
  }).optional(),
  description: Joi.string().max(1000).optional(),
});

module.exports = {
  addUserServiceValidation,
  updateUserServiceValidation,
};
