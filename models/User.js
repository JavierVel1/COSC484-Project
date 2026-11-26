// This section loads Mongoose so this file can describe a user document.
const mongoose = require("mongoose");

// This section describes the information saved for each user.
const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true },
    bio: { type: String, default: "" }
  },
  { timestamps: true }
);

// This section makes the User model available to the rest of the app.
module.exports = mongoose.model("User", userSchema);
