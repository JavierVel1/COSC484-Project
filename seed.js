// AI assistance: Copilot (AI assistant using Copilot SDK in VS Code).
// Prompt: "Can you create a mongoBD for my project".

// This section connects to the database and loads the models used by the sample data.
const connectDatabase = require("./db");
const mongoose = require("mongoose");
const User = require("./models/User");
const Recipe = require("./models/Recipe");
const Like = require("./models/Like");
const SavedRecipe = require("./models/SavedRecipe");
const Comment = require("./models/Comment");
const Follow = require("./models/Follow");
const Message = require("./models/Message");

// This section lists the demo users already shown on the website.
const userData = [
  { username: "marisol.cooks", email: "marisol.cooks@example.test", bio: "I make cozy meals with seasonal ingredients." },
  { username: "tofutuesday", email: "tofutuesday@example.test", bio: "Plant-based food with a little crunch." },
  { username: "sunday.batch", email: "sunday.batch@example.test", bio: "Sunday prep keeps my weekdays easy." },
  { username: "dad.dinners", email: "dad.dinners@example.test", bio: "Family-friendly dinners, one pan when possible." },
  { username: "bowlsbyjo", email: "bowlsbyjo@example.test", bio: "Colorful bowls and make-ahead breakfasts." },
  { username: "you", email: "you@example.test", bio: "Home cook sharing new favorites." }
];

