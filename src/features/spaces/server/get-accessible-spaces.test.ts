import { describe, expect, test, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { getAccessibleSpaces } from "./get-accessible-spaces";

describe("consulta de espaços", () => {
  test("recusa sessão inválida antes de consultar o banco", async () => {
    const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
    const from = vi.fn();
    const client = {
      auth: {
        getUser: vi
          .fn()
          .mockResolvedValue({ data: { user: null }, error: null }),
      },
      from,
    };

    await expect(
      getAccessibleSpaces(client as unknown as SupabaseClient<Database>),
    ).rejects.toThrow("Acesso não autorizado");
    expect(from).not.toHaveBeenCalled();
    expect(warning).toHaveBeenCalledWith("access_denied", {
      resource: "workspaces",
      reason: "invalid_session",
    });
    warning.mockRestore();
  });

  test("retorna somente a projeção autorizada pela RLS", async () => {
    const select = vi.fn().mockResolvedValue({
      data: [{ id: "workspace-a", kind: "PERSONAL", archived_at: null }],
      error: null,
    });
    const client = {
      auth: {
        getUser: vi
          .fn()
          .mockResolvedValue({ data: { user: { id: "user-a" } }, error: null }),
      },
      from: vi.fn().mockReturnValue({ select }),
    };

    await expect(
      getAccessibleSpaces(client as unknown as SupabaseClient<Database>),
    ).resolves.toEqual([
      { id: "workspace-a", kind: "PERSONAL", archivedAt: null },
    ]);
    expect(client.from).toHaveBeenCalledWith("workspaces");
    expect(select).toHaveBeenCalledWith("id,kind,archived_at");
  });

  test("não repassa detalhes internos de uma falha na consulta", async () => {
    const client = {
      auth: {
        getUser: vi
          .fn()
          .mockResolvedValue({ data: { user: { id: "user-a" } }, error: null }),
      },
      from: vi.fn().mockReturnValue({
        select: vi.fn().mockResolvedValue({
          data: null,
          error: { message: "internal schema detail" },
        }),
      }),
    };

    await expect(
      getAccessibleSpaces(client as unknown as SupabaseClient<Database>),
    ).rejects.toThrow("Não foi possível consultar os espaços");
  });
});
