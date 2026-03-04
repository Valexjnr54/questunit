const express = require("express");
const router = express.Router();
const reviewController = require("@/controllers/reviewController");
const { isAuthenticated } = require("@/middleware/isAuthenticated");
const { validateRequest } = require("@/middleware");
const {
  submitReviewValidation,
  getRendererReviewsValidation,
} = require("@/validations/reviewValidations");
router.post(
  "/requests/:id/review",
  isAuthenticated,
  validateRequest(submitReviewValidation),
  reviewController.submitReview.bind(reviewController)
);
router.get(
  "/renderers/:id/reviews",
  validateRequest(getRendererReviewsValidation),
  reviewController.getRendererReviews.bind(reviewController)
);
module.exports = router;
