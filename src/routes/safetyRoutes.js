const express = require("express");
const router = express.Router();
const safetyController = require("@/controllers/safetyController");
const { isAuthenticated } = require("@/middleware/isAuthenticated");
const { isAdminAuthenticated } = require("@/middleware/isAuthenticated");
const { validateRequest } = require("@/middleware");
const {
  createSafetyReportValidation,
  getSafetyReportsValidation,
  createTrustedContactValidation,
  updateTrustedContactValidation,
} = require("@/validations/safetyValidations");
router.post(
  "/requests/:id/report",
  isAuthenticated,
  validateRequest(createSafetyReportValidation),
  safetyController.createSafetyReport.bind(safetyController)
);
router.get(
  "/users/trusted-contacts",
  isAuthenticated,
  safetyController.getTrustedContacts.bind(safetyController)
);
router.post(
  "/users/trusted-contacts",
  isAuthenticated,
  validateRequest(createTrustedContactValidation),
  safetyController.createTrustedContact.bind(safetyController)
);
router.patch(
  "/users/trusted-contacts/:id",
  isAuthenticated,
  validateRequest(updateTrustedContactValidation),
  safetyController.updateTrustedContact.bind(safetyController)
);
router.delete(
  "/users/trusted-contacts/:id",
  isAuthenticated,
  safetyController.deleteTrustedContact.bind(safetyController)
);
router.get(
  "/admin/reports",
  isAdminAuthenticated,
  validateRequest(getSafetyReportsValidation),
  safetyController.getSafetyReports.bind(safetyController)
);
module.exports = router;
