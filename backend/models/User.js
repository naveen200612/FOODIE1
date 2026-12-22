
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    phone: {
      type: String,
      required: true,
      match: /^[0-9]{10}$/
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },

    // Password is required for registered accounts only.
    // Existing checkout-created customers can have no password.
    password: {
      type: String,
      select: false
    },

    address: {
      type: String,
      default: ""
    },

    city: {
      type: String,
      default: ""
    },

    pincode: {
      type: String,
      match: /^[0-9]{6}$/,
      default: ""
    },

    landmark: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
