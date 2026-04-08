import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

export default function BudgetUpload() {
  const [file, setFile] = useState(null);
  const [totalBudget, setTotalBudget] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const upload = async () => {
    // Validation
    if (!file || !totalBudget || Number(totalBudget) <= 0) {
      setError("❌ Please provide a valid total budget (in crores) and Excel file");
      return;
    }

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("total_budget", totalBudget);

      const res = await axios.post(
        "http://127.0.0.1:5000/upload-budget-excel",
        fd,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      // Store result for dashboard & analytics
      localStorage.setItem("budgetData", JSON.stringify(res.data));

      navigate("/budget/dashboard");
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || "❌ Budget analysis failed");
    }
  };

  return (
    <div style={{ padding: 40, maxWidth: 600, margin: "auto" }}>
      <h2>💰 AI Budget Allocation</h2>

      <label style={{ fontWeight: "bold" }}>Total Budget (₹ Crores)</label>
      <br />
      <input
        type="number"
        placeholder="Eg: 45000"
        value={totalBudget}
        onChange={(e) => setTotalBudget(e.target.value)}
        style={input}
      />

      <br /><br />

      <label style={{ fontWeight: "bold" }}>Upload Budget Data (Excel)</label>
      <br />
      <input
        type="file"
        accept=".xlsx"
        onChange={(e) => setFile(e.target.files[0])}
      />

      <br /><br />

      {error && <p style={{ color: "red" }}>{error}</p>}

      <button onClick={upload} style={btn}>
        🚀 Generate Budget
      </button>

      <p style={{ marginTop: 20, color: "#666", fontSize: 14 }}>
        Budget will be automatically distributed using historical data, current demand, and AI-assisted policy weights. Percentages and allocations are shown in the dashboard and analytics pages.
      </p>
    </div>
  );
}

/* ---------------- STYLES ---------------- */
const input = {
  width: "100%",
  padding: "10px",
  marginTop: 6,
  borderRadius: 6,
  border: "1px solid #ccc",
  fontSize: 14
};

const btn = {
  padding: "12px 20px",
  background: "#1976d2",
  color: "white",
  border: "none",
  borderRadius: 6,
  cursor: "pointer",
  fontWeight: "bold"
};
