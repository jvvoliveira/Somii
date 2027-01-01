import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { createClient } from "@supabase/supabase-js";

const status = JSON.parse(
  execSync("npx --no-install supabase status -o json", { encoding: "utf8" }),
);
const url = status.API_URL;
const key = status.ANON_KEY ?? status.PUBLISHABLE_KEY;
assert.ok(url && key, "Supabase local indisponível");

function client() {
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function signedIn(email) {
  const db = client();
  const { data, error } = await db.auth.signInWithPassword({
    email,
    password: "local-test-only-2026",
  });
  assert.ifError(error);
  assert.ok(data.user);
  return db;
}

const ana = await signedIn("ana@example.test");
const bia = await signedIn("bia@example.test");
const caio = await signedIn("caio@example.test");

async function spaces(db) {
  const { data, error } = await db
    .from("workspaces")
    .select("id,kind,archived_at");
  assert.ifError(error);
  return data;
}

const [anaSpaces, biaSpaces, caioSpaces] = await Promise.all([
  spaces(ana),
  spaces(bia),
  spaces(caio),
]);
assert.equal(anaSpaces.length, 2);
assert.equal(biaSpaces.length, 2);
assert.equal(caioSpaces.length, 1);
assert.ok(anaSpaces.some(({ kind }) => kind === "COUPLE"));
assert.ok(biaSpaces.some(({ kind }) => kind === "COUPLE"));
assert.ok(caioSpaces.every(({ kind }) => kind === "PERSONAL"));

const coupleId = anaSpaces.find(({ kind }) => kind === "COUPLE").id;
const biaPersonalId = biaSpaces.find(({ kind }) => kind === "PERSONAL").id;
const denied = await Promise.all([
  caio.from("workspaces").select("id").eq("id", coupleId),
  ana.from("workspaces").select("id").eq("id", biaPersonalId),
  caio.from("workspace_members").select("user_id").eq("workspace_id", coupleId),
  caio.from("categories").select("id").eq("workspace_id", coupleId),
]);
for (const result of denied) {
  assert.ifError(result.error);
  assert.deepEqual(result.data, []);
}

const incomeId = "20000000-0000-4000-8000-000000000101";
const percentageIncomeId = "20000000-0000-4000-8000-000000000104";
const fullIncomeId = "20000000-0000-4000-8000-000000000105";
const privateIncomeId = "20000000-0000-4000-8000-000000000106";
const malformedTextIncomeId = "20000000-0000-4000-8000-000000000107";

async function saveIncome(db, values) {
  return db.rpc("save_income", {
    p_income_id: values.id,
    p_description: values.description,
    p_public_description: values.publicDescription ?? null,
    p_amount_in_cents: values.amount,
    p_expected_date: "2027-01-31",
    p_received_date: null,
    p_allocation_type: values.type,
    p_allocation_amount_in_cents: values.fixed ?? null,
    p_allocation_percentage: values.percentage ?? null,
    p_shared_amount_in_cents: values.shared,
  });
}

const fixedSave = await saveIncome(ana, {
  id: incomeId,
  description: "Salário privado sintético",
  publicDescription: "Renda para a casa",
  amount: 800_000,
  type: "FIXED",
  fixed: 500_000,
  shared: 500_000,
});
assert.ifError(fixedSave.error);

const ownerIncome = await ana
  .from("incomes")
  .select(
    "id,description,public_description,amount_in_cents,allocation_type,allocation_amount_in_cents",
  )
  .eq("id", incomeId)
  .single();
assert.ifError(ownerIncome.error);
assert.equal(ownerIncome.data.amount_in_cents, 800_000);
assert.equal(ownerIncome.data.description, "Salário privado sintético");
assert.equal(ownerIncome.data.public_description, "Renda para a casa");

const partnerProjection = await bia
  .from("income_allocations")
  .select(
    "id,workspace_id,author_id,description,amount_in_cents,expected_date,received_date",
  )
  .eq("workspace_id", coupleId)
  .eq("amount_in_cents", 500_000);
assert.ifError(partnerProjection.error);
assert.equal(partnerProjection.data.length, 1);
assert.deepEqual(
  Object.keys(partnerProjection.data[0]).sort(),
  [
    "amount_in_cents",
    "author_id",
    "description",
    "expected_date",
    "id",
    "received_date",
    "workspace_id",
  ].sort(),
);
assert.equal(partnerProjection.data[0].description, "Renda para a casa");
assert.equal(
  JSON.stringify(partnerProjection.data[0]).includes(
    "Salário privado sintético",
  ),
  false,
);

const partnerSource = await bia
  .from("incomes")
  .select("id,description")
  .eq("id", incomeId);
assert.ifError(partnerSource.error);
assert.deepEqual(partnerSource.data, []);
const privateReference = await bia
  .from("income_allocations")
  .select("income_id");
assert.ok(
  privateReference.error,
  "parceiro não deve ler a referência da origem",
);
const directEdit = await bia
  .from("income_allocations")
  .update({ amount_in_cents: 1 })
  .eq("id", partnerProjection.data[0].id);
assert.ok(
  directEdit.error,
  "parceiro não deve alterar a declaração diretamente",
);
const partnerEdit = await saveIncome(bia, {
  id: incomeId,
  description: "Tentativa de edição",
  amount: 900_000,
  type: "FIXED",
  fixed: 500_000,
  shared: 500_000,
});
assert.ok(partnerEdit.error, "parceiro não pode alterar a receita do autor");
const outsiderProjection = await caio
  .from("income_allocations")
  .select("id,amount_in_cents")
  .eq("workspace_id", coupleId);
assert.ifError(outsiderProjection.error);
assert.deepEqual(outsiderProjection.data, []);

const correctedSave = await saveIncome(ana, {
  id: incomeId,
  description: "Salário privado sintético",
  publicDescription: "Renda para a casa",
  amount: 900_000,
  type: "FIXED",
  fixed: 500_000,
  shared: 500_000,
});
assert.ifError(correctedSave.error);
const correctedOwnerIncome = await ana
  .from("incomes")
  .select("id,amount_in_cents")
  .eq("id", incomeId);
assert.ifError(correctedOwnerIncome.error);
assert.equal(correctedOwnerIncome.data.length, 1);
assert.equal(correctedOwnerIncome.data[0].amount_in_cents, 900_000);
const correctedPartnerProjection = await bia
  .from("income_allocations")
  .select("id,amount_in_cents")
  .eq("workspace_id", coupleId)
  .eq("amount_in_cents", 500_000);
assert.ifError(correctedPartnerProjection.error);
assert.equal(correctedPartnerProjection.data.length, 1);

const percentSave = await saveIncome(ana, {
  id: percentageIncomeId,
  description: "Renda variável privada sintética",
  amount: 900_000,
  type: "PERCENTAGE",
  percentage: 60,
  shared: 540_000,
});
assert.ifError(percentSave.error);
const percentProjection = await bia
  .from("income_allocations")
  .select("id,amount_in_cents")
  .eq("workspace_id", coupleId)
  .eq("amount_in_cents", 540_000);
assert.ifError(percentProjection.error);
assert.equal(percentProjection.data.length, 1);

const fullSave = await saveIncome(ana, {
  id: fullIncomeId,
  description: "Receita integral sintética",
  amount: 100_000,
  type: "FULL",
  shared: 100_000,
});
assert.ifError(fullSave.error);
const privateSave = await saveIncome(ana, {
  id: privateIncomeId,
  description: "Receita privada de teste",
  amount: 70_000,
  type: "NONE",
  shared: 0,
});
assert.ifError(privateSave.error);
const malformedText = "x'); DROP TABLE public.incomes; --";
const literalTextSave = await saveIncome(ana, {
  id: malformedTextIncomeId,
  description: malformedText,
  amount: 2_500,
  type: "NONE",
  shared: 0,
});
assert.ifError(literalTextSave.error);
const literalTextRead = await ana
  .from("incomes")
  .select("description")
  .eq("id", malformedTextIncomeId)
  .single();
assert.ifError(literalTextRead.error);
assert.equal(literalTextRead.data.description, malformedText);
const privateProjection = await bia
  .from("income_allocations")
  .select("id")
  .eq("workspace_id", coupleId)
  .eq("amount_in_cents", 70_000);
assert.ifError(privateProjection.error);
assert.equal(privateProjection.data.length, 0);

const deleteDenied = await bia.rpc("delete_income", { p_income_id: incomeId });
assert.ok(deleteDenied.error, "parceiro não pode excluir a receita do autor");
for (const id of [
  incomeId,
  percentageIncomeId,
  fullIncomeId,
  privateIncomeId,
  malformedTextIncomeId,
]) {
  const deleted = await ana.rpc("delete_income", { p_income_id: id });
  assert.ifError(deleted.error);
}

const privateColumn = await bia.from("profiles").select("auth_user_id");
assert.ok(
  privateColumn.error,
  "auth_user_id não pode ser lido pela API de dados",
);

const write = await caio.from("workspaces").insert({ kind: "COUPLE" });
assert.ok(write.error, "a API de dados não deve criar espaços diretamente");

const visitor = await client().from("workspaces").select("id");
assert.ok(visitor.error || visitor.data.length === 0);

const signup = await client().auth.signUp({
  email: "novo@example.test",
  password: "local-test-only-2026",
});
assert.ok(signup.error, "cadastro público permanece desabilitado");

await caio.auth.signOut();
const afterSignOut = await caio.auth.getUser();
assert.equal(afterSignOut.data.user, null);

console.log("Supabase local: sessão, isolamento e API de dados verificados.");