// This section lists the five recipes and their ingredients from the website.
const recipeData = [
  {
    title: "Miso butter mushroom pasta",
    calories: 640,
    nutrition: { protein: 20, carbs: 82, fat: 24, fiber: 5, sugar: 4, sodium: 950, vitA: 150, vitC: 2, vitD: 2, calcium: 40, iron: 3.0, potassium: 620 },
    author: "marisol.cooks",
    emoji: "🍝",
    colors: ["#F3D9A4", "#C98A4B"],
    cookTime: 25,
    servings: 2,
    diet: "Vegetarian",
    mealTypes: ["Lunch", "Dinner"],
    tags: ["Vegetarian", "Halal", "Nut-free", "Egg-free"],
    difficulty: "Beginner",
    meats: [],
    caption: "Weeknight comfort. The miso does all the heavy lifting.",
    ingredients: [
      { quantity: 200, unit: "g", name: "spaghetti" },
      { quantity: 250, unit: "g", name: "mixed mushrooms" },
      { quantity: 2, unit: "tbsp", name: "white miso" },
      { quantity: 3, unit: "tbsp", name: "butter" }
    ],
    steps: [
      "Boil the pasta in well-salted water until just shy of done.",
      "Sear the mushrooms in a hot pan until deeply browned.",
      "Melt in the butter and miso, then toss with the pasta and a splash of pasta water."
    ],
    likeCount: 1284
  },
  {
    title: "Crispy chili tofu bowls",
    calories: 560,
    nutrition: { protein: 26, carbs: 68, fat: 20, fiber: 4, sugar: 3, sodium: 620, vitA: 10, vitC: 1, vitD: 0, calcium: 450, iron: 5.5, potassium: 430 },
    author: "tofutuesday",
    emoji: "🥢",
    colors: ["#F6B8A0", "#B3235B"],
    cookTime: 30,
    servings: 2,
    diet: "Vegan",
    mealTypes: ["Lunch", "Dinner"],
    tags: ["Vegan", "Vegetarian", "Halal", "Dairy-free", "Egg-free", "Nut-free"],
    difficulty: "Intermediate",
    meats: [],
    caption: "Cornstarch is the whole secret to the crunch.",
    ingredients: [
      { quantity: 400, unit: "g", name: "firm tofu" },
      { quantity: 3, unit: "tbsp", name: "cornstarch" },
      { quantity: 2, unit: "tbsp", name: "chili crisp" },
      { quantity: 2, unit: "cups", name: "cooked rice" }
    ],
    steps: [
      "Press the tofu, cube it, and toss in cornstarch.",
      "Pan-fry until golden on every side.",
      "Glaze with chili crisp and serve over rice."
    ],
    likeCount: 932
  },
  {
    title: "Lemon ricotta pancakes",
    calories: 330,
    nutrition: { protein: 16, carbs: 32, fat: 15, fiber: 1, sugar: 4, sodium: 260, vitA: 140, vitC: 9, vitD: 1.2, calcium: 190, iron: 1.6, potassium: 150 },
    author: "sunday.batch",
    emoji: "🥞",
    colors: ["#FFF2A8", "#E6B93E"],
    cookTime: 20,
    servings: 4,
    diet: "Vegetarian",
    mealTypes: ["Breakfast"],
    tags: ["Vegetarian", "Halal", "Nut-free"],
    difficulty: "Beginner",
    meats: [],
    caption: "Fluffy enough to need a second plate.",
    ingredients: [
      { quantity: 1, unit: "cup", name: "ricotta" },
      { quantity: 3, unit: "", name: "eggs" },
      { quantity: 0.75, unit: "cup", name: "flour" },
      { quantity: 1, unit: "", name: "lemon, zested" }
    ],
    steps: [
      "Whisk ricotta, eggs, and zest together.",
      "Fold in the flour until just combined.",
      "Cook on a buttered griddle until golden on both sides."
    ],
    likeCount: 2410
  },
  {
    title: "Sheet-pan harissa chicken",
    calories: 780,
    nutrition: { protein: 52, carbs: 34, fat: 48, fiber: 5, sugar: 4, sodium: 640, vitA: 90, vitC: 18, vitD: 0.5, calcium: 50, iron: 3.2, potassium: 1100 },
    author: "dad.dinners",
    emoji: "🍗",
    colors: ["#F2A07B", "#9C2F2F"],
    cookTime: 45,
    servings: 4,
    diet: "Gluten-free",
    mealTypes: ["Dinner"],
    tags: ["Halal", "Gluten-free", "Dairy-free", "Nut-free", "Egg-free"],
    difficulty: "Intermediate",
    meats: ["Chicken"],
    caption: "One pan, almost no dishes.",
    ingredients: [
      { quantity: 8, unit: "", name: "chicken thighs" },
      { quantity: 3, unit: "tbsp", name: "harissa" },
      { quantity: 1, unit: "lb", name: "baby potatoes" },
      { quantity: 1, unit: "", name: "red onion" }
    ],
    steps: [
      "Coat the chicken in harissa and let it sit while the oven heats to 425°F.",
      "Spread everything on a sheet pan.",
      "Roast for 35 minutes until crisp and cooked through."
    ],
    likeCount: 677
  },
  {
    title: "Mango coconut chia pudding",
    calories: 520,
    nutrition: { protein: 10, carbs: 40, fat: 38, fiber: 18, sugar: 22, sodium: 40, vitA: 55, vitC: 30, vitD: 0, calcium: 230, iron: 4, potassium: 560 },
    author: "bowlsbyjo",
    emoji: "🥭",
    colors: ["#FFE08A", "#7FCBA0"],
    cookTime: 10,
    servings: 2,
    diet: "Vegan",
    mealTypes: ["Breakfast", "Dessert"],
    tags: ["Vegan", "Vegetarian", "Halal", "Gluten-free", "Dairy-free", "Nut-free", "Egg-free"],
    difficulty: "Beginner",
    meats: [],
    caption: "Make it tonight, eat it tomorrow.",
    ingredients: [
      { quantity: 0.5, unit: "cup", name: "chia seeds" },
      { quantity: 2, unit: "cups", name: "coconut milk" },
      { quantity: 1, unit: "", name: "ripe mango" }
    ],
    steps: [
      "Stir the chia into the coconut milk.",
      "Chill overnight in the fridge.",
      "Top with diced mango before serving."
    ],
    likeCount: 1530
  },
  {
    title: "Herby tomato toast",
    calories: 260,
    nutrition: { protein: 8, carbs: 38, fat: 9, fiber: 3.5, sugar: 6, sodium: 480, vitA: 60, vitC: 14, vitD: 0, calcium: 40, iron: 2.2, potassium: 380 },
    author: "you",
    emoji: "🍅",
    colors: ["#F3C48E", "#2F6B4E"],
    cookTime: 15,
    servings: 2,
    diet: "Vegetarian",
    mealTypes: ["Breakfast", "Lunch"],
    tags: ["Vegetarian", "Nut-free"],
    difficulty: "Beginner",
    meats: [],
    caption: "A quick toast with fresh tomatoes and herbs.",
    ingredients: [
      { quantity: 2, unit: "slices", name: "sourdough bread" },
      { quantity: 1, unit: "cup", name: "chopped tomatoes" },
      { quantity: 1, unit: "tbsp", name: "olive oil" },
      { quantity: 1, unit: "tbsp", name: "fresh herbs" }
    ],
    steps: [
      "Toast the sourdough until crisp.",
      "Mix the tomatoes with olive oil and fresh herbs.",
      "Spoon the tomato mixture over the toast."
    ],
    likeCount: 0
  }
];

