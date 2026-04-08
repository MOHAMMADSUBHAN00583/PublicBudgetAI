// utils/budgetFormat.js

/**
 * Format amount in Lakh Crores or Crores for display
 * @param {number} amount - The amount in rupees
 * @returns {string} - Formatted string like "₹ 9.1 Lakh Crores"
 */
export function formatLakhCrore(amount) {
  // 🔒 Defensive guard (CRITICAL FIX)
  if (amount === undefined || amount === null || isNaN(amount)) {
    return "—";
  }

  const lakhCrore = amount / 1e12; // 1 Lakh Crore = 1e12
  if (lakhCrore >= 1) {
    return `₹ ${lakhCrore.toFixed(1)} Lakh Crores`;
  }

  const crore = amount / 1e7; // 1 Crore = 1e7
  if (crore >= 1) {
    return `₹ ${crore.toFixed(1)} Crores`;
  }

  return `₹ ${amount.toLocaleString("en-IN")}`;
}

/**
 * Convert amount to numeric value for charting
 * @param {number} amount - The amount in rupees
 * @returns {number} - Scaled value for charts
 */
export function toChartValue(amount) {
  // 🔒 Defensive guard
  if (amount === undefined || amount === null || isNaN(amount)) {
    return 0;
  }

  const lakhCrore = amount / 1e12;
  if (lakhCrore >= 1) return parseFloat(lakhCrore.toFixed(2));

  const crore = amount / 1e7;
  if (crore >= 1) return parseFloat(crore.toFixed(2));

  return amount;
}
