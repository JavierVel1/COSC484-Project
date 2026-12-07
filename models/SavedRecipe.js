// AI assistance: Copilot (AI assistant using Copilot SDK in VS Code).
// Prompt: "Can you create a mongoBD for my project".

// This section loads Mongoose so this file can describe a saved recipe document.
const mongoose = require("mongoose");

// This section describes which user saved which recipe and prevents duplicate saves.
const savedRecipeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    recipe: { type: mongoose.Schema.Types.ObjectId, ref: "Recipe", required: true }
  },
  { timestamps: true }
);
savedRecipeSchema.index({ user: 1, recipe: 1 }, { unique: true });

// This section makes the SavedRecipe model available to the rest of the app.
module.exports = mongoose.model("SavedRecipe", savedRecipeSchema);
