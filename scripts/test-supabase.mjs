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
