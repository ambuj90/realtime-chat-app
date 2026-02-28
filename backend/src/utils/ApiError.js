// ============================================================
// utils/ApiError.js — Custom Error Class
// ============================================================
//
// WHAT IS THIS?
//   A custom Error class that includes HTTP status codes.
//
// WHY DO WE NEED THIS?
//
//   JavaScript's built-in Error only has a message:
//     throw new Error("User not found");
//     // { message: "User not found" }
//     // ← No status code! Server doesn't know to send 404.
//
//   Our ApiError adds a statusCode:
//     throw new ApiError(404, "User not found");
//     // { statusCode: 404, message: "User not found" }
//     // ← Now the error handler knows to send 404!
//
// HOW IT'S USED IN THE APP:
//
//   In a controller or service:
//     if (!user) {
//       throw new ApiError(404, "User not found");
//     }
//
//   The error "bubbles up" to the global error handler:
//     app.use((err, req, res, next) => {
//       res.status(err.statusCode).json({ message: err.message });
//     });
//
//   Client receives:
//     HTTP 404
//     { success: false, message: "User not found" }
//
//
// COMMON HTTP STATUS CODES:
//
//   ┌──────┬──────────────────────┬────────────────────────────────┐
//   │ Code │ Name                 │ When to use                    │
//   ├──────┼──────────────────────┼────────────────────────────────┤
//   │ 200  │ OK                   │ Request succeeded              │
//   │ 201  │ Created              │ New resource created (signup)  │
//   │ 400  │ Bad Request          │ Invalid input from user        │
//   │ 401  │ Unauthorized         │ Not logged in / bad token      │
//   │ 403  │ Forbidden            │ Logged in but no permission    │
//   │ 404  │ Not Found            │ Resource doesn't exist         │
//   │ 409  │ Conflict             │ Duplicate (email exists)       │
//   │ 500  │ Internal Server Error│ Something broke on server      │
//   └──────┴──────────────────────┴────────────────────────────────┘
//
//   EASY WAY TO REMEMBER:
//     2xx = ✅ Success (everything worked)
//     4xx = ❌ Client's fault (bad input, not logged in)
//     5xx = 💥 Server's fault (bug, database down)
//
// ============================================================

class ApiError extends Error {
  // ─── Constructor ───
  // Called when you write: new ApiError(404, "Not found")
  //
  // "extends Error" means ApiError IS an Error, with extras.
  // super(message) calls the parent Error constructor
  // to set the .message property.
  constructor(statusCode, message) {
    super(message);

    // ─── Status Code ───
    // HTTP status code (400, 401, 404, 500, etc.)
    this.statusCode = statusCode;

    // ─── Status String ───
    // "fail" for 4xx errors (client's fault)
    // "error" for 5xx errors (server's fault)
    //
    // This helps the frontend differentiate between:
    //   "You sent bad data" (fail → show form error)
    //   "Something broke" (error → show generic error page)
    this.status = statusCode >= 400 && statusCode < 500 ? "fail" : "error";

    // ─── Stack Trace ───
    // Captures WHERE the error was created in your code.
    // Useful for debugging:
    //   ApiError: User not found
    //     at userService.js:42
    //     at userController.js:15
    Error.captureStackTrace(this, this.constructor);
  }
}

// ============================================================
// USAGE EXAMPLES (you'll use these in Phase 2 & 3)
// ============================================================
//
// EXAMPLE 1 — User not found (404):
//   const user = await User.findById(id);
//   if (!user) {
//     throw new ApiError(404, "User not found");
//   }
//
// EXAMPLE 2 — Invalid input (400):
//   if (!email || !password) {
//     throw new ApiError(400, "Email and password are required");
//   }
//
// EXAMPLE 3 — Not logged in (401):
//   if (!token) {
//     throw new ApiError(401, "Please login to access this resource");
//   }
//
// EXAMPLE 4 — Duplicate email (409):
//   const existingUser = await User.findOne({ email });
//   if (existingUser) {
//     throw new ApiError(409, "Email already registered");
//   }
//
// EXAMPLE 5 — No permission (403):
//   if (room.admin.toString() !== userId) {
//     throw new ApiError(403, "Only the admin can delete this room");
//   }

module.exports = ApiError;