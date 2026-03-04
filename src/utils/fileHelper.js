const fs = require("fs");
const path = require("path");
const cloudinary = require("@/libs/cloudinary");

const deleteIconFile = async (iconUrl) => {
  if (!iconUrl) return;

  try {
    // If it's a Cloudinary URL, attempt to derive public_id and remove
    if (iconUrl.includes("res.cloudinary.com") || iconUrl.includes("cloudinary.com")) {
      try {
        const parts = iconUrl.split('/upload/');
        if (parts.length > 1) {
          let publicPath = parts[1];
          // remove version if present
          publicPath = publicPath.replace(/v\d+\//, "");
          // remove query params
          publicPath = publicPath.split('?')[0];
          // remove file extension
          publicPath = publicPath.replace(/\.[^/.]+$/, '');
          await cloudinary.uploader.destroy(publicPath, { resource_type: 'image' });
          return;
        }
      } catch (err) {
        console.error('Cloudinary deletion error:', err.message);
      }
      return;
    }

    // Fallback to local file deletion
    if (!iconUrl.includes("/uploads/icons/")) return;
    const relativePath = iconUrl.substring(iconUrl.indexOf("/uploads/icons/"));
    const filePath = path.join(process.cwd(), relativePath);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (error) {
    console.error("Error deleting icon file:", error.message);
  }
};

module.exports = { deleteIconFile };
