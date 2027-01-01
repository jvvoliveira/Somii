import { beforeEach, describe, expect, test, vi } from "vitest";

const { createClientMock, revalidatePathMock, redirectMock } = vi.hoisted(
  () => ({
    createClientMock: vi.fn(),
    revalidatePathMock: vi.fn(),
    redirectMock: vi.fn(),
  }),
);

vi.mock("@/lib/supabase/server", () => ({
  createClient: createClientMock,
}));
vi.mock("next/cache", () => ({ revalidatePath: revalidatePathMock }));
vi.mock("next/navigation", () => ({ redirect: redirectMock }));

import { deleteIncomeAction, saveIncomeAction } from "./actions";

function submission(values: Record<string, string>): FormData {
  const formData = new FormData();
  for (const [key, value] of Object.entries(values)) formData.set(key, value);
  return formData;
}

const incomeId = "00000000-0000-4000-8000-000000000001";

function authenticatedClient(rpc = vi.fn().mockResolvedValue({ error: null })) {
  return {
    rpc,
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: { id: "auth-user-a" } },
        error: null,
      }),
    },
  };
}

describe("ações de receita", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    redirectMock.mockImplementation(() => {
      throw new Error("redirected");
    });
  });

  test("valida a sessão e grava a distribuição calculada pelo domínio", async () => {
    const rpc = vi.fn().mockResolvedValue({ error: null });
    createClientMock.mockResolvedValue(authenticatedClient(rpc));

    await expect(
      saveIncomeAction(
        { message: null },
        submission({
          incomeId,
          description: "Receita privada",
          publicDescription: "Renda para as contas",
          amount: "9000,00",
          expectedDate: "2027-01-31",
          allocationType: "PERCENTAGE",
          percentage: "60",
        }),
      ),
    ).rejects.toThrow("redirected");

    expect(rpc).toHaveBeenCalledWith("save_income", {
      p_income_id: incomeId,
      p_description: "Receita privada",
      p_public_description: "Renda para as contas",
      p_amount_in_cents: 900_000,
      p_expected_date: "2027-01-31",
      p_received_date: null,
      p_allocation_type: "PERCENTAGE",
      p_allocation_amount_in_cents: null,
      p_allocation_percentage: 60,
      p_shared_amount_in_cents: 540_000,
    });
    expect(revalidatePathMock).toHaveBeenCalledWith("/");
    expect(redirectMock).toHaveBeenCalledWith("/?receita=salva");
  });

  test("não chama a persistência quando o valor compartilhado excede o total", async () => {
    const rpc = vi.fn();
    createClientMock.mockResolvedValue(authenticatedClient(rpc));

    const state = await saveIncomeAction(
      { message: null },
      submission({
        incomeId,
        description: "Receita privada",
        amount: "8000,00",
        expectedDate: "2027-01-31",
        allocationType: "FIXED",
        fixedAmount: "8000,01",
      }),
    );

    expect(state.message).toMatch(/não pode superar a receita/i);
    expect(createClientMock).not.toHaveBeenCalled();
    expect(rpc).not.toHaveBeenCalled();
  });

  test("recusa a gravação sem sessão e não chama o RPC", async () => {
    const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
    const client = authenticatedClient();
    client.auth.getUser.mockResolvedValue({
      data: { user: null },
      error: null,
    });
    createClientMock.mockResolvedValue(client);

    const state = await saveIncomeAction(
      { message: null },
      submission({
        incomeId,
        description: "Receita privada",
        amount: "8000,00",
        expectedDate: "2027-01-31",
        allocationType: "NONE",
      }),
    );

    expect(state.message).toMatch(/sessão expirou/i);
    expect(client.rpc).not.toHaveBeenCalled();
    expect(warning).toHaveBeenCalledWith("income_save_denied", {
      reason: "invalid_session",
    });
    warning.mockRestore();
  });

  test("substitui detalhes internos do banco por uma mensagem segura", async () => {
    const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
    const rpc = vi.fn().mockResolvedValue({
      error: { message: "private column internal_schema" },
    });
    createClientMock.mockResolvedValue(authenticatedClient(rpc));

    const state = await saveIncomeAction(
      { message: null },
      submission({
        incomeId,
        description: "Receita privada",
        amount: "8000,00",
        expectedDate: "2027-01-31",
        allocationType: "NONE",
      }),
    );

    expect(state.message).toMatch(/não foi possível salvar a receita/i);
    expect(state.message).not.toContain("private column");
    expect(warning).toHaveBeenCalledWith("income_save_failed", {
      reason: "request_rejected",
    });
    warning.mockRestore();
  });

  test("exclui apenas pelo RPC autenticado e revalida a lista", async () => {
    const rpc = vi.fn().mockResolvedValue({ error: null });
    createClientMock.mockResolvedValue(authenticatedClient(rpc));

    await expect(
      deleteIncomeAction({ message: null }, submission({ incomeId })),
    ).rejects.toThrow("redirected");

    expect(rpc).toHaveBeenCalledWith("delete_income", {
      p_income_id: incomeId,
    });
    expect(revalidatePathMock).toHaveBeenCalledWith("/");
    expect(redirectMock).toHaveBeenCalledWith("/?receita=excluida");
  });
});
