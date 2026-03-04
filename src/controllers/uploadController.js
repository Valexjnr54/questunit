const uploadService = require("../services/uploadService");
const { successMessage, errorMessage } = require("@/helpers/utilityFunctions");

const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json(errorMessage(null, "No file provided. Attach a file with key 'file'."));
    }

    const folder = req.body.folder || "uploads";

    const result = await uploadService.uploadBuffer(req.file.buffer, {
      folder,
      resource_type: "auto",
    });

    const payload = {
      url: result.secure_url,
      publicId: result.public_id,
      resourceType: result.resource_type || result.type,
    };

    return res
      .status(200)
      .json(successMessage(payload, "File uploaded successfully"));
  } catch (error) {
    console.error("uploadFile error:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to upload file"));
  }
};

module.exports = {
  uploadFile,
};
