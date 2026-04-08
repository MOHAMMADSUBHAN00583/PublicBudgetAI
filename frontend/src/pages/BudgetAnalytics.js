import { Pie, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
} from "chart.js";
import { formatLakhCrore } from "../utils/budgetFormat";
import { useNavigate } from "react-router-dom";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
);

export default function BudgetAnalytics() {
  const navigate = useNavigate();

  const stored = localStorage.getItem("budgetData");
  const data = stored ? JSON.parse(stored) : null;

  if (!data || !data.predictions || data.predictions.length === 0) {
    return <p style={{ padding: 40 }}>No data available</p>;
  }

  // ---------------- OFFICIAL SECTORS ----------------
  const OFFICIAL_SECTORS = [
    "Interest",
    "Subsidy",
    "Defence",
    "Transport",
    "Pension",
    "IT And Telecom",
    "Agriculture",
    "Rural Development",
    "Education",
    "Health",
    "Energy",
    "Social Welfare",
    "Infrastructure",
    "Others"
  ];

  // ---------------- AGGREGATE DATA ----------------
  const sectorMap = OFFICIAL_SECTORS.reduce(
    (acc, s) => ({ ...acc, [s]: 0 }),
    {}
  );

  let total = 0;

  data.predictions.forEach((row) => {
    const sector = OFFICIAL_SECTORS.includes(row.Sector)
      ? row.Sector
      : "Others";

    const value = Number(row["Allocated Budget"]) || 0;
    sectorMap[sector] += value;
    total += value;
  });

  const labels = Object.keys(sectorMap);
  const values = Object.values(sectorMap);
  const percentages = values.map((v) =>
    total ? ((v / total) * 100).toFixed(1) : "0.0"
  );

  // ---------------- PIE CHART DATA ----------------
  const pieData = {
    labels: labels.map((l, i) => `${l} (${percentages[i]}%)`),
    datasets: [
      {
        data: values,
        backgroundColor: labels.map(
          (_, i) => `hsl(${i * 25}, 70%, 60%)`
        ),
        borderWidth: 1,
        hoverOffset: 12
      }
    ]
  };

  // ---------------- BAR CHART DATA ----------------
  const barData = {
    labels,
    datasets: [
      {
        label: "Allocated Budget (₹)",
        data: values,
        backgroundColor: "rgba(25, 118, 210, 0.75)",
        borderRadius: 8,
        barThickness: 30
      }
    ]
  };

  // ---------------- CHART OPTIONS (ANIMATED) ----------------
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 1200,
      easing: "easeOutQuart"
    },
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          padding: 18,
          boxWidth: 14
        }
      },
      tooltip: {
        backgroundColor: "#1e1e1e",
        callbacks: {
          label: function (context) {
            const idx = context.dataIndex;
            return `${labels[idx]}: ${formatLakhCrore(
              values[idx]
            )} (${percentages[idx]}%)`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function (value) {
            return formatLakhCrore(value);
          }
        },
        grid: {
          color: "rgba(0,0,0,0.06)"
        }
      },
      x: {
        grid: {
          display: false
        }
      }
    }
  };

  // ---------------- UI ----------------
  return (
    <div style={{ padding: 40 }}>
      <h2 style={{ marginBottom: 10 }}>📊 Budget Analytics</h2>
      <p style={{ marginBottom: 20, color: "#555" }}>
        Sector-wise allocation analysis based on AI-driven priority scoring
      </p>

      {/* 🔥 CTA TO INTERACTIVE STORY */}
      <button
        onClick={() => navigate("/budget/summary")}
        style={{
          padding: "12px 24px",
          marginBottom: 30,
          background:
            "linear-gradient(135deg, #ff6b6b, #ff8e53)",
          color: "#fff",
          border: "none",
          borderRadius: 8,
          fontSize: 15,
          cursor: "pointer",
          boxShadow: "0 6px 14px rgba(0,0,0,0.15)"
        }}
      >
        ✨ View Interactive Budget Summary
      </button>

      <div style={{ display: "flex", gap: 40, flexWrap: "wrap" }}>
        <div
          style={{
            flex: 1,
            minWidth: 320,
            height: 420,
            transition: "transform 0.3s",
          }}
        >
          <h4>Budget Distribution</h4>
          <Pie data={pieData} options={options} />
        </div>

        <div
          style={{
            flex: 1,
            minWidth: 320,
            height: 420,
            transition: "transform 0.3s",
          }}
        >
          <h4>Allocation by Sector</h4>
          <Bar data={barData} options={options} />
        </div>
      </div>
    </div>
  );
}
