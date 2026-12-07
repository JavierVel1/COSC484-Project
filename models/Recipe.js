// AI assistance: Copilot (AI assistant using Copilot SDK in VS Code).
// Prompt: "Can you create a mongoBD for my project".

// This section loads Mongoose so this file can describe a recipe document.
const mongoose = require("mongoose");

// This section describes recipe ingredients and their amounts.
const ingredientSchema = new mongoose.Schema(
  {
    quantity: { type: Number, required: true },
    unit: { type: String, default: "" },
    name: { type: String, required: true }
  },
  { _id: false }
);

// This section describes the information saved for each recipe.
const recipeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    emoji: { type: String, default: "🍽️" },
    image: {
      type: String,
      validate: {
        validator: function (value) {
          return !value || /^https?:\/\/.+/i.test(value);
        },
        message: "Image must be an HTTP or HTTPS URL."
      }
    },
    colors: {
      type: [String],
      validate: {
        validator: function (value) {
          return value.length === 2;
        },
        message: "A recipe must have exactly two colors."
      }
    },
    cookTime: { type: Number, min: 0 },
    servings: { type: Number, min: 1 },
    mealTypes: {
      type: [String],
      enum: ["Breakfast", "Lunch", "Dinner", "Dessert"]
    },
    diet: { type: String, default: "" },
    tags: { type: [String], default: [] },
    difficulty: { type: String, default: "" },
    meats: { type: [String], default: [] },
    caption: { type: String, default: "" },
    ingredients: { type: [ingredientSchema], default: [] },
    steps: { type: [String], default: [] },
    likeCount: { type: Number, default: 0, min: 0 },
    calories: { type: Number, min: 0 },
    nutrition: {
      protein: { type: Number, min: 0 },
      carbs: { type: Number, min: 0 },
      fat: { type: Number, min: 0 },
      fiber: { type: Number, min: 0 },
      sugar: { type: Number, min: 0 },
      sodium: { type: Number, min: 0 },
      vitA: { type: Number, min: 0 },
      vitC: { type: Number, min: 0 },
      vitD: { type: Number, min: 0 },
      calcium: { type: Number, min: 0 },
      iron: { type: Number, min: 0 },
      potassium: { type: Number, min: 0 }
    },
    source: { type: String, enum: ["user", "themealdb"], default: "user" },
    mealDbId: { type: String },
    sourceUrl: { type: String },
    youtubeUrl: { type: String }
  },
  { timestamps: true }
);

// This section makes the Recipe model available to the rest of the app.
module.exports = mongoose.model("Recipe", recipeSchema);
