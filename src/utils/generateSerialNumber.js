export function generateSerialNumber(sku, sequence) {
  const year = new Date().getFullYear();

  return `${sku}-${year}-${String(sequence).padStart(6, "0")}`;
}