const profileService = require("../services/profileService");
const { successMessage, errorMessage } = require("@/helpers/utilityFunctions");
const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const profile = await profileService.getProfile(userId);

    return res
      .status(200)
      .json(successMessage(profile, "Profile retrieved successfully"));
  } catch (error) {
    console.error("Error in getProfile:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to retrieve profile"));
  }
};
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const updateData = req.body;

    const updatedProfile = await profileService.updateProfile(
      userId,
      updateData
    );

    return res
      .status(200)
      .json(successMessage(updatedProfile, "Profile updated successfully"));
  } catch (error) {
    console.error("Error in updateProfile:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to update profile"));
  }
};
const uploadDocument = async (req, res) => {
  try {
    const userId = req.user.id;
    const documentData = { ...req.body };

    // If a file was uploaded via multipart/form-data, build its URL
      if (req.file) {
        const baseUrl = `${req.protocol}://${req.get("host")}`;
        documentData.documentUrl = req.file.cloudinaryUrl || `${baseUrl}/uploads/documents/${req.file.filename}`;
      }

    if (!documentData.documentUrl) {
      return res
        .status(400)
        .json(errorMessage(null, "Either a file upload or documentUrl is required"));
    }

    const document = await profileService.uploadDocument(userId, documentData);

    return res
      .status(201)
      .json(successMessage(document, "Document uploaded successfully"));
  } catch (error) {
    console.error("Error in uploadDocument:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to upload document"));
  }
};
const getDocuments = async (req, res) => {
  try {
    const userId = req.user.id;
    const documents = await profileService.getDocuments(userId);

    return res
      .status(200)
      .json(successMessage(documents, "Documents retrieved successfully"));
  } catch (error) {
    console.error("Error in getDocuments:", error);
    return res
      .status(error.statusCode || 500)
      .json(
        errorMessage(null, error.message || "Failed to retrieve documents")
      );
  }
};
const getVerificationStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    const verificationStatus = await profileService.getVerificationStatus(
      userId
    );

    return res
      .status(200)
      .json(
        successMessage(
          verificationStatus,
          "Verification status retrieved successfully"
        )
      );
  } catch (error) {
    console.error("Error in getVerificationStatus:", error);
    return res
      .status(error.statusCode || 500)
      .json(
        errorMessage(
          null,
          error.message || "Failed to retrieve verification status"
        )
      );
  }
};
const uploadFaceVerification = async (req, res) => {
  try {
    const userId = req.user.id;
    const faceData = req.body;

    // If an image file was uploaded, prefer Cloudinary URL
    if (req.file) {
      faceData.faceImageUrl = req.file.cloudinaryUrl || faceData.faceImageUrl;
    }

    const verification = await profileService.uploadFaceVerification(userId, faceData);

    return res
      .status(201)
      .json(
        successMessage(verification, "Face verification uploaded successfully")
      );
  } catch (error) {
    console.error("Error in uploadFaceVerification:", error);
    return res
      .status(error.statusCode || 500)
      .json(
        errorMessage(
          null,
          error.message || "Failed to upload face verification"
        )
      );
  }
};

const toggleAvailability = async (req, res) => {
  try {
    const userId = req.user.id;
    const db = require("@/database");

    const user = await db.User.findByPk(userId);
    if (!user) {
      return res.status(404).json(errorMessage(null, "User not found"));
    }

    const newStatus = !user.isOnline;
    await user.update({ isOnline: newStatus, lastSeenAt: new Date() });

    return res
      .status(200)
      .json(
        successMessage(
          { isOnline: newStatus },
          newStatus ? "You are now online" : "You are now offline"
        )
      );
  } catch (error) {
    console.error("Error in toggleAvailability:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to update availability"));
  }
};

const saveDeviceToken = async (req, res) => {
  try {
    const userId = req.user.id;
    const { pushToken } = req.body;

    if (!pushToken) {
      return res.status(400).json(errorMessage(null, "pushToken is required"));
    }

    const db = require("@/database");
    await db.User.update({ fcmToken: pushToken }, { where: { id: userId } });

    return res
      .status(200)
      .json(successMessage(null, "Device token saved successfully"));
  } catch (error) {
    console.error("Error in saveDeviceToken:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to save device token"));
  }
};

module.exports = {
  getProfile,
  updateProfile,
  uploadDocument,
  getDocuments,
  getVerificationStatus,
  uploadFaceVerification,
  toggleAvailability,
  saveDeviceToken,
};
