const formatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatMoney(amount: number) {
  return formatter.format(amount);
}

export function formatPackSize(size?: number, unit?: string) {
  if (!size || !unit) return null;
  if (size === 1 && unit === "pcs") return null;
  return `${size} ${unit}`;
}
