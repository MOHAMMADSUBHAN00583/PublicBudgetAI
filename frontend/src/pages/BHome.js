import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div style={{ height: "100vh", display: "grid", placeItems: "center" }}>
      <button
        onClick={() => navigate("/login")}
        style={{
          padding: "14px 40px",
          fontSize: 18,
          background: "#0b5cab",
          color: "white",
          border: "none",
          borderRadius: 6,
          cursor: "pointer"
        }}
      >
        🔐 Login
      </button>
    </div>
  );
}
