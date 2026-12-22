const jwt = require("jsonwebtoken");
const User = require("../models/User");

const customerAuth = async (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please log in."
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token || !process.env.JWT_SECRET) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token."
      });
    }

    // Verify login token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Check customer role and correct token field
    if (!decoded.userId || decoded.role !== "customer") {
      return res.status(401).json({
        success: false,
        message: "Invalid customer login token."
      });
    }

    // Find customer using userId
    const customer = await User.findById(decoded.userId);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer account not found."
      });
    }

    // Attach customer to request
    req.customer = customer;

    next();

  } catch (error) {
    console.error("Customer Auth Error:", error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired login session. Please log in again."
    });
  }
};

module.exports = customerAuth;