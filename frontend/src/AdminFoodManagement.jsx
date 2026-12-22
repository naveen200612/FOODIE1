
import React, { useEffect, useState } from "react";
import "./AdminFoodManagement.css";

const API_URL = "http://localhost:5000/api/foods";

const emptyFood = {
  name: "",
  description: "",
  price: "",
  category: "Burger",
  image: "",
  isAvailable: true,
};

function AdminFoodManagement() {
  const [foods, setFoods] = useState([]);
  const [foodForm, setFoodForm] = useState(emptyFood);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const categories = [
    "Burger",
    "Pizza",
    "Biryani",
    "Snacks",
    "Dessert",
    "Drinks",
    "Other",
  ];

  // GET ADMIN TOKEN
  const getToken = () => {
    return localStorage.getItem("adminToken");
  };

  // HANDLE UNAUTHORIZED ACCESS
  const handleUnauthorized = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminDetails");
    window.location.replace("/admin/login");
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminDetails");
    window.location.replace("/admin/login");
  };

  useEffect(() => {
    fetchFoods();
  }, []);

  // GET ALL FOODS
  const fetchFoods = async () => {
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
        throw new Error(data.message || "Unable to load foods");
      }

      setFoods(data.foods || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // HANDLE FORM INPUTS
  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFoodForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // ADD OR UPDATE FOOD
  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      const token = getToken();

      if (!token) {
        handleUnauthorized();
        return;
      }

      setSaving(true);
      setError("");

      const foodData = {
        ...foodForm,
        price: Number(foodForm.price),
      };

      const url = editingId
        ? `${API_URL}/${editingId}`
        : API_URL;

      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(foodData),
      });

      if (response.status === 401 || response.status === 403) {
        handleUnauthorized();
        return;
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save food");
      }

      alert(
        editingId
          ? "Food updated successfully!"
          : "Food added successfully!"
      );

      setFoodForm(emptyFood);
      setEditingId(null);

      await fetchFoods();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // EDIT FOOD
  const handleEdit = (food) => {
    setEditingId(food._id);

    setFoodForm({
      name: food.name || "",
      description: food.description || "",
      price: food.price ?? "",
      category: food.category || "Other",
      image: food.image || "",
      isAvailable: food.isAvailable !== false,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // CANCEL EDITING
  const cancelEdit = () => {
    setEditingId(null);
    setFoodForm(emptyFood);
    setError("");
  };

  // DELETE FOOD
  const handleDelete = async (id, name) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${name}"?`
    );

    if (!confirmed) return;

    try {
      const token = getToken();

      if (!token) {
        handleUnauthorized();
        return;
      }

      setError("");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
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
        throw new Error(data.message || "Unable to delete food");
      }

      alert("Food deleted successfully!");

      if (editingId === id) {
        cancelEdit();
      }

      await fetchFoods();
    } catch (err) {
      setError(err.message);
    }
  };

  // CHANGE FOOD AVAILABILITY
  const toggleAvailability = async (food) => {
    try {
      const token = getToken();

      if (!token) {
        handleUnauthorized();
        return;
      }

      setError("");

      const response = await fetch(`${API_URL}/${food._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          isAvailable: !food.isAvailable,
        }),
      });

      if (response.status === 401 || response.status === 403) {
        handleUnauthorized();
        return;
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to update availability"
        );
      }

      await fetchFoods();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="food-admin-page">
      <header className="food-admin-navbar">
        <a href="/admin" className="food-admin-logo">
          🍔 Foodie <span>FOOD MANAGEMENT</span>
        </a>

        <div className="food-admin-nav-actions">
          <button onClick={fetchFoods}>
            ↻ Refresh
          </button>

          <a href="/admin">
            ← Back to Orders
          </a>

          <a href="/">
            View Website
          </a>

          <button onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="food-admin-main">
        <div className="food-admin-heading">
          <div>
            <p className="food-admin-tag">MENU MANAGEMENT</p>
            <h1>Food Management</h1>
            <p>
              Manage your restaurant menu and food availability.
            </p>
          </div>

          <div className="food-count">
            <span>Total Food Items</span>
            <strong>{foods.length}</strong>
          </div>
        </div>

        {error && (
          <div className="food-admin-error">
            {error}
          </div>
        )}

        {/* ADD / EDIT FORM */}
        <section className="food-form-card">
          <h2>
            {editingId ? "✏️ Edit Food Item" : "＋ Add New Food"}
          </h2>

          <p>
            Enter the details of your food item below.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="food-form-grid">
              <div className="food-form-group">
                <label>Food Name *</label>

                <input
                  type="text"
                  name="name"
                  value={foodForm.name}
                  onChange={handleChange}
                  placeholder="Example: Cheese Burger"
                  required
                />
              </div>

              <div className="food-form-group">
                <label>Price (₹) *</label>

                <input
                  type="number"
                  name="price"
                  value={foodForm.price}
                  onChange={handleChange}
                  placeholder="Enter price"
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              <div className="food-form-group">
                <label>Category *</label>

                <select
                  name="category"
                  value={foodForm.category}
                  onChange={handleChange}
                  required
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="food-form-group">
                <label>Image URL</label>

                <input
                  type="url"
                  name="image"
                  value={foodForm.image}
                  onChange={handleChange}
                  placeholder="Paste food image URL"
                />
              </div>

              <div className="food-form-group full-width">
                <label>Description *</label>

                <textarea
                  name="description"
                  value={foodForm.description}
                  onChange={handleChange}
                  placeholder="Describe your food item..."
                  required
                />
              </div>
            </div>

            <label className="food-availability-checkbox">
              <input
                type="checkbox"
                name="isAvailable"
                checked={foodForm.isAvailable}
                onChange={handleChange}
              />

              Food is available for ordering
            </label>

            <div className="food-form-buttons">
              <button
                type="submit"
                disabled={saving}
                className="food-save-button"
              >
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update Food"
                  : "Add Food"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="food-cancel-button"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* FOOD LIST */}
        <section className="food-list-section">
          <div className="food-list-heading">
            <div>
              <h2>All Food Items</h2>
              <p>Manage the items displayed on your website.</p>
            </div>

            <span>{foods.length} Items</span>
          </div>

          {loading ? (
            <p className="food-admin-message">
              Loading food items...
            </p>
          ) : foods.length === 0 ? (
            <p className="food-admin-message">
              No food items available.
            </p>
          ) : (
            <div className="food-management-grid">
              {foods.map((food) => (
                <article
                  className="food-management-card"
                  key={food._id}
                >
                  <img
                    src={
                      food.image ||
                      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600"
                    }
                    alt={food.name}
                  />

                  <div className="food-management-content">
                    <div className="food-management-top">
                      <span>{food.category}</span>

                      <span
                        className={
                          food.isAvailable
                            ? "food-status available"
                            : "food-status unavailable"
                        }
                      >
                        {food.isAvailable
                          ? "Available"
                          : "Unavailable"}
                      </span>
                    </div>

                    <h3>{food.name}</h3>

                    <p>{food.description}</p>

                    <strong className="food-management-price">
                      ₹{food.price}
                    </strong>

                    <div className="food-management-actions">
                      <button
                        className="food-edit-button"
                        onClick={() => handleEdit(food)}
                      >
                        Edit
                      </button>

                      <button
                        className="food-toggle-button"
                        onClick={() => toggleAvailability(food)}
                      >
                        {food.isAvailable
                          ? "Disable"
                          : "Enable"}
                      </button>

                      <button
                        className="food-delete-button"
                        onClick={() =>
                          handleDelete(food._id, food.name)
                        }
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default AdminFoodManagement;
