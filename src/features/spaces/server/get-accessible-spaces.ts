import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

export type AccessibleSpace = {
  id: string;
  kind: "PERSONAL" | "COUPLE";
  archivedAt: string | null;
};

export async function getAccessibleSpaces(
  client: SupabaseClient<Database>,
): Promise<AccessibleSpace[]> {
  const { data: auth, error: authError } = await client.auth.getUser();
  if (authError || !auth.user) {
    console.warn("access_denied", {
      resource: "workspaces",
      reason: "invalid_session",
    });
    throw new Error("Acesso não autorizado");
  }

  const { data, error } = await client
    .from("workspaces")
    .select("id,kind,archived_at");
  if (error) {
    throw new Error("Não foi possível consultar os espaços");
  }

  return (data ?? []).map((space) => ({
    id: space.id,
    kind: space.kind,
    archivedAt: space.archived_at,
  }));
}
