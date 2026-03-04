const express = require("express");
const router = express.Router();
const requestController = require("../controllers/requestController");
const { validateRequest } = require("@/middleware");
const { isAuthenticated } = require("@/middleware/isAuthenticated");
const {
  createRequestValidation,
  updateRequestValidation,
  cancelRequestValidation,
} = require("@/validations/requestValidations");
router.post(
  "/requests",
  isAuthenticated,
  validateRequest(createRequestValidation),
  requestController.createRequest
);

router.get(
  "/requests",
  isAuthenticated,
  requestController.getUserRequests
);

router.get(
  "/requests/:id",
  isAuthenticated,
  requestController.getRequestById
);

router.patch(
  "/requests/:id",
  isAuthenticated,
  validateRequest(updateRequestValidation),
  requestController.updateRequest
);

router.post(
  "/requests/:id/cancel",
  isAuthenticated,
  validateRequest(cancelRequestValidation),
  requestController.cancelRequest
);
router.get(
  "/requests/:id/status",
  isAuthenticated,
  requestController.getRequestStatus
);
router.post(
  "/requests/:id/pay",
  isAuthenticated,
  requestController.payForRequest
);

module.exports = router;
