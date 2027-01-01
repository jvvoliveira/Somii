import { describe, expect, test } from "vitest";
import { calculateSharedAmount } from "./distribution";

describe("distribuição da receita", () => {
  test("mantém privada, compartilha integralmente e aceita valor fixo", () => {
    expect(calculateSharedAmount(800_000, { type: "NONE" })).toBe(0);
    expect(calculateSharedAmount(800_000, { type: "FULL" })).toBe(800_000);
    expect(
      calculateSharedAmount(800_000, {
        type: "FIXED",
        amountInCents: 500_000,
      }),
    ).toBe(500_000);
  });

  test("aplica percentual com precisão inteira e meio centavo para cima", () => {
    expect(
      calculateSharedAmount(900_000, {
        type: "PERCENTAGE",
        basisPoints: 6_000,
      }),
    ).toBe(540_000);
    expect(
      calculateSharedAmount(1, {
        type: "PERCENTAGE",
        basisPoints: 5_000,
      }),
    ).toBe(1);
  });

  test.each([
    [0, { type: "NONE" }],
    [1.5, { type: "FULL" }],
    [Number.MAX_SAFE_INTEGER + 1, { type: "FULL" }],
    [800_000, { type: "FIXED", amountInCents: 800_001 }],
    [800_000, { type: "PERCENTAGE", basisPoints: 10_001 }],
    [800_000, { type: "PERCENTAGE", basisPoints: 10.5 }],
  ] as const)("rejeita entrada inválida %s", (amount, allocation) => {
    expect(() => calculateSharedAmount(amount, allocation)).toThrow();
  });
});
