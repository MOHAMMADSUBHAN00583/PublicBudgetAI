// src/pages/Budget.js
import React, { useState, useRef } from "react";
import axios from "axios";
import { Pie, Bar } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from "chart.js";
import { saveAs } from "file-saver";
import * as XLSX from "xlsx";


ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

function Budget() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const pieRef = useRef();
  const barRef = useRef();

  const uploadExcel = async () => {
    if (!file) {
      setError("❌ Please upload an Excel file");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await axios.post(
        "http://127.0.0.1:5000/upload-budget-excel",
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "multipart/form-data"
          }
        }
      );

      setResult(res.data);
      setError("");
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || "❌ Budget analysis failed");
    }
  };

  const prepareChartData = () => {
    if (!result) return { pie: null, bar: null };
    const sectors = result.predictions.map(row => row.Sector);
    const allocated = result.predictions.map(row => parseFloat(row["Allocated Budget"]));

    const pie = {
      labels: sectors,
      datasets: [{
        label: "Budget Allocation",
        data: allocated,
        backgroundColor: sectors.map((_, i) => `hsl(${(i * 45) % 360}, 70%, 60%)`)
      }]
    };

    const bar = {
      labels: sectors,
      datasets: [{
        label: "Allocated Budget (₹)",
        data: allocated,
        backgroundColor: "rgba(30,144,255,0.7)"
      }]
    };

    return { pie, bar };
  };

  const { pie, bar } = prepareChartData();

  const totalAllocated = result?.predictions.reduce(
    (sum, row) => sum + parseFloat(row["Allocated Budget"]),
    0
  );

  // Download table as Excel
  const downloadTableExcel = () => {
    if (!result) return;
    const ws = XLSX.utils.json_to_sheet(result.predictions);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Budget Allocation");
    XLSX.writeFile(wb, "Budget_Allocation.xlsx");
  };

  // Download chart as PNG
  const downloadChart = (chartRef, name) => {
    if (!chartRef.current) return;
    chartRef.current.toBase64Image && saveAs(chartRef.current.toBase64Image(), `${name}.png`);
  };

  return (
    <div style={{ padding: 40, maxWidth: 1200, margin: "auto" }}>
      <h2 style={{ marginBottom: 20 }}>📊 National Budget Allocation</h2>

      <input type="file" accept=".xlsx" onChange={(e) => setFile(e.target.files[0])} />
      <br /><br />
      <button
        onClick={uploadExcel}
        style={{
          padding: "10px 20px",
          backgroundColor: "#0b5cab",
          color: "white",
          border: "none",
          borderRadius: 5,
          cursor: "pointer",
          fontWeight: "bold"
        }}
      >
        Analyze Budget
      </button>

      {error && <p style={{ color: "red", marginTop: 15 }}>{error}</p>}

      {result && (
        <>
          <h3 style={{ marginTop: 30, color: "#1976d2" }}>
            🔥 Priority Sector: {result.top_sector?.Sector || "N/A"}
          </h3>

          <div style={{ display: "flex", gap: 50, flexWrap: "wrap", marginTop: 30 }}>
            {pie && (
              <div style={{ flex: 1, minWidth: 300 }}>
                <h4>Budget Distribution (Pie Chart)</h4>
                <Pie data={pie} ref={pieRef} />
                <button
                  onClick={() => downloadChart(pieRef, "PieChart_Budget")}
                  style={{ marginTop: 10, padding: "5px 10px" }}
                >
                  Download Pie Chart
                </button>
              </div>
            )}
            {bar && (
              <div style={{ flex: 1, minWidth: 300 }}>
                <h4>Budget Allocation by Sector (Bar Chart)</h4>
                <Bar data={bar} ref={barRef} />
                <button
                  onClick={() => downloadChart(barRef, "BarChart_Budget")}
                  style={{ marginTop: 10, padding: "5px 10px" }}
                >
                  Download Bar Chart
                </button>
              </div>
            )}
          </div>

          <div style={{ marginTop: 30 }}>
            <h4>Summary Table (Download for Full Details)</h4>
            <table
              border="1"
              cellPadding="10"
              style={{
                width: "100%",
                borderCollapse: "collapse",
                textAlign: "center"
              }}
            >
              <thead style={{ backgroundColor: "#f1f1f1" }}>
                <tr>
                  <th>Sector</th>
                  <th>Allocated Budget (₹)</th>
                  <th>Allocation %</th>
                </tr>
              </thead>
              <tbody>
                {result.predictions.map((row, i) => (
                  <tr key={i}>
                    <td>{row.Sector}</td>
                    <td>₹ {parseFloat(row["Allocated Budget"]).toFixed(2)}</td>
                    <td>{((parseFloat(row["Allocated Budget"]) / totalAllocated) * 100).toFixed(2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <button
              onClick={downloadTableExcel}
              style={{ marginTop: 15, padding: "10px 20px", backgroundColor: "#1976d2", color: "white", border: "none", borderRadius: 5 }}
            >
              Download Full Table
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default Budget;
