// ============================================================
// services/uploadService.js — File Storage + URL Generation
// ============================================================
//
// Handles file metadata and URL generation after Multer
// saves the file to disk.
//
// ============================================================

const path = require("path");
const fs = require("fs");

// Generate the public URL for an uploaded file
const getFileUrl = (filename) => {
  return `/uploads/${filename}`;
};

// Get file type category from mimetype
const getFileType = (mimetype) => {
  if (mimetype.startsWith("image/")) return "image";
  if (mimetype === "application/pdf") return "pdf";
  return "file";
};

// Build file metadata object from multer's req.file
const getFileData = (file) => {
  if (!file) return null;

  return {
    url: getFileUrl(file.filename),
    originalName: file.originalname,
    mimetype: file.mimetype,
    size: file.size,
    type: getFileType(file.mimetype),
  };
};

// Delete a file from disk (for cleanup)
const deleteFile = (filename) => {
  const filepath = path.join(__dirname, "../../uploads", filename);
  if (fs.existsSync(filepath)) {
    fs.unlinkSync(filepath);
  }
};

module.exports = {
  getFileUrl,
  getFileType,
  getFileData,
  deleteFile,
};
