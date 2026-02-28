// ============================================================
// models/User.js — User Database Schema
// ============================================================
//
// WHAT IS A SCHEMA?
//   A schema is a BLUEPRINT for your data.
//   Like a form with specific fields:
//
//   ┌─────────────────────────────────┐
//   │ Registration Form               │
//   │                                 │
//   │ Username: _________ (required)  │
//   │ Email:    _________ (required)  │
//   │ Password: _________ (required)  │
//   │                                 │
//   │ If any field is empty → REJECT  │
//   │ If email is invalid → REJECT    │
//   └─────────────────────────────────┘
//
//   The schema enforces these rules AUTOMATICALLY.
//   Invalid data never reaches the database.
//
// WHAT IS A MODEL?
//   Schema = the blueprint (rules)
//   Model  = the constructor (creates documents from the blueprint)
//
//   Example:
//     const User = mongoose.model("User", userSchema);
//     const alice = await User.create({ username: "alice", ... });
//
//   This creates a document in the "users" collection
//   that MUST follow the schema rules.
//
// ============================================================

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// ─── Define the Schema ───
const userSchema = new mongoose.Schema(
  {
    // ═══════════════════════════════════
    // USERNAME
    // ═══════════════════════════════════
    // type: String     → must be text
    // required: true   → can't be empty
    // unique: true     → no duplicates allowed
    // trim: true       → removes spaces ("  alice  " → "alice")
    // minlength/maxlength → size limits
    //
    // The [true, "message"] format gives a custom error message:
    //   required: [true, "Username is required"]
    //   If someone tries to save without username,
    //   they get "Username is required" instead of a generic error.
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      trim: true,
      minlength: [3, "Username must be at least 3 characters"],
      maxlength: [30, "Username cannot exceed 30 characters"],
    },

    // ═══════════════════════════════════
    // EMAIL
    // ═══════════════════════════════════
    // lowercase: true → "Alice@Gmail.COM" becomes "alice@gmail.com"
    // match: [regex, message] → validates email format
    //
    // WHAT IS REGEX (Regular Expression)?
    //   A pattern that text must match.
    //   /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/
    //
    //   Breaking it down:
    //   [\w-\.]+  → "john.doe" (letters, numbers, dots, hyphens)
    //   @         → "@"
    //   ([\w-]+\.)+ → "gmail." (domain name)
    //   [\w-]{2,4} → "com" (2-4 letter extension)
    //
    //   ✅ Matches: alice@gmail.com, bob@company.co.in
    //   ❌ Rejects: alice@, @gmail.com, alice.gmail.com
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [
        /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/,
        "Please provide a valid email",
      ],
    },

    // ═══════════════════════════════════
    // PASSWORD
    // ═══════════════════════════════════
    // select: false → THIS IS CRUCIAL FOR SECURITY
    //
    // When you query users:
    //   const users = await User.find();
    //
    // WITHOUT select: false:
    //   [{ username: "alice", email: "...", password: "$2a$10$..." }]
    //   ← Password is exposed! Security risk!
    //
    // WITH select: false:
    //   [{ username: "alice", email: "..." }]
    //   ← Password is HIDDEN by default!
    //
    // To include password when needed (like during login):
    //   const user = await User.findOne({ email }).select("+password");
    //   The "+" explicitly includes the hidden field.
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false,
    },

    // ═══════════════════════════════════
    // AVATAR (Profile Picture URL)
    // ═══════════════════════════════════
    avatar: {
      type: String,
      default: "",
    },

    // ═══════════════════════════════════
    // STATUS (Online/Offline)
    // ═══════════════════════════════════
    // enum: restricts to ONLY these values
    // Trying to set status = "busy" → Mongoose rejects it
    status: {
      type: String,
      enum: ["online", "offline"],
      default: "offline",
    },

    // ═══════════════════════════════════
    // LAST SEEN
    // ═══════════════════════════════════
    lastSeen: {
      type: Date,
      default: Date.now,
    },
  },
  {
    // ═══════════════════════════════════
    // SCHEMA OPTIONS
    // ═══════════════════════════════════
    // timestamps: true automatically adds:
    //   createdAt: Date (when document was created)
    //   updatedAt: Date (when document was last modified)
    //
    // You don't need to manage these manually!
    timestamps: true,
  }
);

