// ============================================================
// middleware/upload.js — Multer File Upload Configuration
// ============================================================
//
// WHAT IS MULTER?
//   Multer is middleware that handles multipart/form-data,
//   which is the encoding type used for file uploads.
//   It saves files to disk and adds file info to req.file
//
// FLOW:
//   1. User sends file via form/drag-drop
//   2. Multer receives the file
//   3. Validates: size, type
//   4. Saves to /uploads folder
//   5. Adds file info to req.file
//   6. Controller handles the rest
//
// ============================================================

const multer = require("multer");
const path = require("path");
const fs = require("fs");

// ─── Create uploads directory if it doesn't exist ───
const uploadDir = path.join(__dirname, "../../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// ─── Storage Configuration ───
// Controls WHERE and HOW files are saved
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename: timestamp-randomhex-originalname
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueSuffix}${ext}`);
  },
});

// ─── File Filter ───
// Only allow images and common document types
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/gif",
    "image/webp",
    "application/pdf",
    "text/plain",
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true); // Accept
  } else {
    cb(new Error("File type not allowed. Allowed: JPEG, PNG, GIF, WebP, PDF, TXT"), false);
  }
};

// ─── Create Multer Instance ───
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max
  },
});

module.exports = upload;
