import "server-only";
import { createClient } from "@/lib/supabase/server";
import { getAccessibleSpaces } from "./get-accessible-spaces";

export async function getCurrentSpaces() {
  return getAccessibleSpaces(await createClient());
}
