import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";

vi.mock("../server/actions", () => ({
  saveIncomeAction: vi.fn(),
}));

import { IncomeForm } from "./income-form";

describe("formulário de receita", () => {
  test("explica quais informações ficam privadas", () => {
    render(
      <IncomeForm
        incomeId="00000000-0000-4000-8000-000000000001"
        hasActiveCouple
      />,
    );

    expect(
      screen.getByText(
        "Só você vê a descrição privada e o valor total. O casal vê o valor declarado e, se informado, a descrição pública.",
      ),
    ).toBeVisible();
  });

  test("mostra o campo de valor fixo quando essa distribuição é escolhida", () => {
    render(
      <IncomeForm
        incomeId="00000000-0000-4000-8000-000000000001"
        hasActiveCouple
      />,
    );

    fireEvent.change(
      screen.getByRole("combobox", { name: "Quem pode consultar" }),
      {
        target: { value: "FIXED" },
      },
    );

    expect(screen.getByLabelText("Valor declarado ao casal")).toBeVisible();
  });

  test("não oferece distribuição compartilhada sem vínculo ativo", () => {
    render(
      <IncomeForm
        incomeId="00000000-0000-4000-8000-000000000001"
        hasActiveCouple={false}
      />,
    );

    expect(
      screen.queryByRole("option", { name: "Você e o casal, valor integral" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Somente você" })).toBeVisible();
  });
});