// ============================================================
// PRE-SAVE MIDDLEWARE — Hash Password Before Saving
// ============================================================
//
// WHAT IS MIDDLEWARE (HOOK)?
//   Code that runs AUTOMATICALLY before or after an operation.
//   "pre-save" = runs BEFORE the document is saved to database.
//
// WHY HASH PASSWORDS?
//
//   ❌ Without hashing (DANGEROUS):
//   Database stores: { password: "mypassword123" }
//   If database is hacked → attacker sees ALL passwords!
//
//   ✅ With hashing (SECURE):
//   Database stores: { password: "$2a$10$xJ3kE7gq..." }
//   If database is hacked → attacker sees random gibberish!
//   The hash is ONE-WAY — you CANNOT reverse it.
//
// HOW BCRYPT WORKS:
//
//   "mypassword123"
//        ↓
//   bcrypt.genSalt(10)  → creates random "salt" (extra randomness)
//        ↓
//   bcrypt.hash(password, salt) → "$2a$10$xJ3kE7gq..."
//        ↓
//   Saved to database (original password is gone forever)
//
// WHAT IS A "SALT"?
//   Without salt: "password123" always hashes to the same thing.
//   An attacker could pre-compute hashes for common passwords.
//
//   With salt: A random string is added BEFORE hashing.
//   "password123" + "random_salt_1" → Hash A
//   "password123" + "random_salt_2" → Hash B
//   Same password, DIFFERENT hashes! Much more secure.
//
// WHAT DOES isModified("password") DO?
//   Only hash if the password field was actually changed.
//   
//   Example: User updates their username.
//     user.username = "new_name";
//     await user.save();  ← pre-save hook runs
//   
//   Without isModified check:
//     Password gets re-hashed (hash of a hash) → login breaks!
//   
//   With isModified check:
//     Password wasn't changed → skip hashing → login still works!

userSchema.pre("save", async function (next) {
  // If password wasn't modified, skip hashing
  if (!this.isModified("password")) {
    return next();
  }

  // Generate salt (10 rounds = industry standard)
  const salt = await bcrypt.genSalt(10);

  // Hash the password
  this.password = await bcrypt.hash(this.password, salt);

  // Continue to save the document
  next();
});

// ============================================================
// INSTANCE METHOD — Compare Password (for Login)
// ============================================================
//
// WHAT IS AN INSTANCE METHOD?
//   A function attached to EVERY document created from this model.
//
//   const user = await User.findOne({ email });
//   user.comparePassword("entered_password");
//   ↑ This method is available because we defined it below.
//
// HOW LOGIN WORKS:
//   1. User enters email + password
//   2. We find the user: User.findOne({ email }).select("+password")
//   3. We compare: user.comparePassword("entered_password")
//   4. bcrypt.compare() hashes "entered_password" with same salt
//      and checks if the result matches the stored hash
//   5. Returns true (match) or false (wrong password)
//
// WHY NOT JUST COMPARE STRINGS?
//   We can't do: password === user.password
//   Because user.password is HASHED!
//   "mypassword123" !== "$2a$10$xJ3kE7gq..."
//   bcrypt.compare() knows how to compare a plain string with a hash.

userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// ============================================================
// CREATE & EXPORT THE MODEL
// ============================================================
//
// mongoose.model("User", userSchema) does two things:
//   1. Creates a "users" collection in MongoDB
//      (auto-pluralized and lowercased: "User" → "users")
//   2. Returns a Model constructor for creating/querying documents
//
// USAGE IN OTHER FILES:
//   const User = require("./models/User");
//
//   // Create a user
//   const user = await User.create({ username, email, password });
//
//   // Find a user
//   const user = await User.findOne({ email });
//
//   // Find all users
//   const users = await User.find();
//
//   // Update a user
//   await User.findByIdAndUpdate(id, { status: "online" });
//
//   // Delete a user
//   await User.findByIdAndDelete(id);

const User = mongoose.model("User", userSchema);

module.exports = User;