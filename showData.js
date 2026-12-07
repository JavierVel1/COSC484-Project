// AI assistance: Copilot (AI assistant using Copilot SDK in VS Code).
// Prompt: "Can you create a mongoBD for my project".

// This section connects to MongoDB and loads each collection model.
const connectDatabase = require("./db");
const mongoose = require("mongoose");
const User = require("./models/User");
const Recipe = require("./models/Recipe");
const Like = require("./models/Like");
const SavedRecipe = require("./models/SavedRecipe");
const Comment = require("./models/Comment");
const Follow = require("./models/Follow");
const Message = require("./models/Message");

// This function prints a collection count and its contents in readable JSON.
async function showCollection(label, model) {
  const records = await model.find().lean();
  console.log("\n" + label + ": " + records.length);

  if (records.length === 0) {
    console.log("No data yet");
    return;
  }

  console.log(JSON.stringify(records, null, 2));
}

// This section prints every collection and disconnects when it is done.
async function showDatabase() {
  await connectDatabase();
  await showCollection("Users", User);
  await showCollection("Recipes", Recipe);
  await showCollection("Likes", Like);
  await showCollection("Saved recipes", SavedRecipe);
  await showCollection("Comments", Comment);
  await showCollection("Follows", Follow);
  await showCollection("Messages", Message);
}

// This section reports errors clearly and closes the database connection.
showDatabase()
  .catch(function (error) {
    console.error("Could not display database data:", error.message);
    process.exitCode = 1;
  })
  .finally(function () {
    mongoose.disconnect();
  });
