
import React, { useEffect, useState } from "react";
import AdminDashboard from "./AdminDashboard";
import AdminFoodManagement from "./AdminFoodManagement";
import AdminLogin from "./AdminLogin";
import OrderTracking from "./OrderTracking";
import CustomerAuth from "./CustomerAuth";
import MyOrders from "./MyOrders";
import "./App.css";

const API_URL = "http://localhost:5000/api";

// ============================================
// CUSTOMER WEBSITE
// ============================================

function CustomerWebsite() {
  const [foods, setFoods] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showCheckout, setShowCheckout] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [placingOrder, setPlacingOrder] = useState(false);

  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem("customerToken"))
  );

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    pincode: "",
    landmark: ""
  });

  useEffect(() => {
    fetchFoods();
  }, []);

  // FETCH FOOD ITEMS
  const fetchFoods = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/foods`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load foods");
      }

      setFoods(data.foods || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // CUSTOMER LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("customerToken");
    setIsLoggedIn(false);
    alert("You have been logged out.");
  };

  // ADD TO CART
  const addToCart = (food) => {
    setCart((previousCart) => {
      const existing = previousCart.find(
        (item) => item._id === food._id
      );

      if (existing) {
        return previousCart.map((item) =>
          item._id === food._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...previousCart, { ...food, quantity: 1 }];
    });
  };

  // INCREASE QUANTITY
  const increaseQuantity = (id) => {
    setCart((previousCart) =>
      previousCart.map((item) =>
        item._id === id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  // DECREASE QUANTITY
  const decreaseQuantity = (id) => {
    setCart((previousCart) =>
      previousCart
        .map((item) =>
          item._id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // REMOVE FROM CART
  const removeFromCart = (id) => {
    setCart((previousCart) =>
      previousCart.filter((item) => item._id !== id)
    );
  };

  // BILL CALCULATION
  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const deliveryFee = cart.length > 0 ? 30 : 0;
  const total = subtotal + deliveryFee;

  // CUSTOMER FORM
  const handleCustomerChange = (event) => {
    const { name, value } = event.target;

    setCustomer((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // PLACE ORDER
  const placeOrder = async (event) => {
    event.preventDefault();

    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    try {
      setPlacingOrder(true);

      const orderData = {
        customer,
        items: cart.map((item) => ({
          food: item._id,
          quantity: item.quantity
        })),
        paymentMethod: "COD"
      };

      const token = localStorage.getItem("customerToken");

      const headers = {
        "Content-Type": "application/json"
      };

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(`${API_URL}/orders`, {
        method: "POST",
        headers,
        body: JSON.stringify(orderData)
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Order placement failed.");
      }

      setOrderSuccess(data.order);
      setCart([]);
      setShowCheckout(false);

      setCustomer({
        name: "",
        phone: "",
        email: "",
        address: "",
        city: "",
        pincode: "",
        landmark: ""
      });

    } catch (err) {
      alert(err.message);
    } finally {
      setPlacingOrder(false);
    }
  };

  // SEARCH AND CATEGORY FILTER
  const filteredFoods = foods.filter((food) => {
    const matchesSearch =
      food.name.toLowerCase().includes(search.toLowerCase()) ||
      (food.description || "")
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || food.category === category;

    return matchesSearch && matchesCategory;
  });

  const categories = [
    "All",
    "Burger",
    "Pizza",
    "Biryani",
    "Snacks",
    "Dessert",
    "Drinks"
  ];

  return (
    <div className="app">

      {/* NAVIGATION */}
      <header className="navbar">
        <a href="/" className="logo">
          🍔 Foodie
        </a>

        <nav>
          <a href="#home">Home</a>
          <a href="#menu">Menu</a>
          <a href="#about">About</a>
          <a href="/track">Track Order</a>

          {isLoggedIn ? (
            <>
              <a href="/my-orders">My Orders</a>

              <button
                type="button"
                onClick={handleLogout}
                className="customer-logout-button"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <a href="/login">Login</a>
              <a href="/register">Register</a>
            </>
          )}

          <a href="/admin">Admin</a>
        </nav>

        <a href="#cart" className="cart-button">
          🛒 Cart (
          {cart.reduce((sum, item) => sum + item.quantity, 0)}
          )
        </a>
      </header>

      {/* HERO */}
      <section className="hero" id="home">
        <div className="hero-content">
          <p className="hero-tag">
            FRESH FOOD • FAST DELIVERY
          </p>

          <h1>
            Delicious Food,
            <br />
            Delivered to Your Door.
          </h1>

          <p>
            Your favourite meals, freshly prepared and delivered
            straight to your home.
          </p>

          <a href="#menu" className="primary-button">
            Order Now →
          </a>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800"
            alt="Delicious burger"
          />
        </div>
      </section>

      {/* MENU */}
      <section className="menu-section" id="menu">
        <div className="section-heading">
          <p className="section-tag">OUR MENU</p>
          <h2>Explore Our Delicious Food</h2>
          <p>
            Choose your favourite food and add it to your cart.
          </p>
        </div>

        <input
          type="text"
          className="search-input"
          placeholder="Search for food..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <div className="category-list">
          {categories.map((item) => (
            <button
              key={item}
              className={
                category === item
                  ? "category-button active"
                  : "category-button"
              }
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {loading && (
          <p className="message">Loading delicious food...</p>
        )}

        {error && (
          <div className="message error-message">
            {error}
            <button onClick={fetchFoods}>Try Again</button>
          </div>
        )}

        {!loading && !error && (
          <div className="food-grid">
            {filteredFoods.length === 0 ? (
              <p className="message">No food items found.</p>
            ) : (
              filteredFoods.map((food) => (
                <div className="food-card" key={food._id}>
                  <img
                    src={
                      food.image ||
                      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600"
                    }
                    alt={food.name}
                  />

                  <div className="food-card-content">
                    <span className="food-category">
                      {food.category}
                    </span>

                    <h3>{food.name}</h3>
                    <p>{food.description}</p>

                    <div className="food-card-bottom">
                      <strong>₹{food.price}</strong>

                      <button
                        className="add-button"
                        onClick={() => addToCart(food)}
                        disabled={food.isAvailable === false}
                      >
                        {food.isAvailable === false
                          ? "Unavailable"
                          : "+ Add"}
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </section>

      {/* CART */}
      <section className="cart-section" id="cart">
        <div className="section-heading">
          <p className="section-tag">YOUR ORDER</p>
          <h2>Shopping Cart</h2>
        </div>

        {cart.length === 0 ? (
          <p className="message">
            Your cart is empty. Add some delicious food!
          </p>
        ) : (
          <div className="cart-container">
            <div className="cart-items">
              {cart.map((item) => (
                <div className="cart-item" key={item._id}>
                  <img
                    src={
                      item.image ||
                      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300"
                    }
                    alt={item.name}
                  />

                  <div className="cart-item-details">
                    <h3>{item.name}</h3>
                    <p>₹{item.price} each</p>

                    <div className="quantity-controls">
                      <button
                        onClick={() => decreaseQuantity(item._id)}
                      >
                        −
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        onClick={() => increaseQuantity(item._id)}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <strong>
                    ₹{item.price * item.quantity}
                  </strong>

                  <button
                    className="remove-button"
                    onClick={() => removeFromCart(item._id)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div className="bill-box">
              <h3>Bill Summary</h3>

              <div>
                <span>Subtotal</span>
                <span>₹{subtotal}</span>
              </div>

              <div>
                <span>Delivery Fee</span>
                <span>₹{deliveryFee}</span>
              </div>

              <hr />

              <div className="bill-total">
                <strong>Total</strong>
                <strong>₹{total}</strong>
              </div>

              <button
                className="checkout-button"
                onClick={() => setShowCheckout(true)}
              >
                Proceed to Checkout →
              </button>
            </div>
          </div>
        )}
      </section>

      {/* CHECKOUT */}
      {showCheckout && (
        <section className="checkout-section">
          <div className="checkout-box">
            <button
              className="close-button"
              onClick={() => setShowCheckout(false)}
              type="button"
            >
              ✕
            </button>

            <h2>Complete Your Order</h2>
            <p>Enter your delivery details below.</p>

            <form onSubmit={placeOrder}>
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={customer.name}
                onChange={handleCustomerChange}
                placeholder="Enter your name"
                required
              />

              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={customer.phone}
                onChange={handleCustomerChange}
                placeholder="10-digit phone number"
                pattern="[0-9]{10}"
                required
              />

              <label>Email</label>
              <input
                type="email"
                name="email"
                value={customer.email}
                onChange={handleCustomerChange}
                placeholder="Enter your email"
                required
              />

              <label>Delivery Address</label>
              <textarea
                name="address"
                value={customer.address}
                onChange={handleCustomerChange}
                placeholder="House number, street and area"
                required
              />

              <label>City</label>
              <input
                type="text"
                name="city"
                value={customer.city}
                onChange={handleCustomerChange}
                placeholder="Enter your city"
                required
              />

              <label>PIN Code</label>
              <input
                type="text"
                name="pincode"
                value={customer.pincode}
                onChange={handleCustomerChange}
                placeholder="6-digit PIN code"
                pattern="[0-9]{6}"
                required
              />

              <label>Landmark (Optional)</label>
              <input
                type="text"
                name="landmark"
                value={customer.landmark}
                onChange={handleCustomerChange}
                placeholder="Nearby landmark"
              />

              <div className="payment-option">
                <h3>Payment Method</h3>
                <p>Cash on Delivery (COD)</p>
                <small>Pay when your food arrives.</small>
              </div>

              <h3 className="checkout-total">
                Total Amount: ₹{total}
              </h3>

              <button
                type="submit"
                className="checkout-button"
                disabled={placingOrder}
              >
                {placingOrder
                  ? "Placing Order..."
                  : "Place Order"}
              </button>
            </form>
          </div>
        </section>
      )}

      {/* ORDER SUCCESS */}
      {orderSuccess && (
        <section className="success-section">
          <div className="success-box">
            <div className="success-icon">✓</div>

            <h2>Order Placed Successfully!</h2>

            <p>
              Thank you for ordering from Foodie. Your order has
              been received.
            </p>

            <h3>
              Order ID: {orderSuccess._id || "Confirmed"}
            </h3>

            <p>Payment Method: Cash on Delivery</p>

            <button
              className="primary-button"
              onClick={() => setOrderSuccess(null)}
            >
              Continue Shopping
            </button>
          </div>
        </section>
      )}

      {/* ABOUT */}
      <section className="about-section" id="about">
        <p className="section-tag">ABOUT FOODIE</p>
        <h2>Good Food. Good Mood.</h2>

        <p>
          Foodie makes ordering your favourite meals simple.
          Explore our menu, place your order and enjoy fresh food
          delivered to your doorstep.
        </p>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <h2>🍔 Foodie</h2>
        <p>Fresh food, happy moments.</p>
        <p>
          © {new Date().getFullYear()} Foodie. All rights reserved.
        </p>
      </footer>

    </div>
  );
}

// ============================================
// MAIN APP ROUTING
// ============================================

function App() {
  const pathname = window.location.pathname;

  // Customer login
  if (pathname === "/login") {
    return <CustomerAuth initialMode="login" />;
  }

  // Customer registration
  if (pathname === "/register") {
    return <CustomerAuth initialMode="register" />;
  }

  // Customer My Orders
  if (pathname === "/my-orders") {
    if (!localStorage.getItem("customerToken")) {
      window.location.replace("/login");
      return null;
    }

    return <MyOrders />;
  }

  // Customer order tracking
  if (pathname === "/track") {
    return <OrderTracking />;
  }

  // Admin login
  if (pathname === "/admin/login") {
    return <AdminLogin />;
  }

  // Protect admin food management
  if (pathname === "/admin/foods") {
    if (!localStorage.getItem("adminToken")) {
      window.location.replace("/admin/login");
      return null;
    }

    return <AdminFoodManagement />;
  }

  // Protect admin dashboard
  if (pathname === "/admin") {
    if (!localStorage.getItem("adminToken")) {
      window.location.replace("/admin/login");
      return null;
    }

    return <AdminDashboard />;
  }

  // Customer website
  return <CustomerWebsite />;
}

export default App;
