const Joi = require("joi");

const updateProfileSchema = Joi.object({
  firstName: Joi.string().optional(),
  lastName: Joi.string().optional(),
  email: Joi.string().email().optional(),
  
});

const registerValidation = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string()
    .min(8)
    .regex(/^(?=.*[A-Z])(?=.*[!@#$%^&*?]).{8,}$/)
    .message(
      "Password must contain at least one uppercase character, one unique character (e.g. !@#$%^&*?), and be at least 8 characters long"
    )
    .required(),

  confirmPassword: Joi.string().valid(Joi.ref("password")).required(),
  referralCode: Joi.string().optional(),
});
const loginValidation = Joi.object({
  phone: Joi.string()
    .pattern(/^[+]?[0-9]{10,14}$/)
    .optional(),
  email: Joi.string().email().optional(),
  password: Joi.string().min(8).required(),
}).or("phone", "email");
const updateUsernameSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(30).required(),
});

const createTransactionPinSchema = Joi.object({
  transactionPin: Joi.string()
    .pattern(/^[0-9]{4}$/)
    .required(),
});

const validateTransactionPinSchema = Joi.object({
  transactionPin: Joi.string()
    .pattern(/^[0-9]{4}$/)
    .required(),
});
const changeTransactionPinSchema = Joi.object({
  oldPin: Joi.string()
    .pattern(/^[0-9]{4}$/)
    .required(),
  newPin: Joi.string()
    .pattern(/^[0-9]{4}$/)
    .required()
    .not(Joi.ref("oldPin")),
});

const requestPasswordResetSchema = Joi.object({
  phone: Joi.string()
    .pattern(/^[+]?[0-9]{10,14}$/)
    .optional(),
  email: Joi.string().email().optional(),
}).or("phone", "email");

const validateOtpSchema = Joi.object({
  phone: Joi.string()
    .pattern(/^[+]?[0-9]{10,14}$/)
    .optional(),
  email: Joi.string().email().optional(),
  otp: Joi.string().length(4).required(),
}).or("phone", "email");

