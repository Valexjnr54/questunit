// import { validationResult } from "express-validator";
const Joi = require("joi");

// export default function (validations) {
//   return async (req, res, next) => {
//     await Promise.all(validations.map((validation) => validation.run(req)));

//     const errors = validationResult(req);
//     if (errors.isEmpty()) {
//       return next();
//     }

//     return res
//       .status(422)
//       .json({ message: "Validation errors", errors: errors.array() });
//   };
// }

// const registerValidation = (req, res, next) => {
//   const schema = Joi.object({
//     email: Joi.string().email().required(),
//     password: Joi.string().min(8).required(),
//     confirmPassword: Joi.string().valid(Joi.ref("password")).required(),
//     referralCode: Joi.string().optional(),
//   });

//   const { error } = schema.validate(req.body);
//   if (error) {
//     return res.status(400).json({ error: error.details[0].message });
//   }
//   next();
// };
// const updateProfileSchema = Joi.object({
//   firstName: Joi.string().optional(),
//   lastName: Joi.string().optional(),
//   email: Joi.string().email().optional(),
//   // Add any other fields you want to allow updating
// });

// module.exports = {
//   registerValidation,
//   updateProfileSchema,
// };

// const CustomError = require("@/helpers/CustomError");

// const validate = (schema) => (req, res, next) => {
//   const { error } = schema.validate(req.body);
//   if (error) {
//     throw new CustomError(422, error.details[0].message);
//   }
//   next();
// };

// module.exports = validate;

const { errorMessage } = require("@/helpers/utilityFunctions");

// const validate = (schema) => (req, res, next) => {
//   const { error } = schema.validate(req.body, { abortEarly: false });
//   if (error) {
//     const errorDetails = error.details.map((detail) => ({
//       field: detail.path.join("."),
//       message: detail.message,
//     }));

//     return res
//       .status(422)
//       .json(errorMessage(errorDetails, "Validation failed"));
//   }
//   next();
// };
const validateRequest = (schema, options = {}) => (req, res, next) => {
  console.log(req.body, "req.body");
  const dataToValidate = ["GET"].includes(req.method) ? req.query : req.body;

  const { error } = schema.validate(dataToValidate, {
    abortEarly: false, // Collect all errors
    allowUnknown: true,
    stripUnknown: false,
  });

  if (error) {
    const errorDetails = error.details.map((detail) => ({
      field: detail.path.join("."),
      message: detail.message,
    }));

    return res
      .status(422)
      .json(errorMessage(errorDetails, "Validation failed"));
  }
  next();
};

module.exports = validateRequest;
