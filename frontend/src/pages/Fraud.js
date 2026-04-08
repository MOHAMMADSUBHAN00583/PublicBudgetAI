import React, { useState } from "react";
import axios from "axios";

function Fraud() {
  const [department, setDepartment] = useState("");
  const [applicants, setApplicants] = useState("");
  const [vacancies, setVacancies] = useState("");
  const [selected, setSelected] = useState("");
  const [avgScore, setAvgScore] = useState("");
  const [result, setResult] = useState("");

  const predict = async () => {
    try {
      const res = await axios.post(
        "http://127.0.0.1:5000/recruitment-fraud",
        {
          department,
          applicants: Number(applicants),
          vacancies: Number(vacancies),
          selected: Number(selected),
          exam_score_avg: Number(avgScore)
        },
        {
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
            "Content-Type": "application/json"
          }
        }
      );

      setResult(res.data.risk_level);
    } catch (err) {
      console.error(err);
      setResult("Prediction failed");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>🕵️‍♂️ Detect Recruitment Fraud</h2>

      <input
        placeholder="Department"
        value={department}
        onChange={(e) => setDepartment(e.target.value)}
      />
      <br />

      <input
        type="number"
        placeholder="Applicants"
        value={applicants}
        onChange={(e) => setApplicants(e.target.value)}
      />
      <br />

      <input
        type="number"
        placeholder="Vacancies"
        value={vacancies}
        onChange={(e) => setVacancies(e.target.value)}
      />
      <br />

      <input
        type="number"
        placeholder="Selected Candidates"
        value={selected}
        onChange={(e) => setSelected(e.target.value)}
      />
      <br />

      <input
        type="number"
        placeholder="Average Exam Score"
        value={avgScore}
        onChange={(e) => setAvgScore(e.target.value)}
      />
      <br />

      <button onClick={predict}>Detect</button>

      {result && (
        <p
          style={{
            marginTop: 10,
            fontWeight: "bold",
            color: result === "High Risk" ? "red" : "green"
          }}
        >
          Fraud Risk Level: {result}
        </p>
      )}
    </div>
  );
}

export default Fraud;