// This section creates or finds each sample record and safely adds its relations.
async function seedDatabase() {
  await connectDatabase();

  const users = {};
  for (const userInfo of userData) {
    users[userInfo.username] = await User.findOneAndUpdate(
      { username: userInfo.username },
      {
        $setOnInsert: {
          username: userInfo.username,
          email: userInfo.email,
          password: "placeholder123"
        },
        $set: { bio: userInfo.bio }
      },
      { new: true, upsert: true, runValidators: true }
    );
  }

  const recipes = {};
  for (const data of recipeData) {
    const recipe = await Recipe.findOneAndUpdate(
      { title: data.title, source: "user", author: users[data.author]._id },
      { $set: Object.assign({}, data, { author: users[data.author]._id, source: "user" }) },
      { new: true, upsert: true, runValidators: true }
    );
    recipes[data.title] = recipe;
  }

  const commentData = [
    ["Miso butter mushroom pasta", "tofutuesday", "Made this last night. The miso is unreal."],
    ["Miso butter mushroom pasta", "bowlsbyjo", "Adding a squeeze of lemon next time."],
    ["Crispy chili tofu bowls", "dad.dinners", "The kids actually asked for seconds."],
    ["Lemon ricotta pancakes", "marisol.cooks", "Fluffiest pancakes I have made."],
    ["Sheet-pan harissa chicken", "sunday.batch", "Can I use bone-in thighs?"],
    ["Sheet-pan harissa chicken", "dad.dinners", "Yes, just add 10 minutes."]
  ];

  for (const item of commentData) {
    const comment = {
      recipe: recipes[item[0]]._id,
      author: users[item[1]]._id,
      text: item[2]
    };
    await Comment.updateOne(comment, { $setOnInsert: comment }, { upsert: true });
  }

  const likeData = [
    ["you", "Miso butter mushroom pasta"],
    ["tofutuesday", "Lemon ricotta pancakes"],
    ["bowlsbyjo", "Crispy chili tofu bowls"]
  ];
  for (const item of likeData) {
    const like = { user: users[item[0]]._id, recipe: recipes[item[1]]._id };
    await Like.updateOne(like, { $setOnInsert: like }, { upsert: true });
  }

  const savedData = [
    ["you", "Miso butter mushroom pasta"],
    ["you", "Mango coconut chia pudding"],
    ["marisol.cooks", "Lemon ricotta pancakes"],
    ["tofutuesday", "Mango coconut chia pudding"],
    ["sunday.batch", "Miso butter mushroom pasta"],
    ["dad.dinners", "Crispy chili tofu bowls"],
    ["bowlsbyjo", "Sheet-pan harissa chicken"]
  ];
  for (const item of savedData) {
    const saved = { user: users[item[0]]._id, recipe: recipes[item[1]]._id };
    await SavedRecipe.updateOne(saved, { $setOnInsert: saved }, { upsert: true });
  }

  const followData = [
    ["you", "marisol.cooks"],
    ["you", "tofutuesday"],
    ["sunday.batch", "you"]
  ];
  for (const item of followData) {
    const follow = { follower: users[item[0]]._id, following: users[item[1]]._id };
    await Follow.updateOne(follow, { $setOnInsert: follow }, { upsert: true });
  }

  const message = {
    sender: users["marisol.cooks"]._id,
    recipient: users.you._id,
    text: "You have to try this one",
    sharedRecipe: recipes["Lemon ricotta pancakes"]._id,
    read: false
  };
  await Message.updateOne(message, { $setOnInsert: message }, { upsert: true });

  console.log("Sample data is ready. Running this script again will not add duplicates.");
}

// This section runs the seed work and closes the database when it finishes.
seedDatabase()
  .catch(function (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  })
  .finally(function () {
    mongoose.disconnect();
  });
