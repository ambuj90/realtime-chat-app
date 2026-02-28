// ============================================================
// middleware/validate.js — Input Validation Middleware
// ============================================================

const ApiError = require("../utils/ApiError");

// Validate required fields exist in req.body
const validateRequired = (...fields) => {
  return (req, res, next) => {
    const missing = fields.filter((field) => !req.body[field]);
    if (missing.length > 0) {
      return next(new ApiError(400, `Missing required fields: ${missing.join(", ")}`));
    }
    next();
  };
};

// Validate email format
const validateEmail = (req, res, next) => {
  const { email } = req.body;
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return next(new ApiError(400, "Invalid email format"));
  }
  next();
};

// Validate password length
const validatePassword = (req, res, next) => {
  const { password } = req.body;
  if (password && password.length < 6) {
    return next(new ApiError(400, "Password must be at least 6 characters"));
  }
  next();
};

module.exports = {
  validateRequired,
  validateEmail,
  validatePassword,
};
