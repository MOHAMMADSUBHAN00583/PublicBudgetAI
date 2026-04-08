import React, { useState, useContext, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";

function Login() {
  const [form, setForm] = useState({ username: "", password: "" });
  const [message, setMessage] = useState("");
  const { login, role } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => { if (role) navigate("/"); }, [role, navigate]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleLogin = async () => {
    if (!form.username || !form.password) return setMessage("❌ Enter username and password");

    try {
      const res = await axios.post("http://127.0.0.1:5000/login", form);
      const token = res.data.access_token;
      localStorage.setItem("token", token);
      const payload = JSON.parse(window.atob(token.split(".")[1]));
      const userRole = payload.role || "User";
      login(token, userRole);
      navigate("/");
    } catch (err) {
      setMessage("❌ Invalid credentials");
    }
  };

  return (
    <div style={{ padding: 40, maxWidth: 400, margin: "auto", textAlign: "center" }}>
      <h2>Login</h2>
      <input name="username" placeholder="Username" onChange={handleChange} style={{ width: "100%", marginBottom: 10, padding: 8 }} />
      <input name="password" type="password" placeholder="Password" onChange={handleChange} style={{ width: "100%", marginBottom: 10, padding: 8 }} />
      <button onClick={handleLogin} style={{ width: "100%", padding: 10, background: "#0b5cab", color: "white" }}>Login</button>
      {message && <p style={{ color: "red", fontWeight: "bold" }}>{message}</p>}
      <p>Don't have an account? <Link to="/register">Register here</Link></p>
    </div>
  );
}

export default Login;
