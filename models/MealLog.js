// AI assistance: Copilot (AI assistant using Copilot SDK in VS Code).
// Prompt: "Can you create a mongoBD for my project".

// This section loads Mongoose so this file can describe a logged meal.
const mongoose = require("mongoose");

// This section describes the meal, user, servings, and date saved in the database.
const mealLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    recipe: { type: mongoose.Schema.Types.ObjectId, ref: "Recipe", required: true },
    servings: { type: Number, required: true, min: 0.25, max: 20 },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ }
  },
  { timestamps: true }
);

// This section makes the MealLog model available to the rest of the app.
module.exports = mongoose.model("MealLog", mealLogSchema);
