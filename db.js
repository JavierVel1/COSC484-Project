// AI assistance: Copilot (AI assistant using Copilot SDK in VS Code).
// Prompt: "Can you create a mongoBD for my project".

// This section loads the database address from the local .env file.
require("dotenv").config();
const mongoose = require("mongoose");

// This function connects to MongoDB and reports whether it worked.
async function connectDatabase() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    const error = new Error("MONGODB_URI is missing. Copy .env.example to .env and set it.");
    console.error("MongoDB connection failed:", error.message);
    throw error;
  }

  try {
    await mongoose.connect(uri);
    console.log("MongoDB connected successfully.");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    throw error;
  }
}

// This section makes the connection function available to the other files.
module.exports = connectDatabase;
