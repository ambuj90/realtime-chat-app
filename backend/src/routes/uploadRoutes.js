// ============================================================
// routes/uploadRoutes.js — File Upload Routes
// ============================================================

const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const upload = require("../middleware/upload");
const { uploadLimiter } = require("../middleware/rateLimiter");
const uploadService = require("../services/uploadService");

// POST /api/upload — Upload a single file
// Uses multer middleware to handle the file
// "file" is the field name expected from the frontend
router.post("/", auth, uploadLimiter, upload.single("file"), (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }

    const fileData = uploadService.getFileData(req.file);

    res.status(200).json({
      success: true,
      data: fileData,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
