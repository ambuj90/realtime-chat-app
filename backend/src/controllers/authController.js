// ============================================================
// controllers/authController.js — Authentication Controller
// ============================================================
//
// WHAT IS A CONTROLLER?
//   The controller is the WAITER in our restaurant analogy:
//     1. Takes the order (extracts data from request)
//     2. Gives order to the chef (calls the service)
//     3. Brings food to the customer (sends response)
//
//   The waiter does NOT cook. The chef (service) does.
//
// CONTROLLER vs SERVICE:
//
//   Controller KNOWS about HTTP:
//     ✓ req.body, req.params, req.user
//     ✓ res.status(200).json(...)
//     ✓ HTTP status codes
//
//   Service does NOT know about HTTP:
//     ✓ Pure business logic
//     ✓ Database operations
//     ✓ Data validation rules
//     ✗ No req, no res
//
// WHY THIS SEPARATION?
//
//   Imagine you later add a Socket.IO handler for registration:
//
//   REST API way (controller):
//     const { username, email, password } = req.body;
//     const result = await authService.register({ username, email, password });
//     res.json(result);
//
//   Socket.IO way (socket handler):
//     socket.on("register", async (data) => {
//       const result = await authService.register(data);
//       socket.emit("registered", result);
//     });
//
//   SAME service, DIFFERENT delivery methods!
//   If the logic was inside the controller, you'd copy-paste it.
//
// ============================================================

const authService = require("../services/authService");

// ============================================================
// REGISTER — POST /api/auth/register
// ============================================================
//
// REQUEST:
//   POST http://localhost:4000/api/auth/register
//   Body: { "username": "alice", "email": "alice@gmail.com", "password": "mypass123" }
//
// RESPONSE (success):
//   Status: 201 Created
//   {
//     "success": true,
//     "message": "Registration successful",
//     "token": "eyJhbGciOiJI...",
//     "user": { "id": "...", "username": "alice", "email": "alice@gmail.com" }
//   }
//
// RESPONSE (error):
//   Status: 400/409
//   { "success": false, "message": "Email is already registered" }
//
// FLOW:
//   req.body → extract data → validate → call service → send response
//
const register = async (req, res, next) => {
  try {
    // ─── Step 1: Extract data from request body ───
    // req.body is populated by express.json() middleware in server.js
    const { username, email, password } = req.body;

    // ─── Step 2: Basic validation ───
    // Check if all required fields are present
    // More detailed validation (email format, password strength)
    // is handled by Mongoose schema in User.js
    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide username, email and password",
      });
    }

    // ─── Step 3: Call the service ───
    // authService.register() handles:
    //   - Check for duplicate email/username
    //   - Create user (password auto-hashed by model)
    //   - Generate JWT token
    //   - Return { token, user }
    const result = await authService.register({ username, email, password });

    // ─── Step 4: Send success response ───
    // 201 = "Created" (new resource was created successfully)
    res.status(201).json({
      success: true,
      message: "Registration successful",
      token: result.token,
      user: result.user,
    });
  } catch (error) {
    // ─── Pass error to global error handler ───
    // next(error) sends the error to errorHandler.js
    // which formats it and sends the proper HTTP response
    next(error);
  }
};

// ============================================================
// LOGIN — POST /api/auth/login
// ============================================================
//
// REQUEST:
//   POST http://localhost:4000/api/auth/login
//   Body: { "email": "alice@gmail.com", "password": "mypass123" }
//
// RESPONSE (success):
//   Status: 200 OK
//   {
//     "success": true,
//     "message": "Login successful",
//     "token": "eyJhbGciOiJI...",
//     "user": { "id": "...", "username": "alice", "email": "alice@gmail.com" }
//   }
//
// RESPONSE (error):
//   Status: 401 Unauthorized
//   { "success": false, "message": "Invalid email or password" }
//
const login = async (req, res, next) => {
  try {
    // ─── Step 1: Extract data ───
    const { email, password } = req.body;

    // ─── Step 2: Basic validation ───
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password",
      });
    }

    // ─── Step 3: Call the service ───
    // authService.login() handles:
    //   - Find user by email
    //   - Compare password with hash
    //   - Generate JWT token
    //   - Return { token, user }
    const result = await authService.login({ email, password });

    // ─── Step 4: Send success response ───
    // 200 = "OK" (request succeeded)
    res.status(200).json({
      success: true,
      message: "Login successful",
      token: result.token,
      user: result.user,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET CURRENT USER — GET /api/auth/me
// ============================================================
//
// PURPOSE: Get the currently logged-in user's profile.
//   The frontend calls this after page refresh to verify
//   the stored token is still valid and get user data.
//
// REQUEST:
//   GET http://localhost:4000/api/auth/me
//   Headers: { Authorization: "Bearer eyJhbGciOiJI..." }
//
// This route is PROTECTED — the auth middleware (File 5)
// verifies the token and attaches user to req.user
//
const getMe = async (req, res, next) => {
  try {
    // req.user is set by the auth middleware (File 5)
    // It contains the full user document (without password)
    const user = req.user;

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        status: user.status,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// EXPORT
// ============================================================
// Routes file will import these:
//   const authController = require("../controllers/authController");
//   router.post("/register", authController.register);
//   router.post("/login", authController.login);
//   router.get("/me", authMiddleware, authController.getMe);

module.exports = {
  register,
  login,
  getMe,
};