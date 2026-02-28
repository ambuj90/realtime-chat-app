// ============================================================
// routes/userRoutes.js — User Routes
// ============================================================

const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const auth = require("../middleware/auth");

// GET /api/users/profile — Get current user's profile
router.get("/profile", auth, userController.getProfile);

// PUT /api/users/profile — Update current user's profile
router.put("/profile", auth, userController.updateProfile);

module.exports = router;
