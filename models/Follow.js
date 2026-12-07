// AI assistance: Copilot (AI assistant using Copilot SDK in VS Code).
// Prompt: "Can you create a mongoBD for my project".

// This section loads Mongoose so this file can describe a follow document.
const mongoose = require("mongoose");

// This section describes who follows whom and prevents following yourself.
const followSchema = new mongoose.Schema(
  {
    follower: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    following: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      validate: {
        validator: function (value) {
          return !this.follower || !value.equals(this.follower);
        },
        message: "A user cannot follow themselves."
      }
    }
  },
  { timestamps: true }
);
followSchema.index({ follower: 1, following: 1 }, { unique: true });

// This section makes the Follow model available to the rest of the app.
module.exports = mongoose.model("Follow", followSchema);
