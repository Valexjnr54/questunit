const express = require("express");
const router = express.Router();
const serviceController = require("../controllers/serviceController");
const { validateRequest } = require("@/middleware");
const { isAuthenticated } = require("@/middleware/isAuthenticated");
const {
  addUserServiceValidation,
  updateUserServiceValidation,
} = require("@/validations/serviceValidations");
router.get("/services", serviceController.getAllServices);
router.get("/services/:id", serviceController.getServiceById);
router.get("/service-types", serviceController.getAllServiceTypes);
router.get("/service-types/:id", serviceController.getServiceTypeById);
router.get(
  "/users/services",
  isAuthenticated,
  serviceController.getUserServices
);
router.post(
  "/users/services",
  isAuthenticated,
  validateRequest(addUserServiceValidation),
  serviceController.addUserService
);
router.put(
  "/users/services/:id",
  isAuthenticated,
  validateRequest(updateUserServiceValidation),
  serviceController.updateUserService
);
router.delete(
  "/users/services/:id",
  isAuthenticated,
  serviceController.removeUserService
);

module.exports = router;
