// ============================================================
// config/db.js — MongoDB Database Connection
// ============================================================
//
// WHAT DOES THIS FILE DO?
//   Connects your Node.js app to MongoDB using Mongoose.
//
// WHAT IS MONGOOSE?
//   MongoDB alone is "schemaless" — you can store ANYTHING:
//     { name: "Alice", age: 25 }
//     { naem: 123, ag: true }     ← typos, wrong types, no error!
//
//   Mongoose adds STRUCTURE on top of MongoDB:
//     ✓ Schemas   → define what data SHOULD look like
//     ✓ Validation → reject invalid data automatically
//     ✓ Methods    → attach functions to documents
//     ✓ Middleware  → run code before/after saving
//
//   Think of it this way:
//     MongoDB  = empty filing cabinet (stores anything)
//     Mongoose = labeled folders inside (organized, validated)
//
// CONNECTION FLOW:
//   server.js starts
//       ↓
//   calls connectDB() from this file
//       ↓
//   mongoose.connect() tries to reach MongoDB
//       ↓
//   Success? → Server starts listening
//   Failure? → App stops with clear error
//
// ============================================================

const mongoose = require("mongoose");
const { mongoUri } = require("./env"); // Get MongoDB URL from env.js

// ─── Connect to MongoDB ───
// This function is async because connecting to a database
// takes time (network call). We use await to wait for it.
const connectDB = async () => {
  try {
    // mongoose.connect() returns a Promise
    // It tries to establish a connection to MongoDB
    //
    // mongoUri comes from .env file:
    //   "mongodb://localhost:27017/realtime-chat"
    //          ↑              ↑         ↑
    //     protocol        host:port   database name
    //
    // If the "realtime-chat" database doesn't exist,
    // MongoDB creates it automatically on first write!
    const conn = await mongoose.connect(mongoUri);

    // If we reach here, connection was successful
    console.log(`\n✅ MongoDB Connected Successfully`);
    console.log(`   Host: ${conn.connection.host}`);
    console.log(`   Database: ${conn.connection.name}\n`);
  } catch (error) {
    // If connection fails, show helpful error messages
    console.error(`\n❌ MongoDB Connection Failed!`);
    console.error(`   Error: ${error.message}\n`);

    // ─── Common Errors & Fixes ───
    if (error.message.includes("ECONNREFUSED")) {
      console.error(`   🔧 FIX: MongoDB is not running!`);
      console.error(`   Run: brew services start mongodb-community\n`);
    }

    if (error.message.includes("ENOTFOUND")) {
      console.error(`   🔧 FIX: Check your MONGO_URI in .env file`);
      console.error(`   Current: ${mongoUri}\n`);
    }

    if (error.message.includes("authentication")) {
      console.error(`   🔧 FIX: Wrong username/password in MONGO_URI\n`);
    }

    // Stop the app — can't work without a database
    process.exit(1);
  }
};

module.exports = connectDB;