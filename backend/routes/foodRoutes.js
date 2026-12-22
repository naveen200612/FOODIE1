
const express = require("express");
const mongoose = require("mongoose");

const Food = require("../models/Food");
const adminAuth = require("../middleware/adminAuth");

const router = express.Router();

// GET: Fetch all foods (PUBLIC)
router.get("/", async (req, res) => {
  try {
    const foods = await Food.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: foods.length,
      foods
    });
  } catch (error) {
    console.error("Get foods error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch foods"
    });
  }
});

// GET: Fetch one food item (PUBLIC)
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food ID"
      });
    }

    const food = await Food.findById(id);

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food item not found"
      });
    }

    res.status(200).json({
      success: true,
      food
    });
  } catch (error) {
    console.error("Get food error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch food item"
    });
  }
});

// POST: Add food (ADMIN ONLY)
router.post("/", adminAuth, async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      image,
      isAvailable
    } = req.body;

    if (
      !name ||
      !description ||
      price === undefined ||
      !category
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, description, price and category are required"
      });
    }

    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid food price"
      });
    }

    const food = await Food.create({
      name: name.trim(),
      description: description.trim(),
      price: numericPrice,
      category,
      image: image || "",
      isAvailable: isAvailable === undefined ? true : isAvailable
    });

    res.status(201).json({
      success: true,
      message: "Food added successfully",
      food
    });
  } catch (error) {
    console.error("Add food error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to add food"
    });
  }
});

// PUT: Update food (ADMIN ONLY)
router.put("/:id", adminAuth, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food ID"
      });
    }

    const updates = {};
    const allowedFields = [
      "name",
      "description",
      "price",
      "category",
      "image",
      "isAvailable"
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (updates.price !== undefined) {
      updates.price = Number(updates.price);

      if (!Number.isFinite(updates.price) || updates.price < 0) {
        return res.status(400).json({
          success: false,
          message: "Enter a valid food price"
        });
      }
    }

    const food = await Food.findByIdAndUpdate(
      id,
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food item not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Food updated successfully",
      food
    });
  } catch (error) {
    console.error("Update food error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update food"
    });
  }
});

// DELETE: Delete food (ADMIN ONLY)
router.delete("/:id", adminAuth, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food ID"
      });
    }

    const food = await Food.findByIdAndDelete(id);

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food item not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Food deleted successfully"
    });
  } catch (error) {
    console.error("Delete food error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete food"
    });
  }
});

module.exports = router;
