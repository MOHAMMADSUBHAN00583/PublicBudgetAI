import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
  const [form, setForm] = useState({ username: "", password: "", role: "viewer" });
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleRegister = async () => {
    if (!form.username || !form.password) {
      setMessage("❌ Please fill all fields.");
      return;
    }

    try {
      const response = await axios.post("http://127.0.0.1:5000/register", {
        username: form.username,
        password: form.password,
        role: form.role
      });

      setMessage("✅ Registered successfully!");
      // Optional: redirect to login page after 1s
      setTimeout(() => navigate("/login"), 1000);

    } catch (error) {
      const errorMsg = error.response?.data?.error || error.message;
      setMessage(`❌ Registration failed: ${errorMsg}`);
    }
  };

  return (
    <div style={{
      padding: 40,
      maxWidth: 400,
      margin: "auto",
      textAlign: "center",
      border: "1px solid #ddd",
      borderRadius: 10,
      boxShadow: "0 0 10px rgba(0,0,0,0.1)"
    }}>
      <h2>📝 Register</h2>

      <input
        name="username"
        placeholder="Username"
        value={form.username}
        onChange={handleChange}
        style={{ width: "100%", marginBottom: 10, padding: 8 }}
      />

      <input
        name="password"
        type="password"
        placeholder="Password"
        value={form.password}
        onChange={handleChange}
        style={{ width: "100%", marginBottom: 10, padding: 8 }}
      />

      <select
        name="role"
        value={form.role}
        onChange={handleChange}
        style={{ width: "100%", marginBottom: 10, padding: 8 }}
      >
        <option value="viewer">Viewer</option>
        <option value="admin">Admin</option>
      </select>

      <button
        onClick={handleRegister}
        style={{
          width: "100%",
          padding: 10,
          backgroundColor: "#0b5cab",
          color: "white",
          border: "none",
          borderRadius: 5,
          cursor: "pointer",
          fontWeight: "bold"
        }}
      >
        Register
      </button>

      {message && (
        <p style={{
          marginTop: 15,
          color: message.startsWith("❌") ? "red" : "green",
          fontWeight: "bold"
        }}>
          {message}
        </p>
      )}

      <p style={{ marginTop: 20 }}>
        Already registered? <Link to="/login">Login here</Link>
      </p>
    </div>
  );
}
