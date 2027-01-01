export const MAX_AMOUNT_IN_CENTS = Number.MAX_SAFE_INTEGER;

export type IncomeAllocation =
  | { type: "NONE" | "FULL" }
  | { type: "FIXED"; amountInCents: number }
  | { type: "PERCENTAGE"; basisPoints: number };

export function calculateSharedAmount(
  amountInCents: number,
  allocation: IncomeAllocation,
): number {
  if (
    !Number.isSafeInteger(amountInCents) ||
    amountInCents <= 0 ||
    amountInCents > MAX_AMOUNT_IN_CENTS
  ) {
    throw new Error("Valor de receita inválido");
  }

  switch (allocation.type) {
    case "NONE":
      return 0;
    case "FULL":
      return amountInCents;
    case "FIXED":
      if (
        !Number.isSafeInteger(allocation.amountInCents) ||
        allocation.amountInCents < 0 ||
        allocation.amountInCents > amountInCents
      ) {
        throw new Error("Valor compartilhado inválido");
      }
      return allocation.amountInCents;
    case "PERCENTAGE": {
      if (
        !Number.isSafeInteger(allocation.basisPoints) ||
        allocation.basisPoints < 0 ||
        allocation.basisPoints > 10_000
      ) {
        throw new Error("Percentual inválido");
      }

      const wholeShare =
        Math.floor(amountInCents / 10_000) * allocation.basisPoints;
      const remainderShare = Math.floor(
        ((amountInCents % 10_000) * allocation.basisPoints + 5_000) / 10_000,
      );
      return wholeShare + remainderShare;
    }
  }
}
