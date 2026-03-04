const db = require("@/database");
const CustomError = require("@/helpers/CustomError");
const configs = require("@/config/constant");
const paginate = require("@/utils/paginationHelper");
class ReviewService {
  async submitReview(requestId, reviewerId, reviewData) {
    try {
      const { rating, comment } = reviewData;
      if (rating < 1 || rating > 5) {
        throw new CustomError(400, "Rating must be between 1 and 5");
      }
      const request = await db.Request.findByPk(requestId, {
        include: [
          { model: db.User, as: "requester" },
          { model: db.User, as: "renderer" },
        ],
      });
      if (!request) {
        throw new CustomError(404, "Request not found");
      }
      if (request.userId !== reviewerId) {
        throw new CustomError(403, "Only the requester can review this request");
      }
      if (request.status !== configs.requestStatus.completed) {
        throw new CustomError(400, "Request must be completed before reviewing");
      }
      if (request.ratingGiven) {
        throw new CustomError(400, "Request has already been reviewed");
      }
      const existingReview = await db.Review.findOne({
        where: { requestId, reviewerId },
      });
      if (existingReview) {
        throw new CustomError(400, "Review already exists for this request");
      }
      const reviewedId = request.rendererId;
      if (!reviewedId) {
        throw new CustomError(400, "Request has no assigned renderer");
      }
      const dbTransaction = await db.sequelize.transaction();
      try {
        const review = await db.Review.create(
          {
            requestId,
            reviewerId,
            reviewedId,
            rating,
            comment: comment || null,
            isVerified: true, 
          },
          { transaction: dbTransaction }
        );
        await request.update(
          {
            ratingGiven: true,
          },
          { transaction: dbTransaction }
        );
        await this.updateRendererRatingAggregates(reviewedId, dbTransaction);
        await db.RequestEvent.create(
          {
            requestId: request.id,
            type: configs.requestEventTypes.reviewSubmitted,
            payload: {
              rating,
              reviewId: review.id,
            },
            createdBy: reviewerId,
          },
          { transaction: dbTransaction }
        );
        await dbTransaction.commit();
        const reviewWithAssociations = await db.Review.findByPk(review.id, {
          include: [
            {
              model: db.User,
              as: "reviewer",
              attributes: ["id", "email", "phone"],
              include: [
                {
                  model: db.UserProfile,
                  attributes: ["firstName", "lastName", "profilePhoto"],
                },
              ],
            },
            {
              model: db.Request,
              attributes: ["id", "status"],
            },
          ],
        });
        return reviewWithAssociations;
      } catch (error) {
        await dbTransaction.rollback();
        throw error;
      }
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      console.error("Error submitting review:", error);
      throw new CustomError(500, "Failed to submit review");
    }
  }
  async getRendererReviews(rendererId, options = {}) {
    try {
      const { page = 1, limit = 20 } = options;
      const renderer = await db.User.findByPk(rendererId);
      if (!renderer) {
        throw new CustomError(404, "Renderer not found");
      }
      const result = await paginate(db.Review, {
        page,
        limit,
        where: {
          reviewedId: rendererId,
          isHidden: false,
        },
        include: [
          {
            model: db.User,
            as: "reviewer",
            attributes: ["id", "email", "phone"],
            include: [
              {
                model: db.UserProfile,
                attributes: ["firstName", "lastName", "profilePhoto"],
              },
            ],
          },
          {
            model: db.Request,
            attributes: ["id", "status", "completedAt"],
          },
        ],
        order: [["createdAt", "DESC"]],
      });
      return result;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      console.error("Error getting renderer reviews:", error);
      throw new CustomError(500, "Failed to get reviews");
    }
  }
  async updateRendererRatingAggregates(rendererId, transaction = null) {
    try {
      const reviews = await db.Review.findAll({
        where: {
          reviewedId: rendererId,
          isHidden: false,
        },
        attributes: ["rating"],
        transaction,
      });
      if (reviews.length === 0) {
        const profile = await db.UserProfile.findOne({
          where: { userId: rendererId },
          transaction,
        });
        if (profile) {
          await profile.update(
            {
              averageRating: 0,
              totalReviews: 0,
            },
            { transaction }
          );
        }
        return;
      }
      const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
      const averageRating = parseFloat((totalRating / reviews.length).toFixed(2));
      const totalReviews = reviews.length;
      const profile = await db.UserProfile.findOne({
        where: { userId: rendererId },
        transaction,
      });
      if (profile) {
        await profile.update(
          {
            averageRating,
            totalReviews,
          },
          { transaction }
        );
      } else {
        await db.UserProfile.create(
          {
            userId: rendererId,
            firstName: "User",
            lastName: "Profile",
            averageRating,
            totalReviews,
          },
          { transaction }
        );
      }
    } catch (error) {
      console.error("Error updating renderer rating aggregates:", error);
      throw error;
    }
  }
}
module.exports = new ReviewService();
