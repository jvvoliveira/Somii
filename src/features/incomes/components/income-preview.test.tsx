import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";

vi.mock("../server/actions", () => ({ saveIncomeAction: vi.fn() }));

import { IncomeForm } from "./income-form";

describe("income allocation preview", () => {
  test("shows public description and both destinations", () => {
    render(
      <IncomeForm
        incomeId="00000000-0000-4000-8000-000000000001"
        hasActiveCouple
      />,
    );

    fireEvent.change(screen.getByLabelText("Valor total"), {
      target: { value: "8000,00" },
    });
    fireEvent.change(
      screen.getByRole("combobox", { name: "Quem pode consultar" }),
      { target: { value: "FIXED" } },
    );
    fireEvent.change(screen.getByLabelText("Valor declarado ao casal"), {
      target: { value: "5000,00" },
    });

    expect(
      screen.getByLabelText("Descri\u00e7\u00e3o p\u00fablica (opcional)"),
    ).toBeVisible();
    const preview = screen.getByRole("region", {
      name: "Pr\u00e9via da distribui\u00e7\u00e3o",
    });
    expect(preview).toHaveTextContent("R$ 3.000,00");
    expect(preview).toHaveTextContent("R$ 5.000,00");
  });

  test("keeps long values complete while editing", () => {
    render(
      <IncomeForm
        incomeId="00000000-0000-4000-8000-000000000001"
        hasActiveCouple
        income={{
          id: "00000000-0000-4000-8000-000000000001",
          description: "Private income",
          public_description: "House income",
          amount_in_cents: 123456789,
          expected_date: "2027-01-31",
          allocation_type: "FIXED",
          allocation_amount_in_cents: 100000000,
          allocation_percentage: null,
        }}
        publicDescription="House income"
      />,
    );

    expect(
      screen.getByLabelText("Descri\u00e7\u00e3o p\u00fablica (opcional)"),
    ).toHaveValue("House income");
    expect(screen.getByLabelText("Valor total")).toHaveValue("1234567,89");
    const preview = screen.getByRole("region", {
      name: "Pr\u00e9via da distribui\u00e7\u00e3o",
    });
    expect(preview).toHaveTextContent("R$ 1.000.000,00");
    expect(preview).toHaveTextContent("R$ 234.567,89");
  });
});
