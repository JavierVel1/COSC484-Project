// AI assistance: Copilot (AI assistant using Copilot SDK in VS Code).
// Prompt: "Can you create a mongoBD for my project".

// This section loads the server tools and the database connection.
require("dotenv").config();
const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const connectDatabase = require("./db");
const User = require("./models/User");
const Recipe = require("./models/Recipe");
const Like = require("./models/Like");
const SavedRecipe = require("./models/SavedRecipe");
const Comment = require("./models/Comment");
const Follow = require("./models/Follow");
const Message = require("./models/Message");
const MealLog = require("./models/MealLog");

// This section creates the web server and lets it read JSON form requests.
const app = express();
const port = 3000;
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// This section serves the existing site and the login page from the src folder.
app.use(express.static(path.join(__dirname, "src"), { index: "login.html" }));

// This route creates an account and reports duplicate names or email addresses.
app.post("/signup", async function (request, response) {
  // TEAMMATES: add password hashing here.
  const username = request.body.username;
  const email = request.body.email;
  const password = request.body.password;

  if (!username || !email || !password) {
    return response.status(400).json({ message: "Username, email, and password are required." });
  }

  try {
    const user = await User.create({
      username: username,
      email: email,
      password: password,
      bio: request.body.bio || "New to Plated and ready to share my first recipe."
    });

    return response.status(201).json({
      message: "Welcome, " + user.username + "!",
      username: user.username,
      user: {
        username: user.username,
        bio: user.bio
      }
    });
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0];
      const message = field === "email" ? "Email already in use." : "Username already in use.";
      return response.status(409).json({ message: message });
    }

    if (error.name === "ValidationError") {
      return response.status(400).json({ message: error.message });
    }

    console.error("Sign-up failed:", error.message);
    return response.status(500).json({ message: "Unable to create the account right now." });
  }
});

// This route checks the submitted email and password and welcomes a matching user.
app.post("/login", async function (request, response) {
  // TEAMMATES: add password hashing here.
  const email = request.body.email;
  const password = request.body.password;

  if (!email || !password) {
    return response.status(400).json({ message: "Email and password are required." });
  }

  try {
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user || user.password !== password) {
      return response.status(401).json({ message: "Wrong email or password." });
    }

    return response.json({
      message: "Welcome, " + user.username + "!",
      username: user.username,
      user: {
        username: user.username,
        bio: user.bio
      }
    });
  } catch (error) {
    console.error("Login failed:", error.message);
    return response.status(500).json({ message: "Unable to log in right now." });
  }
});

// This route loads one user's profile, recipes, saved recipes, and messages.
app.get("/api/site-data", async function (request, response) {
  const username = request.query.username;

  if (!username) {
    return response.status(400).json({ message: "A username is required." });
  }

  try {
    const user = await User.findOne({ username: username });

    if (!user) {
      return response.status(404).json({ message: "User not found." });
    }

    const results = await Promise.all([
      User.find().select("username bio").lean(),
      Recipe.find().populate("author", "username").lean(),
      Comment.find().populate("author", "username").lean(),
      SavedRecipe.find({ user: user._id }).select("recipe").lean(),
      Like.find({ user: user._id }).select("recipe").lean(),
      Follow.countDocuments({ following: user._id }),
      Follow.countDocuments({ follower: user._id }),
      Message.find({
        $or: [{ sender: user._id }, { recipient: user._id }]
      })
        .populate("sender", "username")
        .populate("recipient", "username")
        .populate("sharedRecipe", "title emoji colors")
        .sort({ createdAt: 1 })
        .lean(),
      MealLog.find({ user: user._id }).sort({ createdAt: 1 }).lean()
    ]);

    const commentList = results[2];
    const recipeList = results[1].map(function (recipe) {
      return {
        id: String(recipe._id),
        title: recipe.title,
        user: recipe.author ? recipe.author.username : "Unknown",
        emoji: recipe.emoji,
        image: recipe.image,
        g: recipe.colors,
        time: recipe.cookTime,
        serves: recipe.servings,
        diet: recipe.diet,
        meal: recipe.mealTypes,
        tags: recipe.tags,
        diff: recipe.difficulty,
        meats: recipe.meats,
        comments: commentList
          .filter(function (comment) {
            return String(comment.recipe) === String(recipe._id);
          })
          .map(function (comment) {
            return {
              u: comment.author ? comment.author.username : "Unknown",
              t: comment.text
            };
          }),
        likes: recipe.likeCount,
        cap: recipe.caption,
        ing: recipe.ingredients.map(function (ingredient) {
          return [ingredient.quantity, ingredient.unit, ingredient.name];
        }),
        steps: recipe.steps,
        cal: recipe.calories || 0,
        nut: recipe.nutrition || {},
        source: recipe.source
      };
    });

    const messageList = results[7].map(function (message) {
      return {
        sender: message.sender.username,
        recipient: message.recipient.username,
        text: message.text || "",
        sharedRecipe: message.sharedRecipe
          ? {
              id: String(message.sharedRecipe._id),
              title: message.sharedRecipe.title,
              emoji: message.sharedRecipe.emoji,
              colors: message.sharedRecipe.colors
            }
          : null,
        read: message.read
      };
    });

    return response.json({
      user: {
        username: user.username,
        bio: user.bio,
        heightCm: user.heightCm || null,
        weightKg: user.weightKg || null,
        followers: results[5],
        following: results[6]
      },
      users: results[0],
      recipes: recipeList,
      savedIds: results[3].map(function (saved) {
        return String(saved.recipe);
      }),
      likedIds: results[4].map(function (like) {
        return String(like.recipe);
      }),
      messages: messageList,
      meals: results[8].map(function (log) {
        return { id: String(log._id), recipeId: String(log.recipe), servings: log.servings, date: log.date };
      })
    });
  } catch (error) {
    console.error("Could not load website data:", error.message);
    return response.status(500).json({ message: "Unable to load your website data." });
  }
});

