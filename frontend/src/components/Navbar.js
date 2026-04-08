import { useContext } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

function Navbar() {
  const { role, logout, isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();

  if (!isAuthenticated) return null;

  const linkStyle = ({ isActive }) => ({
    padding: "8px 14px",
    borderRadius: 6,
    textDecoration: "none",
    fontWeight: 500,
    color: isActive ? "#1976d2" : "#444",
    background: isActive ? "#e3f2fd" : "transparent"
  });

  return (
    <div
      style={{
        height: 64,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 40px",
        background: "white",
        borderBottom: "1px solid #e0e0e0"
      }}
    >
      {/* LEFT */}
      <div style={{ display: "flex", alignItems: "center", gap: 25 }}>
        <h3 style={{ margin: 0, color: "#1976d2" }}>🇮🇳 NationWise</h3>

        {/* Budget Pages */}
        <NavLink to="/budget/dashboard" style={linkStyle}>
          Dashboard
        </NavLink>

        <NavLink to="/budget/analytics" style={linkStyle}>
          Analytics
        </NavLink>

        <NavLink to="/budget/download" style={linkStyle}>
          Download
        </NavLink>

        <NavLink to="/scarcity" style={linkStyle}>
          Scarcity
        </NavLink>

        {role === "admin" && (
          <NavLink to="/fraud" style={linkStyle}>
            Fraud
          </NavLink>
        )}
      </div>

      {/* RIGHT */}
      <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
        <span style={{ fontWeight: "bold", color: "#555" }}>
          👤 {role?.toUpperCase()}
        </span>

        <button
          onClick={() => {
            logout();
            navigate("/");
          }}
          style={{
            padding: "6px 14px",
            background: "#1976d2",
            color: "white",
            border: "none",
            borderRadius: 6,
            cursor: "pointer"
          }}
        >
          Logout
        </button>
      </div>
    </div>
  );
}

export default Navbar;
