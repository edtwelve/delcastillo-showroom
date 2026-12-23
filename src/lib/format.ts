const copNumberFormatter = new Intl.NumberFormat('es-CO', {
  maximumFractionDigits: 0,
});

export function formatCOP(amount: number): string {
  if (!Number.isFinite(amount)) {
    return '$ 0';
  }
  const rounded = Math.round(amount);
  if (rounded < 0) {
    return `- $ ${copNumberFormatter.format(Math.abs(rounded))}`;
  }
  return `$ ${copNumberFormatter.format(rounded)}`;
}
