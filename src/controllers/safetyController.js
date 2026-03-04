const safetyService = require("@/services/safetyService");
const trustedContactService = require("@/services/trustedContactService");
const { successMessage, errorMessage } = require("@/helpers/utilityFunctions");
class SafetyController {
  async createSafetyReport(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { category, message, severity, location } = req.body;
      const report = await safetyService.createSafetyReport(id, userId, {
        category,
        message,
        severity,
        location,
      });
      return res
        .status(201)
        .json(successMessage(report, "Safety report created successfully"));
    } catch (error) {
      console.error("Error in createSafetyReport:", error);
      return res
        .status(error.statusCode || 500)
        .json(errorMessage(null, error.message || "Failed to create safety report"));
    }
  }
  async getTrustedContacts(req, res) {
    try {
      const userId = req.user.id;
      const contacts = await trustedContactService.getUserTrustedContacts(userId);
      return res
        .status(200)
        .json(successMessage(contacts, "Trusted contacts retrieved successfully"));
    } catch (error) {
      console.error("Error in getTrustedContacts:", error);
      return res
        .status(error.statusCode || 500)
        .json(errorMessage(null, error.message || "Failed to get trusted contacts"));
    }
  }
  async createTrustedContact(req, res) {
    try {
      const userId = req.user.id;
      const contactData = req.body;
      const contact = await trustedContactService.createTrustedContact(
        userId,
        contactData
      );
      return res
        .status(201)
        .json(successMessage(contact, "Trusted contact created successfully"));
    } catch (error) {
      console.error("Error in createTrustedContact:", error);
      return res
        .status(error.statusCode || 500)
        .json(errorMessage(null, error.message || "Failed to create trusted contact"));
    }
  }
  async updateTrustedContact(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const updateData = req.body;
      const contact = await trustedContactService.updateTrustedContact(
        id,
        userId,
        updateData
      );
      return res
        .status(200)
        .json(successMessage(contact, "Trusted contact updated successfully"));
    } catch (error) {
      console.error("Error in updateTrustedContact:", error);
      return res
        .status(error.statusCode || 500)
        .json(errorMessage(null, error.message || "Failed to update trusted contact"));
    }
  }
  async deleteTrustedContact(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const result = await trustedContactService.deleteTrustedContact(id, userId);
      return res.status(200).json(successMessage(result, result.message));
    } catch (error) {
      console.error("Error in deleteTrustedContact:", error);
      return res
        .status(error.statusCode || 500)
        .json(errorMessage(null, error.message || "Failed to delete trusted contact"));
    }
  }
  async getSafetyReports(req, res) {
    try {
      const { page, limit, status, severity } = req.query;
      const result = await safetyService.getSafetyReports({
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 20,
        status,
        severity,
      });
      return res
        .status(200)
        .json(successMessage(result, "Safety reports retrieved successfully"));
    } catch (error) {
      console.error("Error in getSafetyReports:", error);
      return res
        .status(error.statusCode || 500)
        .json(errorMessage(null, error.message || "Failed to get safety reports"));
    }
  }
}
module.exports = new SafetyController();
