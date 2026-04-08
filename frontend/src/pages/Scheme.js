import React, { useState } from "react";
import axios from "axios";

function Scheme() {
  const [state, setState] = useState("Telangana");
  const [resource, setResource] = useState("Water");
  const [riskLevel, setRiskLevel] = useState("");
  const [schemes, setSchemes] = useState([]);
  const [error, setError] = useState("");

  const getSchemes = async () => {
    setError("");
    setSchemes([]);

    try {
      const res = await axios.post(
        "http://127.0.0.1:5000/scheme-recommendation",
        {
          state,
          resource,
          risk_level: riskLevel
        },
        {
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
            "Content-Type": "application/json"
          }
        }
      );

      setSchemes(res.data.recommended_schemes || []);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch schemes");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>📋 Government Scheme Recommendation</h2>

      <div style={{ marginBottom: 10 }}>
        <label>State:&nbsp;</label>
        <input
          value={state}
          onChange={(e) => setState(e.target.value)}
        />
      </div>

      <div style={{ marginBottom: 10 }}>
        <label>Resource:&nbsp;</label>
        <select
          value={resource}
          onChange={(e) => setResource(e.target.value)}
        >
          <option value="Water">Water</option>
          <option value="Electricity">Electricity</option>
          <option value="Health">Health</option>
        </select>
      </div>

      <div style={{ marginBottom: 10 }}>
        <label>Risk Level:&nbsp;</label>
        <select
          value={riskLevel}
          onChange={(e) => setRiskLevel(e.target.value)}
        >
          <option value="">Select Risk Level</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
      </div>

      <button onClick={getSchemes} disabled={!riskLevel}>
        Get Recommended Schemes
      </button>

      {error && (
        <p style={{ color: "red", marginTop: 10 }}>
          {error}
        </p>
      )}

      {schemes.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <h4>Recommended Schemes:</h4>
          <ul>
            {schemes.map((scheme, index) => (
              <li key={index}>{scheme}</li>
            ))}
          </ul>
        </div>
      )}

      {schemes.length === 0 && !error && riskLevel && (
        <p style={{ marginTop: 15 }}>
          No schemes found for selected criteria.
        </p>
      )}
    </div>
  );
}

export default Scheme;
