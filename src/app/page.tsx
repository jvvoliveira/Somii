import { LandingPage } from "./landing-page";
import { IncomeWorkspace } from "@/features/incomes/components/income-workspace";
import { getIncomePageData } from "@/features/incomes/server/get-income-page-data";
import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ receita?: string; perspectiva?: string }>;
}) {
  await connection();

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) {
    return <LandingPage />;
  }

  const client = await createClient();
  const { data: auth } = await client.auth.getUser();
  if (!auth.user) return <LandingPage />;

  const data = await getIncomePageData(client);
  const params = await searchParams;
  return (
    <IncomeWorkspace
      data={data}
      saved={params.receita === "salva"}
      deleted={params.receita === "excluida"}
      perspective={params.perspectiva === "casal" ? "couple" : "individual"}
    />
  );
}
