import React, { useState } from "react";
import axios from "axios";

function Scarcity() {
  const [state, setState] = useState("Telangana");
  const [resource, setResource] = useState("Water");
  const [availability, setAvailability] = useState("");
  const [demand, setDemand] = useState("");

  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  /* ------------------ Unit Mapping ------------------ */
  const RESOURCE_UNITS = {
    Water: "Million Cubic Metres (MCM / year)",
    Electricity: "Megawatts (MW)",
    Health: "Healthcare Capacity Units",
    Food: "Thousand Tonnes / year"
  };

  const DEMAND_UNITS = {
    Water: "Million Cubic Metres (MCM / year)",
    Electricity: "Megawatts (Peak Demand)",
    Health: "Required Capacity Units",
    Food: "Thousand Tonnes / year"
  };

  /* ------------------ Risk Badge Color ------------------ */
  const riskColor = (zone) => {
    if (zone === "Emergency") return "#c62828";
    if (zone === "High Risk") return "#ef6c00";
    if (zone === "Watchlist") return "#f9a825";
    return "#2e7d32";
  };

  const predict = async () => {
    setError("");
    setResult(null);

    if (!availability || !demand) {
      setError("Please enter both availability and demand values");
      return;
    }

    try {
      const res = await axios.post(
        "http://127.0.0.1:5000/resource-scarcity",
        {
          state: state,
          resource: resource,
          availability: Number(availability),
          demand: Number(demand)
        },
        {
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
            "Content-Type": "application/json"
          }
        }
      );

      setResult(res.data);
    } catch (err) {
      console.error(err);
      setError("Failed to analyze resource scarcity");
    }
  };

  return (
    <div style={{ padding: 24 }}>
      {/* ================= HEADER ================= */}
      <h1 style={{ marginBottom: 5 }}>
        Resource Scarcity Intelligence System
      </h1>
      <p style={{ color: "#555", marginBottom: 25 }}>
        State-wise decision support for early warning, planning, and policy action
      </p>

      {/* ================= INPUT SECTION ================= */}
      <h3>🔍 Input Parameters</h3>

      <div
        style={{
          maxWidth: 420,
          padding: 20,
          borderRadius: 10,
          background: "#ffffff",
          boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
          marginBottom: 30
        }}
      >
        <label><b>State</b></label>
        <select
          value={state}
          onChange={(e) => setState(e.target.value)}
          style={{ width: "100%", padding: 8, marginBottom: 12 }}
        >
          {[
            "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh",
            "Delhi","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka",
            "Kerala","Madhya Pradesh","Maharashtra","Odisha","Punjab","Rajasthan",
            "Tamil Nadu","Telangana","Uttar Pradesh","West Bengal"
          ].map(s => <option key={s}>{s}</option>)}
        </select>

        <label><b>Resource Type</b></label>
        <select
          value={resource}
          onChange={(e) => setResource(e.target.value)}
          style={{ width: "100%", padding: 8, marginBottom: 12 }}
        >
          <option>Water</option>
          <option>Electricity</option>
          <option>Health</option>
          <option>Food</option>
        </select>

        <label><b>Availability</b></label>
        <input
          type="number"
          placeholder={RESOURCE_UNITS[resource]}
          value={availability}
          onChange={(e) => setAvailability(e.target.value)}
          style={{ width: "100%", padding: 8, marginBottom: 12 }}
        />

        <label><b>Demand</b></label>
        <input
          type="number"
          placeholder={DEMAND_UNITS[resource]}
          value={demand}
          onChange={(e) => setDemand(e.target.value)}
          style={{ width: "100%", padding: 8, marginBottom: 16 }}
        />

        <button
          onClick={predict}
          style={{
            width: "100%",
            padding: 10,
            background: "#1565c0",
            color: "#fff",
            border: "none",
            borderRadius: 6,
            fontWeight: "bold",
            cursor: "pointer"
          }}
        >
          Analyze Risk
        </button>
      </div>

      {/* ================= RESULT SECTION ================= */}
      {result && (
        <>
          <h3>📊 Risk Assessment</h3>

          <div
            style={{
              maxWidth: 720,
              padding: 24,
              borderRadius: 12,
              background: "#f5f7fa",
              marginBottom: 24
            }}
          >
            <p><b>State:</b> {result.state}</p>
            <p><b>Resource:</b> {result.resource}</p>
            <p><b>Scarcity Score:</b> {result.scarcity_score}</p>

            <p>
              <b>Risk Zone:</b>{" "}
              <span
                style={{
                  padding: "6px 14px",
                  borderRadius: 20,
                  background: riskColor(result.risk_zone),
                  color: "#fff",
                  fontWeight: "bold"
                }}
              >
                {result.risk_zone}
              </span>
            </p>

            <p><b>Key Drivers:</b></p>
            <ul>
              {result.key_drivers.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
          </div>

          <h3>🏛️ Recommended Government Actions</h3>
          <div
            style={{
              maxWidth: 720,
              padding: 20,
              borderRadius: 10,
              background: "#ffffff",
              boxShadow: "0 4px 8px rgba(0,0,0,0.08)"
            }}
          >
            <ul>
              {result.recommended_government_actions.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </div>
        </>
      )}

      {error && <p style={{ color: "red" }}>{error}</p>}

      {/* ================= FOOTER ================= */}
      <p style={{ marginTop: 40, fontSize: 12, color: "#777" }}>
        Indicators are derived from population pressure, climate stress,
        infrastructure efficiency, and demand–supply imbalance (simulated data).
      </p>
    </div>
  );
}

export default Scarcity;
