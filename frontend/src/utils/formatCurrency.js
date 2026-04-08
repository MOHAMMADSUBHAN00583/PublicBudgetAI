export function formatLakhCrore(amount) {
  const lakhCrore = amount / 1e12;
  return `₹ ${lakhCrore.toFixed(2)} Lakh Crore`;
}
