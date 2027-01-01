import { describe, expect, test } from "vitest";
import { parseIncomeSubmission } from "./submission";

const incomeId = "00000000-0000-4000-8000-000000000001";

function submission(values: Record<string, string>): FormData {
  const formData = new FormData();
  for (const [key, value] of Object.entries(values)) formData.set(key, value);
  return formData;
}

describe("envio de receita", () => {
  test("prepara uma receita fixa sem compartilhar a descrição privada", () => {
    expect(
      parseIncomeSubmission(
        submission({
          incomeId,
          description: "  Salário  ",
          publicDescription: "  Renda para as contas  ",
          amount: "8000,00",
          expectedDate: "2027-01-31",
          allocationType: "FIXED",
          fixedAmount: "5000,00",
        }),
      ),
    ).toEqual({
      ok: true,
      command: {
        incomeId,
        description: "Salário",
        publicDescription: "Renda para as contas",
        amountInCents: 800_000,
        expectedDate: "2027-01-31",
        allocation: { type: "FIXED", amountInCents: 500_000 },
        sharedAmountInCents: 500_000,
      },
    });
  });

  test("calcula 60 por cento da receita no mesmo comando", () => {
    const result = parseIncomeSubmission(
      submission({
        incomeId,
        description: "Receita variável",
        amount: "9000,00",
        expectedDate: "2027-01-31",
        allocationType: "PERCENTAGE",
        percentage: "60",
      }),
    );

    expect(result.ok && result.command.sharedAmountInCents).toBe(540_000);
  });

  test("normaliza descrição pública vazia para null sem reutilizar a privada", () => {
    const result = parseIncomeSubmission(
      submission({
        incomeId,
        description: "Salário privado",
        publicDescription: "   ",
        amount: "8000,00",
        expectedDate: "2027-01-31",
        allocationType: "FIXED",
        fixedAmount: "5000,00",
      }),
    );

    expect(result.ok && result.command.publicDescription).toBeNull();
  });

  test.each(["2027-02-29", "2027-01-1", "not-a-date"])(
    "recusa a data financeira inválida %s",
    (expectedDate) => {
      const result = parseIncomeSubmission(
        submission({
          incomeId,
          description: "Salário",
          amount: "100,00",
          expectedDate,
          allocationType: "NONE",
        }),
      );

      expect(result).toEqual({
        ok: false,
        message: "Confira a descrição, o valor e a data.",
        field: "expectedDate",
      });
    },
  );

  test("recusa distribuição fixa acima do total antes da persistência", () => {
    const result = parseIncomeSubmission(
      submission({
        incomeId,
        description: "Salário",
        amount: "8000,00",
        expectedDate: "2027-01-31",
        allocationType: "FIXED",
        fixedAmount: "8000,01",
      }),
    );

    expect(result).toEqual({
      ok: false,
      message: "O valor destinado ao casal não pode superar a receita.",
      field: "fixedAmount",
    });
  });
});
