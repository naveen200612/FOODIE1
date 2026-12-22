
import React, { useState } from "react";
import "./CustomerAuth.css";

const API_URL = "http://localhost:5000/api";

function CustomerAuth({ initialMode = "login" }) {
  const [mode, setMode] = useState(initialMode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    password: ""
  });

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const endpoint =
        mode === "login"
          ? "/users/login"
          : "/users/register";

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Authentication failed");
      }

      if (mode === "register") {
        setSuccess("Account created successfully! Please log in.");
        setMode("login");

        setForm({
          name: "",
          phone: "",
          email: form.email,
          password: ""
        });
      } else {
        if (!data.token) {
          throw new Error("Login token was not received.");
        }

        localStorage.setItem("customerToken", data.token);

        setSuccess("Login successful!");

        window.location.href = "/";
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="customer-auth-page">
      <div className="customer-auth-card">

        <a href="/" className="auth-logo">
          🍔 Foodie
        </a>

        <h1>
          {mode === "login"
            ? "Welcome Back!"
            : "Create Your Account"}
        </h1>

        <p className="auth-subtitle">
          {mode === "login"
            ? "Log in to view and manage your orders."
            : "Register to enjoy a better Foodie experience."}
        </p>

        {error && (
          <div className="auth-error">
            {error}
          </div>
        )}

        {success && (
          <div className="auth-success">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          {mode === "register" && (
            <>
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={form.name}
                onChange={handleChange}
                required
              />

              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                placeholder="10-digit phone number"
                pattern="[0-9]{10}"
                value={form.phone}
                onChange={handleChange}
                required
              />
            </>
          )}

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            placeholder="Minimum 8 characters"
            minLength="8"
            value={form.password}
            onChange={handleChange}
            required
          />

          <button
            type="submit"
            className="auth-submit-button"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : mode === "login"
                ? "Login"
                : "Create Account"}
          </button>

        </form>

        <div className="auth-switch">
          {mode === "login" ? (
            <>
              Don't have an account?
              <button onClick={() => {
                setMode("register");
                setError("");
                setSuccess("");
              }}>
                Register
              </button>
            </>
          ) : (
            <>
              Already have an account?
              <button onClick={() => {
                setMode("login");
                setError("");
                setSuccess("");
              }}>
                Login
              </button>
            </>
          )}
        </div>

        <a href="/" className="back-home">
          ← Back to Foodie
        </a>

      </div>
    </div>
  );
}

export default CustomerAuth;
