import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Tables } from "@/lib/supabase/database.types";

export type OwnedIncome = Pick<
  Tables<"incomes">,
  | "id"
  | "description"
  | "public_description"
  | "amount_in_cents"
  | "expected_date"
  | "allocation_type"
  | "allocation_amount_in_cents"
  | "allocation_percentage"
>;
type AllocationRow = Pick<
  Tables<"income_allocations">,
  | "id"
  | "workspace_id"
  | "author_id"
  | "description"
  | "amount_in_cents"
  | "expected_date"
  | "received_date"
>;

export type SharedIncome = {
  id: string;
  description: string | null;
  amountInCents: number;
  expectedDate: string;
  receivedDate: string | null;
  authorName: string;
  archived: boolean;
};

export type IncomePageData = {
  personalName: string;
  hasActiveCouple: boolean;
  incomes: OwnedIncome[];
  sharedIncomes: SharedIncome[];
};

export async function getIncomePageData(
  client: SupabaseClient<Database>,
): Promise<IncomePageData> {
  const { data: auth, error: authError } = await client.auth.getUser();
  if (authError || !auth.user) {
    console.warn("access_denied", {
      resource: "incomes",
      reason: "invalid_session",
    });
    throw new Error("Acesso não autorizado");
  }

  const { data: spaces, error: spacesError } = await client
    .from("workspaces")
    .select("id,kind,archived_at");
  if (spacesError) throw new Error("Não foi possível consultar as receitas");

  const personalSpace = spaces.find((space) => space.kind === "PERSONAL");
  if (!personalSpace) throw new Error("Espaço individual indisponível");

  const { data: personalMembership, error: membershipError } = await client
    .from("workspace_members")
    .select("user_id")
    .eq("workspace_id", personalSpace.id)
    .maybeSingle();
  if (membershipError || !personalMembership) {
    throw new Error("Espaço individual indisponível");
  }

  const { data: personalProfile, error: profileError } = await client
    .from("profiles")
    .select("id,display_name")
    .eq("id", personalMembership.user_id)
    .maybeSingle();
  if (profileError || !personalProfile) {
    throw new Error("Perfil indisponível");
  }

  const { data: incomes, error: incomesError } = await client
    .from("incomes")
    .select(
      "id,description,public_description,amount_in_cents,expected_date,allocation_type,allocation_amount_in_cents,allocation_percentage",
    )
    .eq("workspace_id", personalSpace.id)
    .order("expected_date", { ascending: false });
  if (incomesError) throw new Error("Não foi possível consultar as receitas");

  const coupleSpaces = spaces.filter((space) => space.kind === "COUPLE");
  const coupleIds = coupleSpaces.map((space) => space.id);
  let allocations: AllocationRow[] = [];
  let memberships: {
    workspace_id: string;
    user_id: string;
    archived_display_name: string | null;
  }[] = [];

  if (coupleIds.length > 0) {
    const [allocationsResult, membershipsResult] = await Promise.all([
      client
        .from("income_allocations")
        .select(
          "id,workspace_id,author_id,description,amount_in_cents,expected_date,received_date",
        )
        .in("workspace_id", coupleIds)
        .order("expected_date", { ascending: false }),
      client
        .from("workspace_members")
        .select("workspace_id,user_id,archived_display_name")
        .in("workspace_id", coupleIds),
    ]);
    if (allocationsResult.error || membershipsResult.error) {
      throw new Error("Não foi possível consultar as receitas compartilhadas");
    }
    allocations = allocationsResult.data ?? [];
    memberships = membershipsResult.data ?? [];
  }

  const activeCoupleIds = new Set(
    coupleSpaces
      .filter((space) => space.archived_at === null)
      .map((space) => space.id),
  );
  const activeParticipantIds = [
    ...new Set(
      memberships
        .filter((member) => activeCoupleIds.has(member.workspace_id))
        .map((member) => member.user_id),
    ),
  ];
  const { data: participantProfiles, error: participantError } =
    activeParticipantIds.length > 0
      ? await client
          .from("profiles")
          .select("id,display_name")
          .in("id", activeParticipantIds)
      : { data: [], error: null };
  if (participantError) {
    throw new Error("Não foi possível consultar os participantes");
  }

  const profileNames = new Map(
    (participantProfiles ?? []).map((profile) => [
      profile.id,
      profile.display_name,
    ]),
  );
  const membershipByWorkspaceAndUser = new Map(
    memberships.map((membership) => [
      `${membership.workspace_id}:${membership.user_id}`,
      membership,
    ]),
  );
  const spaceById = new Map(coupleSpaces.map((space) => [space.id, space]));

  return {
    personalName: personalProfile.display_name,
    hasActiveCouple: activeCoupleIds.size > 0,
    incomes: incomes ?? [],
    sharedIncomes: allocations.map((allocation) => {
      const member = membershipByWorkspaceAndUser.get(
        `${allocation.workspace_id}:${allocation.author_id}`,
      );
      const archived = Boolean(
        spaceById.get(allocation.workspace_id)?.archived_at,
      );
      return {
        id: allocation.id,
        description: allocation.description,
        amountInCents: allocation.amount_in_cents,
        expectedDate: allocation.expected_date,
        receivedDate: allocation.received_date,
        authorName: archived
          ? (member?.archived_display_name ?? "Participante")
          : (profileNames.get(allocation.author_id) ?? "Participante"),
        archived,
      };
    }),
  };
}
