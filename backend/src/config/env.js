// ============================================================
// config/env.js — Environment Variable Loader & Validator
// ============================================================
//
// WHAT DOES THIS FILE DO?
//   1. Loads the .env file using the "dotenv" package
//   2. Checks that all REQUIRED variables exist
//   3. Exports a clean config object for the rest of the app
//
// WHY NOT JUST USE process.env DIRECTLY?
//
//   Problem 1: Typos fail silently
//     process.env.MNGO_URI  ← typo! Returns undefined, no error
//     Your app breaks later with a confusing error message.
//
//   Problem 2: Scattered across files
//     Without this file, you'd write process.env.MONGO_URI
//     in 10 different files. If the variable name changes,
//     you'd update 10 files.
//
//   Solution: This file validates ONCE, exports ONCE.
//     const { mongoUri } = require("./config/env");
//     Now if MONGO_URI is missing → app crashes immediately
//     with a CLEAR error message (fail fast principle).
//
// FLOW:
//   .env file → dotenv loads it → this file validates → exports config
//              
// ============================================================

const dotenv = require("dotenv");

// ─── Step 1: Load .env file ───
// dotenv.config() reads the .env file and adds each
// KEY=VALUE pair to the process.env object.
//
// BEFORE: process.env.MONGO_URI → undefined
// AFTER:  process.env.MONGO_URI → "mongodb://localhost:27017/realtime-chat"
dotenv.config();

// ─── Step 2: Validate Required Variables ───
// These variables MUST exist. If any is missing,
// the app stops immediately with a clear error.
const requiredVars = ["MONGO_URI", "JWT_SECRET"];

requiredVars.forEach((varName) => {
  if (!process.env[varName]) {
    // ❌ Missing variable → crash with clear message
    console.error(`\n❌ FATAL: Missing environment variable: ${varName}`);
    console.error(`   Fix: Add ${varName}=your_value to backend/.env file\n`);
    process.exit(1); // Exit code 1 = error
  }
});

// ─── Step 3: Export Clean Config Object ───
// Instead of writing process.env.MONGO_URI everywhere,
// you import this and use config.mongoUri
//
// USAGE IN OTHER FILES:
//   const config = require("./config/env");
//   console.log(config.port);      // 4000
//   console.log(config.mongoUri);  // mongodb://localhost:27017/...
module.exports = {
  port: process.env.PORT || 4000,
  nodeEnv: process.env.NODE_ENV || "development",
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpire: process.env.JWT_EXPIRE || "7d",
  clientUrl: process.env.CLIENT_URL || "http://localhost:3000",
};