const changePasswordSchema = Joi.object({
  phone: Joi.string()
    .pattern(/^[+]?[0-9]{10,14}$/)
    .optional(),
  email: Joi.string().email().optional(),
  otp: Joi.string().length(4).required(),
  newPassword: Joi.string()
    .min(8)
    .regex(/^(?=.*[A-Z])(?=.*[!@#$%^&*?]).{8,}$/)
    .message(
      "Password must contain at least one uppercase character, one unique character (e.g. !@#$%^&*?), and be at least 8 characters long"
    )
    .required(),
}).or("phone", "email");
const setPasscodeSchema = Joi.object({
  passcode: Joi.string().length(4).pattern(/^\d+$/).required(),
});
const resendOtpSchema = Joi.object({
  phone: Joi.string()
    .pattern(/^[+]?[0-9]{10,14}$/)
    .optional(),
  email: Joi.string().email().optional(),
}).or("phone", "email");
const checkUsernameSchema = Joi.object({
  username: Joi.string().required(),
});
const updateProfilePictureSchema = Joi.object({
  imageUrl: Joi.string().uri().required(),
});

const initiateChangePasswordSchema = Joi.object({});

const changeUserPasswordSchema = Joi.object({
  verificationCode: Joi.string().length(4).required(),
  
  newPassword: Joi.string()
    .min(8)
    .regex(/^(?=.*[A-Z])(?=.*[!@#$%^&*?]).{8,}$/)
    .message(
      "Password must contain at least one uppercase character, one unique character (e.g. !@#$%^&*?), and be at least 8 characters long"
    )
    .required(),
});

const changePasscodeSchema = Joi.object({
  newPasscode: Joi.string()
    .length(6)
    .pattern(/^[0-9]+$/)
    .required(),
  password: Joi.string().required(),
});

const changePinSchema = Joi.object({
  newPin: Joi.string()
    .length(4)
    .pattern(/^[0-9]+$/)
    .required(),
  password: Joi.string().required(),
});

const initiatePhoneNumberChangeSchema = Joi.object({
  newPhoneNumber: Joi.string()
    .pattern(/^[+]?[0-9]{10,14}$/)
    .required(),
  password: Joi.string().required(),
});

const completePhoneNumberChangeSchema = Joi.object({
  otp: Joi.string().length(4).required(),
});

const initiateEmailChangeSchema = Joi.object({
  newEmail: Joi.string().email().required(),
  password: Joi.string().required(),
});

const completeEmailChangeSchema = Joi.object({
  otp: Joi.string().length(4).required(),
});

const changeUsernameSchema = Joi.object({
  newUsername: Joi.string().alphanum().min(3).max(30).required(),
  password: Joi.string().required(),
});

const deactivateAccountSchema = Joi.object({
  reason: Joi.string().required(),
  password: Joi.string().required(),
});

const bankValidations = {
  validateAccountNumber: Joi.object({
    bankCode: Joi.string().required(),
    accountNumber: Joi.string().required(),
  }),

  addBankAccount: Joi.object({
    bankName: Joi.string().required(),
    bankCode: Joi.string().required(),
    accountNumber: Joi.string().required(),
    accountName: Joi.string().required(),
    bankLogo: Joi.string().uri().required(),
  }),

  deleteBankAccount: Joi.object({
    password: Joi.string().required(),
    bankId: Joi.string().required(),
  }),
};
const passcodeLoginValidation = Joi.object({
  email: Joi.string().email(),
  username: Joi.string(),
  passcode: Joi.string().length(4).required(),
}).or("email", "username");
const startRegistrationValidation = Joi.object({
  phone: Joi.string()
    .pattern(/^[+]?[0-9]{10,14}$/)
    .optional(),
  email: Joi.string().email().optional(),
}).or("phone", "email");

const verifyOtpValidation = Joi.object({
  phone: Joi.string()
    .pattern(/^[+]?[0-9]{10,14}$/)
    .optional(),
  email: Joi.string().email().optional(),
  otp: Joi.string().length(4).required(),
}).or("phone", "email");

const resendOtpValidation = Joi.object({
  phone: Joi.string()
    .pattern(/^[+]?[0-9]{10,14}$/)
    .optional(),
  email: Joi.string().email().optional(),
}).or("phone", "email");

const completeRegistrationValidation = Joi.object({
  phone: Joi.string()
    .pattern(/^[+]?[0-9]{10,14}$/)
    .optional(),
  email: Joi.string().email().optional(),
  firstName: Joi.string().min(2).max(50).required(),
  lastName: Joi.string().min(2).max(50).required(),
  password: Joi.string()
    .min(8)
    .regex(/^(?=.*[A-Z])(?=.*[!@#$%^&*?]).{8,}$/)
    .message(
      "Password must contain at least one uppercase character, one unique character (e.g. !@#$%^&*?), and be at least 8 characters long"
    )
    .required(),
  confirmPassword: Joi.string().valid(Joi.ref("password")).required(),
  role: Joi.string().valid("requester", "renderer").required(),
  dateOfBirth: Joi.date().max("now").optional(),
  gender: Joi.string()
    .valid("male", "female", "other", "prefer_not_to_say")
    .optional(),
}).or("phone", "email");

const forgotPasswordValidation = Joi.object({
  phone: Joi.string()
    .pattern(/^[+]?[0-9]{10,14}$/)
    .optional(),
  email: Joi.string().email().optional(),
}).or("phone", "email");

const resetPasswordValidation = Joi.object({
  phone: Joi.string()
    .pattern(/^[+]?[0-9]{10,14}$/)
    .optional(),
  email: Joi.string().email().optional(),
  otp: Joi.string().length(4).required(),
  newPassword: Joi.string()
    .min(8)
    .regex(/^(?=.*[A-Z])(?=.*[!@#$%^&*?]).{8,}$/)
    .message(
      "Password must contain at least one uppercase character, one unique character (e.g. !@#$%^&*?), and be at least 8 characters long"
    )
    .required(),
  confirmPassword: Joi.string().valid(Joi.ref("newPassword")).required(),
}).or("phone", "email");

module.exports = {
  updateProfileSchema,
  registerValidation,
  loginValidation,
  updateUsernameSchema,
  createTransactionPinSchema,
  validateTransactionPinSchema,
  changeTransactionPinSchema,
  requestPasswordResetSchema,
  validateOtpSchema,
  changePasswordSchema,
  setPasscodeSchema,
  resendOtpSchema,
  checkUsernameSchema,
  updateProfilePictureSchema,
  initiateChangePasswordSchema,
  
  changePasscodeSchema,
  changePinSchema,
  initiatePhoneNumberChangeSchema,
  completePhoneNumberChangeSchema,
  initiateEmailChangeSchema,
  completeEmailChangeSchema,
  changeUsernameSchema,
  deactivateAccountSchema,
  changeUserPasswordSchema,
  bankValidations,
  passcodeLoginValidation,
  
  startRegistrationValidation,
  verifyOtpValidation,
  resendOtpValidation,
  completeRegistrationValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
};
