
import React, { useEffect, useState } from "react";
import "./MyOrders.css";

const API_URL = "http://localhost:5000/api";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("customerToken");

      if (!token) {
        window.location.href = "/login";
        return;
      }

      const response = await fetch(`${API_URL}/customer/orders`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load orders");
      }

      setOrders(data.orders || []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "Placed":
        return "status-placed";
      case "Preparing":
        return "status-preparing";
      case "Out for Delivery":
        return "status-delivery";
      case "Delivered":
        return "status-delivered";
      case "Cancelled":
        return "status-cancelled";
      default:
        return "";
    }
  };

  return (
    <div className="my-orders-page">

      <header className="orders-header">
        <a href="/" className="orders-logo">🍔 Foodie</a>
        <nav>
          <a href="/">Home</a>
          <a href="/track">Track Order</a>
          <a href="/my-orders">My Orders</a>
        </nav>
      </header>

      <main className="orders-content">
        <div className="orders-heading">
          <p>YOUR FOODIE ACCOUNT</p>
          <h1>My Orders</h1>
          <span>View your previous orders and their delivery status.</span>
        </div>

        {loading && (
          <p className="orders-message">Loading your orders...</p>
        )}

        {error && (
          <div className="orders-error">
            {error}
            <button onClick={fetchOrders}>Try Again</button>
          </div>
        )}

        {!loading && !error && orders.length === 0 && (
          <div className="no-orders">
            <div>🍽️</div>
            <h2>No orders yet</h2>
            <p>Your orders will appear here after you place them.</p>
            <a href="/" className="orders-shop-button">
              Explore Food Menu
            </a>
          </div>
        )}

        {!loading && !error && orders.length > 0 && (
          <div className="orders-list">
            {orders.map((order) => (
              <article className="order-card" key={order._id}>
                <div className="order-card-header">
                  <div>
                    <span className="order-label">ORDER ID</span>
                    <h3>#{order._id.slice(-8).toUpperCase()}</h3>
                    <small>
                      {new Date(order.createdAt).toLocaleString()}
                    </small>
                  </div>

                  <span className={`order-status ${getStatusClass(order.orderStatus)}`}>
                    {order.orderStatus}
                  </span>
                </div>

                <div className="order-food-list">
                  {order.items.map((item, index) => (
                    <div className="order-food-item" key={item._id || index}>
                      <span>{item.name} × {item.quantity}</span>
                      <strong>₹{item.price * item.quantity}</strong>
                    </div>
                  ))}
                </div>

                <div className="order-payment">
                  <span>Subtotal</span>
                  <span>₹{order.subtotal}</span>
                </div>

                <div className="order-payment">
                  <span>Delivery Fee</span>
                  <span>₹{order.deliveryFee}</span>
                </div>

                <div className="order-total">
                  <strong>Total Amount</strong>
                  <strong>₹{order.totalAmount}</strong>
                </div>

                <div className="order-payment-details">
                  <span>Payment: {order.paymentMethod}</span>
                  <span>Payment Status: {order.paymentStatus}</span>
                </div>

                <a
                  href="/track"
                  className="track-order-button"
                >
                  Track Order
                </a>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default MyOrders;
