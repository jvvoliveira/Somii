export function formatCurrency(amountInCents: number): string {
  const wholeReais = Math.floor(amountInCents / 100);
  const cents = String(amountInCents % 100).padStart(2, "0");
  return `R$ ${new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 0,
  }).format(wholeReais)},${cents}`;
}
