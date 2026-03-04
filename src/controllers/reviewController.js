const reviewService = require("@/services/reviewService");
const { successMessage, errorMessage } = require("@/helpers/utilityFunctions");
class ReviewController {
  async submitReview(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { rating, comment } = req.body;
      const review = await reviewService.submitReview(id, userId, {
        rating,
        comment,
      });
      return res
        .status(201)
        .json(successMessage(review, "Review submitted successfully"));
    } catch (error) {
      console.error("Error in submitReview:", error);
      return res
        .status(error.statusCode || 500)
        .json(errorMessage(null, error.message || "Failed to submit review"));
    }
  }
  async getRendererReviews(req, res) {
    try {
      const { id } = req.params;
      const { page, limit } = req.query;
      const result = await reviewService.getRendererReviews(id, {
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 20,
      });
      return res
        .status(200)
        .json(successMessage(result, "Reviews retrieved successfully"));
    } catch (error) {
      console.error("Error in getRendererReviews:", error);
      return res
        .status(error.statusCode || 500)
        .json(errorMessage(null, error.message || "Failed to get reviews"));
    }
  }
}
module.exports = new ReviewController();
