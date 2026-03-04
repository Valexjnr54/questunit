const express = require("express");
const router = express.Router();
const requestController = require("../controllers/requestController");
const { isAuthenticated } = require("@/middleware/isAuthenticated");
router.get(
  "/renderer/requests/incoming",
  isAuthenticated,
  requestController.getIncomingRequests
);

router.get(
  "/renderer/requests/stats",
  isAuthenticated,
  requestController.getRendererStats
);

router.get(
  "/renderer/requests/history",
  isAuthenticated,
  requestController.getRendererRequestHistory
);

router.post(
  "/requests/:id/accept",
  isAuthenticated,
  requestController.acceptRequest
);

router.post(
  "/requests/:id/reject",
  isAuthenticated,
  requestController.rejectRequest
);

router.post(
  "/requests/:id/start",
  isAuthenticated,
  requestController.startRequest
);

router.post(
  "/requests/:id/complete",
  isAuthenticated,
  requestController.completeRequest
);

module.exports = router;
