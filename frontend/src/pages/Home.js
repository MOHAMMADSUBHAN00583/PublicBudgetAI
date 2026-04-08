import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

function Home() {
  const { role, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  // Default role as 'USER' if undefined
  const displayRole = role || "USER";

  return (
    <div>
      {/* TOP HEADER */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "15px 40px",
          borderBottom: "1px solid #ddd",
          background: "white"
        }}
      >
        <h2 style={{ margin: 0, color: "#1976d2" }}> NationWise</h2>

        {!role ? (
          <div style={{ display: "flex", gap: "15px" }}>
            <button onClick={() => navigate("/login")} style={loginBtn}>
              🔐 Login
            </button>
            <button onClick={() => navigate("/register")} style={loginBtn}>
              📝 Register
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", alignItems: "center" }}>
            <span style={{ marginRight: 15, fontWeight: "bold" }}>
              👤 {displayRole.toUpperCase()}
            </span>
            <button onClick={logout} style={loginBtn}>
              🚪 Logout
            </button>
          </div>
        )}
      </header>

      {/* HERO SECTION */}
      <section
        style={{
          padding: "90px 40px",
          background: "linear-gradient(135deg, #0f4c81, #1976d2)",
          color: "white",
          textAlign: "center"
        }}
      >
        <h1 style={{ fontSize: "44px", marginBottom: "20px" }}>
          AI-Driven Public Budgeting & Resource Allocation
        </h1>

        <p style={{ fontSize: "18px", maxWidth: "900px", margin: "0 auto" }}>
          An intelligent governance platform for Indian public budgeting,
          resource scarcity detection, scheme recommendations, and recruitment
          fraud detection using AI & Machine Learning.
        </p>
      </section>

      {/* PLATFORM FEATURES */}
      {role && (
        <section style={{ padding: "60px 40px", background: "#f9f9f9" }}>
          <h2 style={{ textAlign: "center", marginBottom: "40px" }}>
            🚀 Platform Capabilities
          </h2>

          <div style={gridStyle}>
            <Feature
        
        
        title="💰 AI Budget Allocation (₹ INR)"
              desc="XGBoost-based allocation using GDP, population, inflation, and sector-wise demand across Indian states."
              onClick={() => navigate("/budget/dashboard")}
            />
            <Feature
              title="🌾 Resource Scarcity Detection"
              desc="Identifies under-served regions using clustering and predictive modeling."
              onClick={() => navigate("/scarcity")}
            />
            <Feature
              title="📑 Scheme Recommendation"
              desc="Suggests targeted government schemes for state and sector upliftment."
              onClick={() => navigate("/scheme")}
            />
            <Feature
              title="🕵️ Recruitment Fraud Detection"
              desc="Detects anomalies in recruitment & procurement using Isolation Forest."
              onClick={() => navigate("/fraud")}
            />
          </div>
        </section>
      )}

      {/* FOOTER */}
      <footer
        style={{
          textAlign: "center",
          padding: "20px",
          background: "#0f4c81",
          color: "white"
        }}
      >
        © 2025 NationWise | AI-Driven Governance Platform
      </footer>
    </div>
  );
}

/* FEATURE CARD */
function Feature({ title, desc, onClick }) {
  return (
    <div style={cardStyle} onClick={onClick}>
      <h3>{title}</h3>
      <p>{desc}</p>
    </div>
  );
}

/* STYLES */
const gridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
  gap: "25px",
  cursor: "pointer"
};

const cardStyle = {
  background: "white",
  padding: "24px",
  borderRadius: "12px",
  boxShadow: "0 10px 20px rgba(0,0,0,0.1)",
  lineHeight: "1.6",
  transition: "transform 0.2s",
  textAlign: "center"
};

const loginBtn = {
  padding: "8px 18px",
  fontSize: "14px",
  background: "#1976d2",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
  fontWeight: "bold"
};

export default Home;
