
require("dotenv").config();
const mongoose = require("mongoose");
const Food = require("./models/Food");

const foods = [
  {
    name: "Classic Burger",
    description: "Juicy burger with fresh vegetables and cheese.",
    price: 149,
    category: "Burger",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600",
    isAvailable: true
  },
  {
    name: "Margherita Pizza",
    description: "Delicious pizza with mozzarella cheese and tomato.",
    price: 249,
    category: "Pizza",
    image: "https://images.unsplash.com/photo-1579751626657-72bc17010498?w=600",
    isAvailable: true
  },
  {
    name: "Chicken Biryani",
    description: "Aromatic chicken biryani with authentic spices.",
    price: 199,
    category: "Biryani",
    image: "https://images.unsplash.com/photo-1563379091339-03246963d96c?w=600",
    isAvailable: true
  },
  {
    name: "French Fries",
    description: "Crispy golden potato fries.",
    price: 99,
    category: "Snacks",
    image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600",
    isAvailable: true
  },
  {
    name: "Veg Sandwich",
    description: "Fresh vegetable sandwich with creamy spread.",
    price: 119,
    category: "Snacks",
    image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600",
    isAvailable: true
  },
  {
    name: "Chocolate Dessert",
    description: "Rich and delicious chocolate dessert.",
    price: 129,
    category: "Dessert",
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600",
    isAvailable: true
  }
];

async function seedFoods() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in .env");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("Connected to MongoDB Atlas");

    for (const food of foods) {
      await Food.updateOne(
        { name: food.name },
        { $set: food },
        { upsert: true, runValidators: true }
      );
    }

    console.log("Six food items added or updated successfully!");

  } catch (error) {
    console.error("Error adding food items:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedFoods();
