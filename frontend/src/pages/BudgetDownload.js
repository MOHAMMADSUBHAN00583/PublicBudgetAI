import * as XLSX from "xlsx";

export default function BudgetDownload() {
  const data = JSON.parse(localStorage.getItem("budgetData"));

  const download = () => {
    const ws = XLSX.utils.json_to_sheet(data.predictions);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Budget");
    XLSX.writeFile(wb, "Budget_Allocation.xlsx");
  };

  return (
    <div style={{ padding: 40 }}>
      <h2>Download Budget Report</h2>
      <button onClick={download}>Download Excel</button>
    </div>
  );
}
