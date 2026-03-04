const Joi = require("joi");
const updateProfileValidation = Joi.object({
  firstName: Joi.string().min(2).max(50).optional(),
  lastName: Joi.string().min(2).max(50).optional(),
  dateOfBirth: Joi.date().max("now").optional(),
  gender: Joi.string()
    .valid("male", "female", "other", "prefer_not_to_say")
    .optional(),
  bio: Joi.string().max(500).optional(),
  address: Joi.string().max(255).optional(),
  city: Joi.string().max(100).optional(),
  state: Joi.string().max(100).optional(),
  country: Joi.string().max(100).optional(),
  profilePhoto: Joi.string().uri().optional(),
  hourlyRate: Joi.number().positive().optional(), 
  skills: Joi.array().items(Joi.string()).optional(), 
  experience: Joi.number().integer().min(0).optional(), 
});
const uploadDocumentValidation = Joi.object({
  documentType: Joi.string()
    .valid(
      "nin",
      "passport",
      "drivers_license",
      "voters_card",
      "code_of_conduct",
      "certification",
      "portfolio"
    )
    .required(),
  documentNumber: Joi.string().max(100).optional(),
  expiryDate: Joi.date().optional(),
  documentUrl: Joi.string().uri().required(),
  description: Joi.string().max(500).optional(),
});
const faceVerificationValidation = Joi.object({
  faceImageUrl: Joi.string().uri().required(),
  verificationType: Joi.string().valid("selfie", "id_photo").required(),
});

module.exports = {
  updateProfileValidation,
  uploadDocumentValidation,
  faceVerificationValidation,
};
