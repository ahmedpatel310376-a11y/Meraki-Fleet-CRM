export const formatNumber = (n) => Number(n).toLocaleString('en-IN')
export const formatINR = (n) =>
  n >= 1e7 ? `₹${(n / 1e7).toFixed(2)} Cr` : n >= 1e5 ? `₹${(n / 1e5).toFixed(1)} L` : `₹${formatNumber(Math.round(n))}`
