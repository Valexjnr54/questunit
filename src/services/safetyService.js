const db = require("@/database");
const CustomError = require("@/helpers/CustomError");
const configs = require("@/config/constant");
const paginate = require("@/utils/paginationHelper");
class SafetyService {
  async createSafetyReport(requestId, reporterId, reportData) {
    try {
      const { category, message, severity, location } = reportData;
      const request = await db.Request.findByPk(requestId, {
        include: [
          { model: db.User, as: "requester" },
          { model: db.User, as: "renderer" },
        ],
      });
      if (!request) {
        throw new CustomError(404, "Request not found");
      }
      let reportedUserId;
      if (request.userId === reporterId) {
        reportedUserId = request.rendererId;
      } else if (request.rendererId === reporterId) {
        reportedUserId = request.userId;
      } else {
        throw new CustomError(403, "You are not a participant in this request");
      }
      if (!reportedUserId) {
        throw new CustomError(400, "Request has no other participant to report");
      }
      const safetyReport = await db.SafetyReport.create({
        userId: reporterId,
        requestId,
        message,
        severity: severity || configs.safetySeverity.medium,
        status: configs.safetyStatus.pending,
        timestamp: new Date(),
        location: location || null,
        contactedEmergencyService: false,
        emergencyContactNotified: false,
      });
      const reportWithAssociations = await db.SafetyReport.findByPk(safetyReport.id, {
        include: [
          {
            model: db.User,
            attributes: ["id", "email", "phone"],
            include: [
              {
                model: db.UserProfile,
                attributes: ["firstName", "lastName"],
              },
            ],
          },
          {
            model: db.Request,
            attributes: ["id", "status", "addressText"],
          },
        ],
      });
      return reportWithAssociations;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      console.error("Error creating safety report:", error);
      throw new CustomError(500, "Failed to create safety report");
    }
  }
  async getSafetyReports(options = {}) {
    try {
      const { page = 1, limit = 20, status, severity } = options;
      const where = {};
      if (status) {
        where.status = status;
      }
      if (severity) {
        where.severity = severity;
      }
      const result = await paginate(db.SafetyReport, {
        page,
        limit,
        where,
        include: [
          {
            model: db.User,
            attributes: ["id", "email", "phone"],
            include: [
              {
                model: db.UserProfile,
                attributes: ["firstName", "lastName"],
              },
            ],
          },
          {
            model: db.Request,
            attributes: ["id", "status", "addressText"],
            include: [
              {
                model: db.User,
                as: "requester",
                attributes: ["id"],
                include: [
                  {
                    model: db.UserProfile,
                    attributes: ["firstName", "lastName"],
                  },
                ],
              },
              {
                model: db.User,
                as: "renderer",
                attributes: ["id"],
                include: [
                  {
                    model: db.UserProfile,
                    attributes: ["firstName", "lastName"],
                  },
                ],
              },
            ],
          },
        ],
        order: [["createdAt", "DESC"]],
      });
      return result;
    } catch (error) {
      console.error("Error getting safety reports:", error);
      throw new CustomError(500, "Failed to get safety reports");
    }
  }
}
module.exports = new SafetyService();
