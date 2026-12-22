
import React, { useEffect, useState, useCallback } from "react";
import "./OrderTracking.css";

const API_URL = "http://localhost:5000/api/orders/track";

function OrderTracking() {
  const [orderId, setOrderId] = useState("");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchOrder = useCallback(async (id, mobile, automatic = false) => {
    if (!id || !mobile) return;

    if (automatic) {
      setRefreshing(true);
    } else {
      setLoading(true);
      setError("");
      setOrder(null);
    }

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          orderId: id.trim(),
          phone: mobile.trim()
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to find your order");
      }

      setOrder(data.order);
      setLastUpdated(new Date());
      setError("");
    } catch (err) {
      if (!automatic) {
        setError(err.message || "Something went wrong");
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const trackOrder = (event) => {
    event.preventDefault();
    fetchOrder(orderId, phone);
  };

  const isCompleted =
    order &&
    ["Delivered", "Cancelled"].includes(order.orderStatus);

  // Automatically refresh only while the order is active.
  useEffect(() => {
    if (!order || isCompleted) return;

    const interval = setInterval(() => {
      fetchOrder(orderId, phone, true);
    }, 10000);

    return () => clearInterval(interval);
  }, [order, orderId, phone, isCompleted, fetchOrder]);

  const statuses = [
    "Placed",
    "Preparing",
    "Out for Delivery",
    "Delivered"
  ];

  const currentStatusIndex = order
    ? statuses.indexOf(order.orderStatus)
    : -1;

  return (
    <div className="tracking-page">
      <div className="tracking-container">

        <div className="tracking-heading">
          <h1>Track Your Order 🍔</h1>
          <p>Know exactly where your delicious food is!</p>
        </div>

        <form className="tracking-form" onSubmit={trackOrder}>
          <label>Order ID</label>

          <input
            type="text"
            placeholder="Enter your Order ID"
            value={orderId}
            onChange={(event) => setOrderId(event.target.value)}
            required
          />

          <label>Registered Phone Number</label>

          <input
            type="tel"
            placeholder="Enter your 10-digit phone number"
            value={phone}
            onChange={(event) =>
              setPhone(
                event.target.value.replace(/\D/g, "").slice(0, 10)
              )
            }
            maxLength="10"
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Checking..." : "Track My Order"}
          </button>

          {error && (
            <p className="tracking-error">{error}</p>
          )}
        </form>

        {order && (
          <div className="tracking-result">

            <div className="tracking-live-header">
              <h2>Order Details</h2>

              <span className="live-indicator">
                <span className="live-dot"></span>
                {isCompleted ? "TRACKING COMPLETED" : "LIVE TRACKING"}
              </span>
            </div>

            <p>
              <strong>Order ID:</strong> {order.orderId}
            </p>

            <p>
              <strong>Customer:</strong> {order.customerName}
            </p>

            <p>
              <strong>Current Status:</strong>{" "}
              <span className="current-status">
                {order.orderStatus}
              </span>
            </p>

            {order.orderStatus === "Cancelled" ? (
              <div className="cancelled-message">
                Your order has been cancelled.
              </div>
            ) : (
              <div className="tracking-progress">
                {statuses.map((status, index) => (
                  <div
                    className={`progress-step ${
                      index <= currentStatusIndex ? "completed" : ""
                    }`}
                    key={status}
                  >
                    <div className="progress-circle">
                      {index <= currentStatusIndex ? "✓" : index + 1}
                    </div>

                    <p>{status}</p>
                  </div>
                ))}
              </div>
            )}

            {order.orderStatus === "Delivered" && (
              <div className="delivered-message">
                Your food has been delivered. Enjoy your meal!
              </div>
            )}

            <div className="tracking-refresh-info">
              <span>
                {isCompleted
                  ? "Automatic tracking has stopped."
                  : refreshing
                    ? "Updating order status..."
                    : "Automatic updates every 10 seconds"}
              </span>

              <button
                type="button"
                onClick={() => fetchOrder(orderId, phone, true)}
                disabled={refreshing}
              >
                ↻ Refresh Now
              </button>
            </div>

            {lastUpdated && (
              <p className="last-updated">
                Last updated: {lastUpdated.toLocaleTimeString()}
              </p>
            )}

            <h3>Ordered Items</h3>

            <div className="tracking-items">
              {order.items.map((item, index) => (
                <div className="tracking-item" key={index}>
                  <span>
                    {item.name} × {item.quantity}
                  </span>

                  <span>
                    ₹{item.price * item.quantity}
                  </span>
                </div>
              ))}
            </div>

            <div className="tracking-total">
              <p>Subtotal: ₹{order.subtotal}</p>
              <p>Delivery Fee: ₹{order.deliveryFee}</p>
              <h3>Total: ₹{order.totalAmount}</h3>
              <p>Payment: {order.paymentMethod}</p>
              <p>Payment Status: {order.paymentStatus}</p>
            </div>

            <p className="tracking-note">
              {isCompleted
                ? "You can manually refresh this page if you need to check the order again."
                : "Keep this page open to receive automatic order status updates."}
            </p>

          </div>
        )}
      </div>
    </div>
  );
}

export default OrderTracking;
