const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const { validateRequest } = require("@/middleware");
const { isAuthenticated } = require("@/middleware/isAuthenticated");
const { uploadDocument } = require("@/middleware/upload");
const {
  startRegistrationValidation,
  verifyOtpValidation,
  resendOtpValidation,
  completeRegistrationValidation,
  loginValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
} = require("@/validations/authValidations");
router.post(
  "/start-registration",
  validateRequest(startRegistrationValidation),
  authController.startRegistration
);

router.post(
  "/verify-otp",
  validateRequest(verifyOtpValidation),
  authController.verifyOtp
);

router.post(
  "/resend-otp",
  validateRequest(resendOtpValidation),
  authController.resendOtp
);

router.post(
  "/complete-registration",
  validateRequest(completeRegistrationValidation),
  authController.completeRegistration
);

router.post("/login", validateRequest(loginValidation), authController.login);

router.post(
  "/forgot-password",
  validateRequest(forgotPasswordValidation),
  authController.forgotPassword
);

router.post(
  "/reset-password",
  validateRequest(resetPasswordValidation),
  authController.resetPassword
);

router.post("/logout", isAuthenticated, authController.logout);

router.get("/me", isAuthenticated, authController.getCurrentUser);

// Social sign-in endpoints
router.post("/social/google", authController.googleSignIn);
router.post("/social/apple", authController.appleSignIn);
// Social callback endpoints for server-side OAuth
router.get('/social/google/callback', authController.googleCallback);
router.get('/social/apple/callback', authController.appleCallback);

// Open onboarding document endpoints (no auth required — user identified by phone/email)
router.post("/onboarding/documents", uploadDocument, authController.uploadOnboardingDocument);
router.get("/onboarding/documents", authController.getOnboardingDocuments);

module.exports = router;
