
const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");

const Order = require("../models/Order");
const User = require("../models/User");
const Food = require("../models/Food");

const adminAuth = require("../middleware/adminAuth");

// ============================================
// OPTIONAL CUSTOMER AUTHENTICATION
// ============================================

const optionalCustomerAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return next();
  }

  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Invalid authentication token"
    });
  }

  try {
    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.userId || decoded.role !== "customer") {
      return res.status(401).json({
        success: false,
        message: "Invalid customer login token"
      });
    }

    const customer = await User.findById(decoded.userId);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer account not found"
      });
    }

    req.customer = customer;
    next();

  } catch (error) {
    console.error("Customer Authentication Error:", error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired login session"
    });
  }
};

// ============================================
// PLACE NEW ORDER
// ============================================

router.post("/", optionalCustomerAuth, async (req, res) => {
  try {
    const { customer, items, paymentMethod } = req.body;

    if (!customer || !customer.address || !customer.city || !customer.pincode) {
      return res.status(400).json({
        success: false,
        message: "Please provide your delivery address, city and pincode"
      });
    }

    if (!/^[0-9]{6}$/.test(String(customer.pincode).trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 6-digit pincode"
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty"
      });
    }

    if (paymentMethod !== "COD") {
      return res.status(400).json({
        success: false,
        message: "Only Cash on Delivery is currently available"
      });
    }

    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const foodId = item.food || item.foodId;

      if (
        !foodId ||
        !mongoose.Types.ObjectId.isValid(foodId) ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid food item or quantity"
        });
      }

      const food = await Food.findOne({
        _id: foodId,
        isAvailable: true
      });

      if (!food) {
        return res.status(404).json({
          success: false,
          message: "A selected food item is unavailable"
        });
      }

      subtotal += food.price * item.quantity;

      orderItems.push({
        food: food._id,
        name: food.name,
        price: food.price,
        quantity: item.quantity
      });
    }

    const deliveryFee = 30;
    const totalAmount = subtotal + deliveryFee;

    let savedUser;

    if (req.customer) {
      savedUser = req.customer;

      savedUser.address = String(customer.address).trim();
      savedUser.city = String(customer.city).trim();
      savedUser.pincode = String(customer.pincode).trim();
      savedUser.landmark = customer.landmark || "";

      await savedUser.save();

    } else {
      if (
        !customer.name ||
        !customer.phone ||
        !customer.email ||
        !/^[0-9]{10}$/.test(String(customer.phone).trim())
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide valid customer details"
        });
      }

      savedUser = await User.create({
        name: customer.name,
        phone: String(customer.phone).trim(),
        email: String(customer.email).trim().toLowerCase(),
        address: customer.address,
        city: customer.city,
        pincode: String(customer.pincode).trim(),
        landmark: customer.landmark || ""
      });
    }

    const order = await Order.create({
      customer: savedUser._id,
      items: orderItems,
      subtotal,
      deliveryFee,
      totalAmount,
      paymentMethod: "COD",
      paymentStatus: "Pending",
      orderStatus: "Placed"
    });

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order
    });

  } catch (error) {
    console.error("Order Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to place order"
    });
  }
});

// ============================================
// TRACK ORDER USING FULL OR SHORT ORDER ID
// ============================================

router.post("/track", async (req, res) => {
  try {
    const { orderId, phone } = req.body;

    if (!orderId || !phone) {
      return res.status(400).json({
        success: false,
        message: "Please enter your Order ID and phone number"
      });
    }

    const cleanOrderId = String(orderId)
      .trim()
      .replace(/^#/, "");

    const cleanPhone = String(phone).trim();

    if (!/^[0-9]{10}$/.test(cleanPhone)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit phone number"
      });
    }

    let order;

    // FULL 24-CHARACTER ORDER ID
    if (/^[a-fA-F0-9]{24}$/.test(cleanOrderId)) {

      order = await Order.findById(cleanOrderId)
        .populate("customer", "name phone");

    } else {

      // SHORT 8-CHARACTER ORDER ID
      if (!/^[a-fA-F0-9]{8}$/.test(cleanOrderId)) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid Order ID"
        });
      }

      // Find orders and compare their last 8 characters
      const allOrders = await Order.find()
        .populate("customer", "name phone");

      order = allOrders.find(item =>
        item._id.toString().toUpperCase().endsWith(
          cleanOrderId.toUpperCase()
        ) &&
        item.customer &&
        String(item.customer.phone).trim() === cleanPhone
      );
    }

    // VERIFY ORDER AND PHONE NUMBER
    if (
      !order ||
      !order.customer ||
      String(order.customer.phone).trim() !== cleanPhone
    ) {
      return res.status(404).json({
        success: false,
        message: "Order not found. Please check your Order ID and phone number."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order found successfully",

      order: {
        orderId: order._id,
        customerName: order.customer.name,

        items: order.items.map(item => ({
          name: item.name,
          price: item.price,
          quantity: item.quantity
        })),

        subtotal: order.subtotal,
        deliveryFee: order.deliveryFee,
        totalAmount: order.totalAmount,

        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        orderStatus: order.orderStatus,

        createdAt: order.createdAt
      }
    });

  } catch (error) {
    console.error("Track Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to track your order right now"
    });
  }
});

// ============================================
// ADMIN: GET ALL ORDERS
// ============================================

router.get("/", adminAuth, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("customer")
      .populate("items.food")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });

  } catch (error) {
    console.error("Fetch Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders"
    });
  }
});

// ============================================
// ADMIN: UPDATE ORDER STATUS
// ============================================

router.patch("/:id/status", adminAuth, async (req, res) => {
  try {
    const { orderStatus } = req.body;

    const allowedStatuses = [
      "Placed",
      "Preparing",
      "Out for Delivery",
      "Delivered",
      "Cancelled"
    ];

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
    }

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status"
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    if (
      order.orderStatus === "Delivered" ||
      order.orderStatus === "Cancelled"
    ) {
      return res.status(400).json({
        success: false,
        message: "This order has already been completed or cancelled"
      });
    }

    order.orderStatus = orderStatus;

    await order.save();

    await order.populate("customer");
    await order.populate("items.food");

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      order
    });

  } catch (error) {
    console.error("Update Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update order status"
    });
  }
});

// ============================================
// ADMIN: GET SINGLE ORDER
// ============================================

router.get("/:id", adminAuth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
    }

    const order = await Order.findById(req.params.id)
      .populate("customer")
      .populate("items.food");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    return res.status(200).json({
      success: true,
      order
    });

  } catch (error) {
    console.error("Get Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch order"
    });
  }
});

// ============================================
// EXPORT ROUTER
// ============================================

module.exports = router;
