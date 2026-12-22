
const express = require("express");
const router = express.Router();

const Order = require("../models/Order");
const customerAuth = require("../middleware/customerAuth");

// GET: Logged-in customer's profile
router.get("/profile", customerAuth, async (req, res) => {
  try {
    res.json({
      success: true,
      customer: {
        id: req.customer._id,
        name: req.customer.name,
        email: req.customer.email,
        phone: req.customer.phone
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch customer profile."
    });
  }
});

// GET: Logged-in customer's order history
router.get("/orders", customerAuth, async (req, res) => {
  try {
    const orders = await Order.find({
      customer: req.customer._id
    })
      .populate("items.food", "name image")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch order history."
    });
  }
});

module.exports = router;
