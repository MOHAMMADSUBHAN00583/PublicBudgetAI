import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { formatLakhCrore } from "../utils/budgetFormat"; // import utility

export default function BudgetDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("budgetData");
    if (stored) setData(JSON.parse(stored));
  }, []);

  // -------------------- SAFE GUARD --------------------
  if (!data || !data.predictions) {
    return (
      <div style={{ padding: 40 }}>
        <h2>📊 National Budget Dashboard</h2>
        <p>No budget data found.</p>
        <p>Please upload an Excel file first.</p>
        <button onClick={() => navigate("/budget/upload")} style={btn}>
          Upload Budget Excel →
        </button>
      </div>
    );
  }

  // -------------------- TOTAL BUDGET --------------------
  const total = data.predictions.reduce(
    (s, r) => s + Number(r["Allocated Budget"]),
    0
  );

  // -------------------- DOWNLOAD FUNCTION --------------------
  const handleDownload = () => {
    const ws = XLSX.utils.json_to_sheet(data.predictions);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Budget Allocation");
    const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(
      new Blob([wbout], { type: "application/octet-stream" }),
      "Budget_Allocation.xlsx"
    );
  };

  return (
    <div style={{ padding: 40 }}>
      <h2>📊 National Budget Dashboard</h2>

      <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
        <KPI title="Total Budget Allocated" value={formatLakhCrore(total)} />
        <KPI title="Priority Sector" value={data.top_sector?.Sector || "N/A"} />
        <KPI title="Total Sectors" value={data.predictions.length} />
      </div>

      <br />

      <button onClick={() => navigate("/budget/analytics")} style={btn}>
        View Analytics →
      </button>

      <button
        onClick={handleDownload}
        style={{ ...btn, marginLeft: 20, backgroundColor: "#28a745" }}
      >
        Download Full Table 📥
      </button>
    </div>
  );
}

// -------------------- KPI COMPONENT --------------------
function KPI({ title, value }) {
  return (
    <div
      style={{
        padding: 20,
        background: "#f5f7fa",
        borderRadius: 10,
        width: 220,
        boxShadow: "0 4px 10px rgba(0,0,0,0.1)"
      }}
    >
      <h4>{title}</h4>
      <h2>{value}</h2>
    </div>
  );
}

// -------------------- STYLES --------------------
const btn = {
  padding: "10px 18px",
  background: "#1976d2",
  color: "white",
  border: "none",
  borderRadius: 6,
  cursor: "pointer",
  fontWeight: "bold"
};
