const Joi = require("joi");

const createSafetyReportValidation = Joi.object({
  category: Joi.string().optional(),
  message: Joi.string().min(10).max(1000).required(),
  severity: Joi.string()
    .valid("low", "medium", "high", "critical")
    .optional(),
  location: Joi.object({
    lat: Joi.number().optional(),
    lng: Joi.number().optional(),
    address: Joi.string().optional(),
  }).optional(),
});

const getSafetyReportsValidation = Joi.object({
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
  status: Joi.string()
    .valid("pending", "reviewed", "resolved", "escalated")
    .optional(),
  severity: Joi.string()
    .valid("low", "medium", "high", "critical")
    .optional(),
});

const createTrustedContactValidation = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  phone: Joi.string()
    .pattern(/^[+]?[0-9]{10,14}$/)
    .required(),
  email: Joi.string().email().optional(),
  isEmergency: Joi.boolean().default(false).optional(),
  relationship: Joi.string().max(50).optional(),
  notificationPreference: Joi.string()
    .valid("sms", "email", "both")
    .default("both")
    .optional(),
});

const updateTrustedContactValidation = Joi.object({
  name: Joi.string().min(2).max(100).optional(),
  phone: Joi.string()
    .pattern(/^[+]?[0-9]{10,14}$/)
    .optional(),
  email: Joi.string().email().optional(),
  isEmergency: Joi.boolean().optional(),
  relationship: Joi.string().max(50).optional(),
  notificationPreference: Joi.string()
    .valid("sms", "email", "both")
    .optional(),
  isActive: Joi.boolean().optional(),
});

module.exports = {
  createSafetyReportValidation,
  getSafetyReportsValidation,
  createTrustedContactValidation,
  updateTrustedContactValidation,
};