// This route saves a comment so it can be seen by every user.
app.post("/api/comments", async function (request, response) {
  const username = request.body.username;
  const recipeId = request.body.recipeId;
  const text = String(request.body.text || "").trim();

  if (!username || !mongoose.isValidObjectId(recipeId) || !text) {
    return response.status(400).json({ message: "A username, recipe, and comment are required." });
  }

  try {
    const user = await User.findOne({ username: username });
    const recipe = await Recipe.findById(recipeId);

    if (!user || !recipe) {
      return response.status(404).json({ message: "User or recipe not found." });
    }

    const comment = await Comment.create({
      recipe: recipe._id,
      author: user._id,
      text: text
    });

    return response.status(201).json({
      username: user.username,
      text: comment.text
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return response.status(400).json({ message: error.message });
    }

    console.error("Comment could not be saved:", error.message);
    return response.status(500).json({ message: "Unable to save this comment." });
  }
});

// This route saves a recipe post under the signed-in user's name.
app.post("/api/recipes", async function (request, response) {
  const data = request.body;

  if (!data.username || !data.title) {
    return response.status(400).json({ message: "A username and recipe title are required." });
  }

  try {
    const author = await User.findOne({ username: data.username });

    if (!author) {
      return response.status(404).json({ message: "User not found." });
    }

    const nutrition = {};
    ["protein", "carbs", "fat", "fiber", "sugar", "sodium", "vitA", "vitC", "vitD", "calcium", "iron", "potassium"].forEach(function (key) {
      const value = Number((data.nutrition || {})[key]);
      if (value > 0) nutrition[key] = value;
    });

    const recipe = await Recipe.create({
      title: data.title,
      author: author._id,
      emoji: "🍽️",
      colors: ["#DDEB7A", "#2F6B4E"],
      cookTime: Number(data.cookTime) || 30,
      calories: Number(data.calories) > 0 ? Number(data.calories) : undefined,
      nutrition: nutrition,
      servings: 2,
      mealTypes: data.mealTypes || [],
      diet: data.diet || "Home cooked",
      tags: data.tags || [],
      difficulty: data.difficulty || "",
      meats: data.meats || [],
      caption: data.caption || "Fresh from my kitchen.",
      ingredients: data.ingredients || [],
      steps: data.steps || [],
      source: "user"
    });

    return response.status(201).json({ id: String(recipe._id) });
  } catch (error) {
    if (error.name === "ValidationError") {
      return response.status(400).json({ message: error.message });
    }

    console.error("Recipe post failed:", error.message);
    return response.status(500).json({ message: "Unable to post this recipe." });
  }
});

// This route adds or removes a recipe from one user's cookbook.
app.post("/api/saved-recipes", async function (request, response) {
  const username = request.body.username;
  const recipeId = request.body.recipeId;
  const isSaved = request.body.saved;

  if (!username || !mongoose.isValidObjectId(recipeId) || typeof isSaved !== "boolean") {
    return response.status(400).json({ message: "A username, recipe, and saved value are required." });
  }

  try {
    const user = await User.findOne({ username: username });
    const recipe = await Recipe.findById(recipeId);

    if (!user || !recipe) {
      return response.status(404).json({ message: "User or recipe not found." });
    }

    if (isSaved) {
      await SavedRecipe.updateOne(
        { user: user._id, recipe: recipe._id },
        { $setOnInsert: { user: user._id, recipe: recipe._id } },
        { upsert: true }
      );
    } else {
      await SavedRecipe.deleteOne({ user: user._id, recipe: recipe._id });
    }

    return response.json({ saved: isSaved });
  } catch (error) {
    console.error("Could not update saved recipes:", error.message);
    return response.status(500).json({ message: "Unable to update your cookbook." });
  }
});

// This route sends a message or shared recipe to another user, never to yourself.
app.post("/api/messages", async function (request, response) {
  const senderUsername = request.body.senderUsername;
  const recipientUsername = request.body.recipientUsername;
  const text = String(request.body.text || "").trim();
  const sharedRecipeId = request.body.sharedRecipeId;

  if (!senderUsername || !recipientUsername || (!text && !sharedRecipeId)) {
    return response.status(400).json({ message: "A sender, recipient, and message are required." });
  }

  if (senderUsername === recipientUsername) {
    return response.status(400).json({ message: "You cannot message yourself." });
  }

  try {
    const sender = await User.findOne({ username: senderUsername });
    const recipient = await User.findOne({ username: recipientUsername });

    if (!sender || !recipient) {
      return response.status(404).json({ message: "Sender or recipient not found." });
    }

    const messageData = {
      sender: sender._id,
      recipient: recipient._id,
      text: text,
      read: false
    };

    if (sharedRecipeId) {
      if (!mongoose.isValidObjectId(sharedRecipeId)) {
        return response.status(400).json({ message: "The shared recipe was not found." });
      }

      const recipe = await Recipe.findById(sharedRecipeId);
      if (!recipe) {
        return response.status(404).json({ message: "The shared recipe was not found." });
      }
      messageData.sharedRecipe = recipe._id;
    }

    const message = await Message.create(messageData);

    return response.status(201).json({
      sender: sender.username,
      recipient: recipient.username,
      text: message.text || "",
      sharedRecipeId: message.sharedRecipe ? String(message.sharedRecipe) : null
    });
  } catch (error) {
    console.error("Message could not be sent:", error.message);
    return response.status(500).json({ message: "Unable to send this message." });
  }
});

// This route saves a user's private height and weight, used to judge which recipes suit them.
app.post("/api/profile", async function (request, response) {
  const username = request.body.username;
  const heightCm = Number(request.body.heightCm);
  const weightKg = Number(request.body.weightKg);

  if (!username || !(heightCm >= 100 && heightCm <= 250) || !(weightKg >= 25 && weightKg <= 300)) {
    return response.status(400).json({ message: "Please enter a valid height and weight." });
  }

  try {
    const user = await User.findOneAndUpdate(
      { username: username },
      { $set: { heightCm: heightCm, weightKg: weightKg } },
      { new: true, runValidators: true }
    );

    if (!user) {
      return response.status(404).json({ message: "User not found." });
    }

    return response.json({ heightCm: user.heightCm, weightKg: user.weightKg });
  } catch (error) {
    console.error("Profile could not be saved:", error.message);
    return response.status(500).json({ message: "Unable to save your information." });
  }
});

// This route logs a meal a user ate today so their daily nutrition totals can be tracked.
app.post("/api/meals", async function (request, response) {
  const username = request.body.username;
  const recipeId = request.body.recipeId;
  const date = String(request.body.date || "");
  const servings = Number(request.body.servings);

  if (!username || !mongoose.isValidObjectId(recipeId) || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !(servings >= 0.25 && servings <= 20)) {
    return response.status(400).json({ message: "A username, recipe, date, and number of servings are required." });
  }

  try {
    const user = await User.findOne({ username: username });
    const recipe = await Recipe.findById(recipeId);

    if (!user || !recipe) {
      return response.status(404).json({ message: "User or recipe not found." });
    }

    const log = await MealLog.create({ user: user._id, recipe: recipe._id, servings: servings, date: date });
    return response.status(201).json({ id: String(log._id), recipeId: String(recipe._id), servings: log.servings, date: log.date });
  } catch (error) {
    console.error("Meal could not be logged:", error.message);
    return response.status(500).json({ message: "Unable to log this meal." });
  }
});

// This route removes one logged meal that belongs to the user.
app.post("/api/meals/delete", async function (request, response) {
  const username = request.body.username;
  const id = request.body.id;

  if (!username || !mongoose.isValidObjectId(id)) {
    return response.status(400).json({ message: "A username and meal are required." });
  }

  try {
    const user = await User.findOne({ username: username });
    const result = user ? await MealLog.deleteOne({ _id: id, user: user._id }) : { deletedCount: 0 };

    if (result.deletedCount !== 1) {
      return response.status(404).json({ message: "Meal not found." });
    }

    return response.json({ deleted: true });
  } catch (error) {
    console.error("Meal could not be removed:", error.message);
    return response.status(500).json({ message: "Unable to remove this meal." });
  }
});

// This section connects to MongoDB before accepting website requests.
connectDatabase()
  .then(function () {
    app.listen(port, function () {
      console.log("Recipe Rush is running at http://localhost:" + port);
    });
  })
  .catch(function () {
    process.exitCode = 1;
  });
