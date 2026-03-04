const express = require("express");
const router = express.Router();
const toolController = require("../controllers/toolController");
const { validateRequest } = require("@/middleware");
const { isAuthenticated } = require("@/middleware/isAuthenticated");
const {
  addUserToolValidation,
  updateUserToolValidation,
} = require("@/validations/toolValidations");
router.get("/tools", toolController.getAllTools);
router.get("/tools/:id", toolController.getToolById);
router.get("/users/tools", isAuthenticated, toolController.getUserTools);
router.post(
  "/users/tools",
  isAuthenticated,
  validateRequest(addUserToolValidation),
  toolController.addUserTool
);
router.put(
  "/users/tools/:id",
  isAuthenticated,
  validateRequest(updateUserToolValidation),
  toolController.updateUserTool
);
router.delete(
  "/users/tools/:id",
  isAuthenticated,
  toolController.removeUserTool
);

module.exports = router;
