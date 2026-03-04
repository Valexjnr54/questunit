const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");

const { validateRequest } = require("@/middleware");
const { isAuthenticated } = require("@/middleware/isAuthenticated");
const {
  registerValidation,
  updateProfileSchema,
  loginValidation,
} = require("@/validations/authValidations");

router.post(
  "/register",
  validateRequest(registerValidation),
  userController.register
);

router.post("/verify-email", isAuthenticated, userController.verifyEmail);
router.post("/login", validateRequest(loginValidation), userController.login);

router
  .route("/me")
  .get(isAuthenticated, userController.getCurrentUser)
  .put(
    isAuthenticated,
    validateRequest(updateProfileSchema),
    userController.updateCurrentUser
  )
  .delete(isAuthenticated, userController.deleteCurrentUser);

router.post("/logout", isAuthenticated, userController.logout);

module.exports = router;
