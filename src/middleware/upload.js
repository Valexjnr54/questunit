const multer = require("multer");
const path = require("path");
const cloudinary = require("@/libs/cloudinary");

const memoryStorage = multer.memoryStorage();

const imageFileFilter = (req, file, cb) => {
  const allowedTypes = [
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/gif",
    "image/svg+xml",
    "image/webp",
  ];

  if (allowedTypes.includes(file.mimetype)) return cb(null, true);
  return cb(new Error("Invalid file type. Only images are allowed."), false);
};

const documentFileFilter = (req, file, cb) => {
  const allowedTypes = [
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/webp",
    "application/pdf",
  ];

  if (allowedTypes.includes(file.mimetype)) return cb(null, true);
  return cb(new Error("Invalid file type. Only images and PDFs are allowed."), false);
};

const uploadMemory = multer({ storage: memoryStorage });

function uploadBufferToCloudinary(buffer, options = {}) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      resolve(result);
    });
    stream.end(buffer);
  });
}

const uploadServiceIcon = (req, res, next) => {
  uploadMemory.single("icon")(req, res, async (err) => {
    if (err) return next(err);
    if (!req.file) return next();

    try {
      const folder = "icons";
      const result = await uploadBufferToCloudinary(req.file.buffer, {
        folder,
        resource_type: "image",
      });
      req.file.cloudinaryUrl = result.secure_url;
      req.file.cloudinaryPublicId = result.public_id;
      return next();
    } catch (error) {
      return next(error);
    }
  });
};

const uploadServiceTypeIcon = (req, res, next) => {
  uploadMemory.single("icon")(req, res, async (err) => {
    if (err) return next(err);
    if (!req.file) return next();

    try {
      const folder = "service_types";
      const result = await uploadBufferToCloudinary(req.file.buffer, {
        folder,
        resource_type: "image",
      });
      req.file.cloudinaryUrl = result.secure_url;
      req.file.cloudinaryPublicId = result.public_id;
      return next();
    } catch (error) {
      return next(error);
    }
  });
};

const uploadDocument = (req, res, next) => {
  uploadMemory.single("file")(req, res, async (err) => {
    if (err) return next(err);
    if (!req.file) return next();

    try {
      const folder = "documents";
      // For PDFs use raw resource type, but cloudinary can detect when resource_type: 'auto'
      const result = await uploadBufferToCloudinary(req.file.buffer, {
        folder,
        resource_type: "auto",
      });
      req.file.cloudinaryUrl = result.secure_url;
      req.file.cloudinaryPublicId = result.public_id;
      return next();
    } catch (error) {
      return next(error);
    }
  });
};

module.exports = {
  uploadServiceIcon,
  uploadServiceTypeIcon,
  uploadDocument,
};
