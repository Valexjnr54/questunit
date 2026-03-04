const express = require("express");
const router = express.Router();
const requestController = require("../controllers/requestController");
const { isAuthenticated } = require("@/middleware/isAuthenticated");

router.post(
  "/requests/:id/dispatch/next",
  isAuthenticated, 
  requestController.dispatchNextCandidate
);

module.exports = router;
