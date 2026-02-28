// ============================================================
// controllers/userController.js — User Profile Handlers
// ============================================================
//
// WHAT DOES THIS FILE HANDLE?
//   - Get my profile        (GET /api/users/profile)
//   - Update my profile     (PUT /api/users/profile)
//   - Get any user by ID    (GET /api/users/:userId)
//
// WHY NO userService.js?
//   For rooms and messages, we have complex business rules:
//     - Check membership, validate ownership, pagination, etc.
//     - These rules are reused by Socket.IO later.
//
//   For user profiles, the logic is simple:
//     - Find user, update user — that's it.
//     - No complex rules to share with Socket.IO.
//
//   So we put the simple DB calls directly in the controller.
//   This is a PRACTICAL decision, not laziness!
//
//   RULE OF THUMB:
//     Complex logic → Service layer (roomService, messageService)
//     Simple CRUD   → Controller is fine (userController)
//
//   You can always extract to a service later if it grows.
//
// ============================================================

const User = require("../models/User");
const ApiError = require("../utils/ApiError");

// ============================================================
// GET MY PROFILE
// ============================================================
// Route: GET /api/users/profile
// Auth:  Required
//
// Returns the logged-in user's full profile.
// req.user is already set by auth middleware,
// but it might not have ALL fields (depends on what auth loads).
// So we fetch the fresh, complete profile from the database.

const getProfile = async (req, res, next) => {
  try {
    // ─── Fetch fresh user data from DB ───
    const user = await User.findById(req.user._id);
    //                                ↑ req.user._id comes from auth middleware
    //                                  (it decoded the JWT and found the user)

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    res.status(200).json({
      success: true,
      data: {
        id: user._id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        status: user.status,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// UPDATE MY PROFILE
// ============================================================
// Route: PUT /api/users/profile
// Body:  { username: "newName", avatar: "url", status: "Busy" }
// Auth:  Required
//
// WHICH FIELDS CAN BE UPDATED?
//   Only: username, avatar, status
//   NOT:  email, password, _id
//
//   We explicitly pick allowed fields to prevent
//   users from modifying fields they shouldn't.
//
// SECURITY: WHY NOT JUST DO User.findByIdAndUpdate(id, req.body)?
//
//   If we did that, a malicious user could send:
//     { username: "hacker", role: "admin", email: "stolen@email.com" }
//   and overwrite protected fields!
//
//   By manually picking fields, we WHITELIST what can change:
//     Only username, avatar, status — nothing else.
//
//   This is called the "whitelist approach" and is a
//   SECURITY BEST PRACTICE in all web applications.
//
// WHAT IS findByIdAndUpdate's { new: true }?
//   By default, findByIdAndUpdate returns the OLD document.
//   { new: true } tells MongoDB to return the UPDATED document instead.
//
//   Without { new: true }:
//     user.username = "oldName"  ← returns the old data!
//
//   With { new: true }:
//     user.username = "newName"  ← returns the updated data ✓

const updateProfile = async (req, res, next) => {
  try {
    // ─── Step 1: Whitelist allowed fields ───
    const allowedFields = {};

    if (req.body.username) allowedFields.username = req.body.username;
    if (req.body.avatar) allowedFields.avatar = req.body.avatar;
    if (req.body.status) allowedFields.status = req.body.status;
    //                      ↑ Only these 3 fields can be updated
    //                        Even if someone sends { role: "admin" },
    //                        it gets ignored completely.

    // ─── Step 2: Check if there's anything to update ───
    if (Object.keys(allowedFields).length === 0) {
      throw new ApiError(400, "Please provide at least one field to update");
      //                  ↑ 400 = Bad Request (client sent invalid data)
    }

    // ─── Step 3: Check if username is taken (if changing username) ───
    if (allowedFields.username) {
      const existingUser = await User.findOne({
        username: allowedFields.username,
        _id: { $ne: req.user._id },
        //      ↑ $ne = "not equal"
        //        Find user with this username BUT not the current user.
        //        Because if I'm "Alice" and I submit "Alice" again,
        //        I shouldn't get a "username taken" error for my own name!
      });

      if (existingUser) {
        throw new ApiError(409, "Username is already taken");
      }
    }

    // ─── Step 4: Update and return ───
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      allowedFields,
      {
        new: true,            // Return updated document (not old one)
        runValidators: true,  // Run Mongoose schema validators on update
        //                       e.g., minlength on username still enforced
      }
    );

    res.status(200).json({
      success: true,
      data: {
        id: updatedUser._id,
        username: updatedUser.username,
        email: updatedUser.email,
        avatar: updatedUser.avatar,
        status: updatedUser.status,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET USER BY ID (public profile)
// ============================================================
// Route: GET /api/users/:userId
// Auth:  Required
//
// Used to view another user's profile.
// Returns only PUBLIC information (no email).
//
// WHY HIDE EMAIL?
//   Email is private/sensitive information.
//   When viewing someone else's profile, you should only
//   see their public info: username, avatar, status.
//   Only the user themselves can see their own email
//   (via GET /api/users/profile).

const getUserById = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    // Return only PUBLIC fields (no email!)
    res.status(200).json({
      success: true,
      data: {
        id: user._id,
        username: user.username,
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

module.exports = {
  getProfile,
  updateProfile,
  getUserById,
};