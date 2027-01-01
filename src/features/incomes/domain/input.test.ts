import { describe, expect, test } from "vitest";
import {
  formatAmountInput,
  parseAmountInCents,
  parsePercentageBasisPoints,
} from "./input";

describe("entrada de valores de receita", () => {
  test.each([
    ["8000", 800_000],
    ["8000,5", 800_050],
    ["8000.05", 800_005],
    [" 0,01 ", 1],
  ])("interpreta %s como centavos inteiros", (input, expected) => {
    expect(parseAmountInCents(input)).toBe(expected);
  });

  test.each(["", "-1", "1,234", "1.2.3", "1 000", "90071992547410,00"])(
    "recusa valor malformado ou acima do limite %s",
    (input) => {
      expect(parseAmountInCents(input)).toBeNull();
    },
  );

  test.each([
    ["60", 6_000],
    ["33,33", 3_333],
    ["100,00", 10_000],
    ["0", 0],
  ])("interpreta %s como pontos-base", (input, expected) => {
    expect(parsePercentageBasisPoints(input)).toBe(expected);
  });

  test.each(["100,01", "-1", "1,234", "abc"])(
    "recusa percentual fora do formato ou intervalo %s",
    (input) => {
      expect(parsePercentageBasisPoints(input)).toBeNull();
    },
  );

  test("formata centavos sem perder zeros finais", () => {
    expect(formatAmountInput(500_000)).toBe("5000,00");
    expect(formatAmountInput(5_001)).toBe("50,01");
  });
});
