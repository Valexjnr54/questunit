const Joi = require("joi");
const addUserToolValidation = Joi.object({
  toolId: Joi.number().integer().required(),
  condition: Joi.string()
    .valid("new", "like_new", "good", "fair", "poor")
    .optional(),
  purchaseDate: Joi.date().max("now").optional(),
  purchasePrice: Joi.number().positive().optional(),
  warrantyExpiry: Joi.date().optional(),
  maintenanceHistory: Joi.array()
    .items(
      Joi.object({
        date: Joi.date().max("now").required(),
        description: Joi.string().required(),
        cost: Joi.number().positive().optional(),
        performedBy: Joi.string().optional(),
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
  rentalPrice: Joi.object({
    hourly: Joi.number().positive().optional(),
    daily: Joi.number().positive().optional(),
    weekly: Joi.number().positive().optional(),
    monthly: Joi.number().positive().optional(),
  }).optional(),
  location: Joi.object({
    address: Joi.string().max(255).optional(),
    city: Joi.string().max(100).optional(),
    state: Joi.string().max(100).optional(),
    country: Joi.string().max(100).optional(),
    lat: Joi.number().min(-90).max(90).optional(),
    lng: Joi.number().min(-180).max(180).optional(),
  }).optional(),
  description: Joi.string().max(1000).optional(),
  images: Joi.array().items(Joi.string().uri()).optional(),
  documents: Joi.array()
    .items(
      Joi.object({
        type: Joi.string().required(),
        url: Joi.string().uri().required(),
        name: Joi.string().required(),
      })
    )
    .optional(),
});
const updateUserToolValidation = Joi.object({
  condition: Joi.string()
    .valid("new", "like_new", "good", "fair", "poor")
    .optional(),
  purchaseDate: Joi.date().max("now").optional(),
  purchasePrice: Joi.number().positive().optional(),
  warrantyExpiry: Joi.date().optional(),
  maintenanceHistory: Joi.array()
    .items(
      Joi.object({
        date: Joi.date().max("now").required(),
        description: Joi.string().required(),
        cost: Joi.number().positive().optional(),
        performedBy: Joi.string().optional(),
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
  rentalPrice: Joi.object({
    hourly: Joi.number().positive().optional(),
    daily: Joi.number().positive().optional(),
    weekly: Joi.number().positive().optional(),
    monthly: Joi.number().positive().optional(),
  }).optional(),
  location: Joi.object({
    address: Joi.string().max(255).optional(),
    city: Joi.string().max(100).optional(),
    state: Joi.string().max(100).optional(),
    country: Joi.string().max(100).optional(),
    lat: Joi.number().min(-90).max(90).optional(),
    lng: Joi.number().min(-180).max(180).optional(),
  }).optional(),
  description: Joi.string().max(1000).optional(),
  images: Joi.array().items(Joi.string().uri()).optional(),
  documents: Joi.array()
    .items(
      Joi.object({
        type: Joi.string().required(),
        url: Joi.string().uri().required(),
        name: Joi.string().required(),
      })
    )
    .optional(),
});

module.exports = {
  addUserToolValidation,
  updateUserToolValidation,
};
