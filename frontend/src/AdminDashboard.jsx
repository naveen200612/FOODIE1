
import React, { useEffect, useState } from "react";
import "./AdminDashboard.css";

const API_URL = "http://localhost:5000/api/orders";

function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [filter, setFilter] = useState("All");
  const [copiedId, setCopiedId] = useState("");

  const statuses = [
    "Placed",
    "Preparing",
    "Out for Delivery",
    "Delivered",
    "Cancelled",
  ];

  const getToken = () => localStorage.getItem("adminToken");

  const handleUnauthorized = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminDetails");
    window.location.replace("/admin/login");
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminDetails");
    window.location.replace("/admin/login");
  };

  // COPY COMPLETE ORDER ID
  const copyOrderId = async (orderId) => {
    try {
      await navigator.clipboard.writeText(orderId);
      setCopiedId(orderId);

      setTimeout(() => {
        setCopiedId("");
      }, 2000);
    } catch (err) {
      alert("Unable to copy. Please select and copy the Order ID manually.");
    }
  };

  // GET ALL ORDERS
  const fetchOrders = async () => {
    try {
      const token = getToken();

      if (!token) {
        handleUnauthorized();
        return;
      }

      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401 || response.status === 403) {
        handleUnauthorized();
        return;
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load orders.");
      }

      setOrders(data.orders || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // UPDATE ORDER STATUS
  const updateStatus = async (orderId, newStatus) => {
    try {
      const token = getToken();

      if (!token) {
        handleUnauthorized();
        return;
      }

      setUpdatingId(orderId);
      setError("");

      const response = await fetch(`${API_URL}/${orderId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          orderStatus: newStatus,
        }),
      });

      if (response.status === 401 || response.status === 403) {
        handleUnauthorized();
        return;
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not update order.");
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId ? data.order : order
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  // FILTER ORDERS
  const filteredOrders =
    filter === "All"
      ? orders
      : orders.filter((order) => order.orderStatus === filter);

  // REVENUE CALCULATION
  const totalRevenue = orders
    .filter((order) => order.orderStatus !== "Cancelled")
    .reduce((sum, order) => sum + (order.totalAmount || 0), 0);

  const placedCount = orders.filter(
    (order) => order.orderStatus === "Placed"
  ).length;

  const deliveredCount = orders.filter(
    (order) => order.orderStatus === "Delivered"
  ).length;

  const preparingCount = orders.filter(
    (order) => order.orderStatus === "Preparing"
  ).length;

  // DATE FORMAT
  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="admin-page">
      <header className="admin-header">
        <div>
          <a href="/" className="admin-logo">
            🍔 Foodie
          </a>
          <span className="admin-label">ADMIN PANEL</span>
        </div>

        <div className="admin-header-actions">
          <button onClick={fetchOrders} className="refresh-button">
            ↻ Refresh Orders
          </button>

          <a href="/admin/foods" className="back-button">
            Manage Food
          </a>

          <a href="/" className="back-button">
            View Website
          </a>

          <button onClick={handleLogout} className="refresh-button">
            Logout
          </button>
        </div>
      </header>

      <main className="admin-main">
        <div className="admin-title">
          <div>
            <p className="admin-eyebrow">MANAGEMENT OVERVIEW</p>
            <h1>Dashboard</h1>
            <p>Manage your Foodie orders and customers.</p>
          </div>
        </div>

        {/* STATISTICS */}
        <section className="stats-grid">
          <div className="stat-card">
            <span>Total Orders</span>
            <h2>{orders.length}</h2>
            <p>All recorded orders</p>
          </div>

          <div className="stat-card">
            <span>Order Revenue</span>
            <h2>₹{totalRevenue}</h2>
            <p>Excludes cancelled orders</p>
          </div>

          <div className="stat-card">
            <span>New Orders</span>
            <h2>{placedCount}</h2>
            <p>Waiting for processing</p>
          </div>

          <div className="stat-card">
            <span>Preparing</span>
            <h2>{preparingCount}</h2>
            <p>Currently being prepared</p>
          </div>

          <div className="stat-card">
            <span>Delivered</span>
            <h2>{deliveredCount}</h2>
            <p>Successfully delivered</p>
          </div>
        </section>

        {/* CUSTOMER ORDERS */}
        <section className="orders-section">
          <div className="orders-heading">
            <div>
              <h2>Customer Orders</h2>
              <p>View and manage incoming orders.</p>
            </div>

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="order-filter"
            >
              <option value="All">All Orders</option>

              {statuses.map((status) => (
                <option value={status} key={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          {error && <div className="admin-error">{error}</div>}

          {loading ? (
            <div className="admin-empty">Loading orders...</div>
          ) : filteredOrders.length === 0 ? (
            <div className="admin-empty">
              No orders found for this filter.
            </div>
          ) : (
            <div className="orders-list">
              {filteredOrders.map((order) => (
                <article className="order-card" key={order._id}>
                  <div className="order-card-top">
                    <div>
                      <span className="order-id-label">ORDER ID</span>

                      {/* SHORT DISPLAY ID */}
                      <h3>
                        #{order._id.slice(-8).toUpperCase()}
                      </h3>

                      {/* COMPLETE TRACKING ID */}
                      <div
                        style={{
                          marginTop: "10px",
                          padding: "10px",
                          background: "#292c34",
                          borderRadius: "8px",
                          maxWidth: "420px"
                        }}
                      >
                        <p
                          style={{
                            color: "#cccccc",
                            fontSize: "12px",
                            marginBottom: "6px"
                          }}
                        >
                          Complete Order ID (use this for tracking)
                        </p>

                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            flexWrap: "wrap"
                          }}
                        >
                          <span
                            style={{
                              color: "#ffffff",
                              fontSize: "13px",
                              overflowWrap: "anywhere"
                            }}
                          >
                            {order._id}
                          </span>

                          <button
                            type="button"
                            onClick={() => copyOrderId(order._id)}
                            style={{
                              padding: "7px 12px",
                              background: "#ff914d",
                              color: "#171717",
                              border: "none",
                              borderRadius: "6px",
                              cursor: "pointer",
                              fontWeight: "bold"
                            }}
                          >
                            {copiedId === order._id ? "Copied!" : "Copy ID"}
                          </button>
                        </div>
                      </div>

                      <p className="order-date">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <span
                      className={`status-badge ${order.orderStatus
                        .toLowerCase()
                        .replaceAll(" ", "-")}`}
                    >
                      {order.orderStatus}
                    </span>
                  </div>

                  <div className="order-details-grid">
                    {/* CUSTOMER DETAILS */}
                    <div className="order-detail-block">
                      <h4>Customer Details</h4>

                      <p>
                        <strong>
                          {order.customer?.name || "Unknown"}
                        </strong>
                      </p>

                      <p>{order.customer?.phone || "No phone"}</p>
                      <p>{order.customer?.email || "No email"}</p>

                      <p>
                        {order.customer?.address || ""}
                        {order.customer?.city
                          ? `, ${order.customer.city}`
                          : ""}
                        {order.customer?.pincode
                          ? ` - ${order.customer.pincode}`
                          : ""}
                      </p>
                    </div>

                    {/* ORDERED ITEMS */}
                    <div className="order-detail-block">
                      <h4>Ordered Items</h4>

                      {(order.items || []).map((item, index) => (
                        <p key={`${order._id}-${index}`}>
                          {item.name || item.food?.name || "Food item"}
                          {" × "}
                          {item.quantity}

                          <span className="item-price">
                            ₹{(item.price || 0) * item.quantity}
                          </span>
                        </p>
                      ))}
                    </div>

                    {/* BILL SUMMARY */}
                    <div className="order-detail-block amount-block">
                      <h4>Bill Summary</h4>

                      <p>
                        Subtotal
                        <strong>₹{order.subtotal || 0}</strong>
                      </p>

                      <p>
                        Delivery
                        <strong>₹{order.deliveryFee || 0}</strong>
                      </p>

                      <p className="order-total">
                        Total
                        <strong>₹{order.totalAmount || 0}</strong>
                      </p>

                      <p>Payment: {order.paymentMethod}</p>
                    </div>
                  </div>

                  {/* STATUS UPDATE */}
                  <div className="order-card-bottom">
                    <label>
                      Update Order Status

                      <select
                        value={order.orderStatus}
                        disabled={
                          updatingId === order._id ||
                          order.orderStatus === "Cancelled" ||
                          order.orderStatus === "Delivered"
                        }
                        onChange={(event) =>
                          updateStatus(order._id, event.target.value)
                        }
                      >
                        {statuses.map((status) => (
                          <option value={status} key={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </label>

                    {updatingId === order._id && (
                      <span className="updating-text">
                        Updating...
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="admin-footer">
        Foodie Admin Dashboard · Order Management
      </footer>
    </div>
  );
}

export default AdminDashboard;
