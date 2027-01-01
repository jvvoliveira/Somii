import { MAX_AMOUNT_IN_CENTS } from "./distribution";

export function parseAmountInCents(value: string): number | null {
  const match = /^(\d+)(?:[,.](\d{1,2}))?$/.exec(value.trim());
  if (!match) return null;

  const reais = Number(match[1]);
  if (
    !Number.isSafeInteger(reais) ||
    reais > Math.floor(MAX_AMOUNT_IN_CENTS / 100)
  ) {
    return null;
  }

  const centavos = Number((match[2] ?? "").padEnd(2, "0") || "0");
  const amountInCents = reais * 100 + centavos;
  return Number.isSafeInteger(amountInCents) ? amountInCents : null;
}

export function parsePercentageBasisPoints(value: string): number | null {
  const match = /^(\d{1,3})(?:[,.](\d{1,2}))?$/.exec(value.trim());
  if (!match) return null;

  const percentage = Number(match[1]);
  const fraction = Number((match[2] ?? "").padEnd(2, "0") || "0");
  if (percentage > 100 || (percentage === 100 && fraction > 0)) return null;
  return percentage * 100 + fraction;
}

export function formatAmountInput(amountInCents: number): string {
  const reais = Math.floor(amountInCents / 100);
  const cents = String(amountInCents % 100).padStart(2, "0");
  return `${reais},${cents}`;
}
