// ============================================================
// routes/authRoutes.js — Authentication Routes
// ============================================================

const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const auth = require("../middleware/auth");
const { validateRequired, validateEmail, validatePassword } = require("../middleware/validate");

// POST /api/auth/register
router.post(
  "/register",
  validateRequired("username", "email", "password"),
  validateEmail,
  validatePassword,
  authController.register
);

// POST /api/auth/login
router.post(
  "/login",
  validateRequired("email", "password"),
  validateEmail,
  authController.login
);

// GET /api/auth/me (protected)
router.get("/me", auth, authController.getMe);

module.exports = router;
