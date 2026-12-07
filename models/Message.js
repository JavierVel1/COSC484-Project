// AI assistance: Copilot (AI assistant using Copilot SDK in VS Code).
// Prompt: "Can you create a mongoBD for my project".

// This section loads Mongoose so this file can describe a message document.
const mongoose = require("mongoose");

// This section describes a message, which can include a shared recipe.
const messageSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, trim: true },
    sharedRecipe: { type: mongoose.Schema.Types.ObjectId, ref: "Recipe" },
    read: { type: Boolean, default: false }
  },
  { timestamps: true }
);

// This section makes the Message model available to the rest of the app.
module.exports = mongoose.model("Message", messageSchema);
