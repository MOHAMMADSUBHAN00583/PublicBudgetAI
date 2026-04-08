// src/pages/BudgetSummary.js
import { motion } from "framer-motion";
import { useState } from "react";
import { formatLakhCrore } from "../utils/budgetFormat";

export default function BudgetSummary() {
  const stored = localStorage.getItem("budgetData");
  const data = stored ? JSON.parse(stored) : null;

  const [activeIndex, setActiveIndex] = useState(-1);

  /* ------------------ SAFETY GUARDS ------------------ */
  if (
    !data ||
    !Array.isArray(data.predictions) ||
    data.predictions.length === 0
  ) {
    return <p style={{ padding: 40 }}>No budget data available</p>;
  }

  /* ------------------ CLEAN & SORT DATA ------------------ */
  const sectors = data.predictions
    .filter(
      (s) =>
        s &&
        s.Sector &&
        typeof s["Allocated Budget"] === "number" &&
        typeof s.allocation_percentage === "number" &&
        s.Sector !== "Defence"
    )
    .sort((a, b) => b["Allocated Budget"] - a["Allocated Budget"]);

  if (sectors.length === 0) {
    return <p style={{ padding: 40 }}>Budget data incomplete</p>;
  }

  /* ------------------ PRIORITY SECTOR (ROBUST) ------------------ */
  const prioritySector =
    data.top_sector?.Sector ||
    sectors[0]?.Sector ||
    "N/A";

  return (
    <div style={{ background: "#fff", position: "relative" }}>
      {/* ================= FIXED PROJECT NAME ================= */}
      <div style={projectName}>NATIONWISE · AI PUBLIC BUDGETING</div>

      {/* ================= FIRST SECTION ================= */}
      <section style={firstSection}>
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1 }}
          style={heroCircle}
        >
          <div style={{ fontSize: 14, letterSpacing: 1 }}>
            UNION BUDGET 2025–26
          </div>

          <div style={{ fontSize: 42, fontWeight: 800, marginTop: 10 }}>
            {formatLakhCrore(data.total_budget_rupees)}
          </div>

          <div style={{ fontSize: 14 }}>Lakh Crore</div>

          {/* ✅ Priority Sector Display */}
          <div style={{ marginTop: 12, fontSize: 13 }}>
            <strong>Priority Sector:</strong>{" "}
            <span style={{ fontWeight: 700 }}>{prioritySector}</span>
          </div>
        </motion.div>

        <div style={totalText}>
          <h1>Total Union Budget</h1>
          <p>
            India’s total Union Budget for 2025–26 stands at{" "}
            <strong>{formatLakhCrore(data.total_budget_rupees)}</strong> lakh
            crore, covering all major sectors including welfare, infrastructure,
            defence, and interest obligations.
          </p>
        </div>
      </section>

      {/* ================= STICKY WHITE BALL ================= */}
      <div style={stickyWrapper}>
        <div style={whiteBall} />

        {sectors.map((s, i) => {
          const size = Math.min(
            Math.sqrt(s["Allocated Budget"]) / 700,
            180
          );

          const angle = (i * 360) / sectors.length;
          const radius = 230;

          return (
            <motion.div
              key={s.Sector}
              initial={{ scale: 0, opacity: 0 }}
              animate={
                activeIndex >= i
                  ? {
                      scale: 1,
                      opacity: 1,
                      x: radius * Math.cos((angle * Math.PI) / 180),
                      y: radius * Math.sin((angle * Math.PI) / 180),
                    }
                  : { scale: 0, opacity: 0 }
              }
              transition={{ type: "spring", stiffness: 140, damping: 16 }}
              style={{
                position: "absolute",
                width: size,
                height: size,
                borderRadius: "50%",
                background:
                  activeIndex === i
                    ? "#f0f27a"
                    : `hsl(${i * 32}, 70%, 60%)`,
                color: "#111",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                padding: 16,
                boxShadow: "0 15px 35px rgba(0,0,0,0.15)",
              }}
            >
              <div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>
                  {s.Sector}
                </div>
                <div style={{ fontSize: 26, fontWeight: 800 }}>
                  {s.allocation_percentage.toFixed(1)}%
                </div>
                <div style={{ fontSize: 12 }}>
                  {formatLakhCrore(s["Allocated Budget"])} Lakh Cr
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ================= SCROLL STORY ================= */}
      {sectors.map((s, i) => (
        <section key={s.Sector} style={scrollSection}>
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.6 }}
            onViewportEnter={() => setActiveIndex(i)}
            style={infoPanel}
          >
            <h2>{s.Sector}</h2>
            <h1>{formatLakhCrore(s["Allocated Budget"])} Lakh Crore</h1>
            <p>
              {s.allocation_percentage.toFixed(1)}% of the total Union Budget is
              allocated to {s.Sector.toLowerCase()}.
            </p>
          </motion.div>
        </section>
      ))}

      {/* ================= FIXED LEGEND ================= */}
      <div style={legend}>
        {sectors.map((s, i) => (
          <div key={s.Sector} style={legendItem}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                background: `hsl(${i * 32}, 70%, 60%)`,
              }}
            />
            <span>{s.Sector}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ================= STYLES ================= */

const projectName = {
  position: "fixed",
  top: 16,
  left: 24,
  fontSize: 14,
  fontWeight: 700,
  zIndex: 50,
};

const firstSection = {
  height: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "0 10%",
};

const totalText = {
  maxWidth: 420,
};

const stickyWrapper = {
  position: "sticky",
  top: 80,
  height: "70vh",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 5,
};

const heroCircle = {
  width: 360,
  height: 360,
  borderRadius: "50%",
  background: "#ff6b6b",
  color: "#fff",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  textAlign: "center",
};

const whiteBall = {
  width: 520,
  height: 520,
  borderRadius: "50%",
  background: "#f5f5f5",
  position: "absolute",
};

const scrollSection = {
  height: "100vh",
  display: "flex",
  justifyContent: "flex-start",
  alignItems: "center",
  paddingLeft: "8%",
};

const infoPanel = {
  maxWidth: 420,
};

const legend = {
  position: "fixed",
  bottom: 20,
  left: "50%",
  transform: "translateX(-50%)",
  display: "flex",
  gap: 16,
  whiteSpace: "nowrap",
  overflowX: "auto",
  padding: "6px 12px",
  fontSize: 12,
  zIndex: 40,
  maxWidth: "90vw",
};

const legendItem = {
  display: "flex",
  alignItems: "center",
  gap: 6,
  flexShrink: 0,
};
