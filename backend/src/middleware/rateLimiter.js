// ============================================================
// middleware/rateLimiter.js — Rate Limiting
// ============================================================
//
// WHY RATE LIMITING?
//   Prevents abuse: stops users from flooding the server
//   with too many requests (spam, brute force attacks, etc.)
//
// HOW IT WORKS:
//   Tracks requests per IP address in a time window.
//   If too many requests → returns 429 Too Many Requests.
//
// ============================================================

const rateLimit = require("express-rate-limit");

// ─── General API rate limiter ───
// 100 requests per 15 minutes per IP
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: {
    success: false,
    message: "Too many requests. Please try again after 15 minutes.",
  },
  standardHeaders: true, // Return rate limit info in headers
  legacyHeaders: false,
});

// ─── Strict limiter for auth routes ───
// 10 attempts per 15 minutes (prevents brute force login)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    message: "Too many login attempts. Please try again after 15 minutes.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// ─── Upload limiter ───
// 20 uploads per 15 minutes
const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: {
    success: false,
    message: "Too many uploads. Please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = {
  apiLimiter,
  authLimiter,
  uploadLimiter,
};
