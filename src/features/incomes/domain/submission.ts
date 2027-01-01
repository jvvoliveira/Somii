import { calculateSharedAmount, type IncomeAllocation } from "./distribution";
import { parseAmountInCents, parsePercentageBasisPoints } from "./input";

export type SaveIncomeCommand = {
  incomeId: string;
  description: string;
  publicDescription: string | null;
  amountInCents: number;
  expectedDate: string;
  allocation: IncomeAllocation;
  sharedAmountInCents: number;
};

export type SubmissionResult =
  | { ok: true; command: SaveIncomeCommand }
  | {
      ok: false;
      message: string;
      field?:
        | "description"
        | "amount"
        | "expectedDate"
        | "allocationType"
        | "fixedAmount"
        | "percentage";
    };

function getText(formData: FormData, name: string): string | null {
  const value = formData.get(name);
  return typeof value === "string" ? value : null;
}

function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value
  );
}

export function parseIncomeSubmission(formData: FormData): SubmissionResult {
  const incomeId = getText(formData, "incomeId");
  const description = getText(formData, "description")?.trim();
  const publicDescription = getText(formData, "publicDescription")?.trim();
  const amount = getText(formData, "amount");
  const expectedDate = getText(formData, "expectedDate");
  const allocationType = getText(formData, "allocationType");

  if (
    !incomeId ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      incomeId,
    ) ||
    !description ||
    amount === null ||
    expectedDate === null ||
    !isCalendarDate(expectedDate)
  ) {
    return {
      ok: false,
      message: "Confira a descrição, o valor e a data.",
      field: !description
        ? "description"
        : amount === null
          ? "amount"
          : "expectedDate",
    };
  }

  const amountInCents = parseAmountInCents(amount);
  if (amountInCents === null || amountInCents <= 0) {
    return {
      ok: false,
      message: "Informe um valor maior que zero.",
      field: "amount",
    };
  }

  let allocation: IncomeAllocation;
  if (allocationType === "NONE" || allocationType === "FULL") {
    allocation = { type: allocationType };
  } else if (allocationType === "FIXED") {
    const fixedAmount = getText(formData, "fixedAmount");
    const amountToShare =
      fixedAmount === null ? null : parseAmountInCents(fixedAmount);
    if (amountToShare === null) {
      return {
        ok: false,
        message: "Informe o valor destinado ao casal.",
        field: "fixedAmount",
      };
    }
    allocation = { type: "FIXED", amountInCents: amountToShare };
  } else if (allocationType === "PERCENTAGE") {
    const percentage = getText(formData, "percentage");
    const basisPoints =
      percentage === null ? null : parsePercentageBasisPoints(percentage);
    if (basisPoints === null) {
      return {
        ok: false,
        message: "Informe um percentual entre 0 e 100.",
        field: "percentage",
      };
    }
    allocation = { type: "PERCENTAGE", basisPoints };
  } else {
    return {
      ok: false,
      message: "Escolha como distribuir esta receita.",
      field: "allocationType",
    };
  }

  try {
    const sharedAmountInCents = calculateSharedAmount(
      amountInCents,
      allocation,
    );
    return {
      ok: true,
      command: {
        incomeId,
        description,
        publicDescription:
          sharedAmountInCents > 0 ? publicDescription || null : null,
        amountInCents,
        expectedDate,
        allocation,
        sharedAmountInCents,
      },
    };
  } catch {
    return {
      ok: false,
      message: "O valor destinado ao casal não pode superar a receita.",
      field: allocation.type === "FIXED" ? "fixedAmount" : "amount",
    };
  }
}
