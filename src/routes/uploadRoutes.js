const express = require("express");
const multer = require("multer");
const router = express.Router();
const uploadController = require("../controllers/uploadController");

const upload = multer({ storage: multer.memoryStorage() });

// POST /upload - form-data key: `file` (optionally `folder` in body)
router.post("/", upload.single("file"), uploadController.uploadFile);

module.exports = router;
