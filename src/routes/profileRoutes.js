const express = require("express");
const router = express.Router();
const profileController = require("../controllers/profileController");
const { validateRequest } = require("@/middleware");
const { isAuthenticated } = require("@/middleware/isAuthenticated");
const { uploadDocument } = require("@/middleware/upload");
const {
  updateProfileValidation,
  faceVerificationValidation,
} = require("@/validations/profileValidations");
router.get("/profile", isAuthenticated, profileController.getProfile);
router.put(
  "/profile",
  isAuthenticated,
  validateRequest(updateProfileValidation),
  profileController.updateProfile
);
router.post(
  "/documents",
  isAuthenticated,
  uploadDocument,
  profileController.uploadDocument
);
router.get("/documents", isAuthenticated, profileController.getDocuments);
router.get(
  "/verification-status",
  isAuthenticated,
  profileController.getVerificationStatus
);
router.post(
  "/face-verification",
  isAuthenticated,
  validateRequest(faceVerificationValidation),
  profileController.uploadFaceVerification
);

router.patch("/availability", isAuthenticated, profileController.toggleAvailability);
router.patch("/device-token", isAuthenticated, profileController.saveDeviceToken);

module.exports = router;
