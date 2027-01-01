"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { parseIncomeSubmission } from "../domain/submission";

export type IncomeFormState = {
  message: string | null;
  field?:
    | "description"
    | "amount"
    | "expectedDate"
    | "allocationType"
    | "fixedAmount"
    | "percentage";
};

export async function saveIncomeAction(
  _previousState: IncomeFormState,
  formData: FormData,
): Promise<IncomeFormState> {
  const parsed = parseIncomeSubmission(formData);
  if (!parsed.ok) return { message: parsed.message, field: parsed.field };

  const client = await createClient().catch(() => null);
  if (!client) {
    return { message: "Não foi possível salvar a receita. Tente novamente." };
  }

  const { data: auth, error: authError } = await client.auth.getUser();
  if (authError || !auth.user) {
    console.warn("income_save_denied", { reason: "invalid_session" });
    return { message: "Sua sessão expirou. Entre novamente para salvar." };
  }

  const allocation = parsed.command.allocation;
  const { error } = await client.rpc("save_income", {
    p_income_id: parsed.command.incomeId,
    p_description: parsed.command.description,
    p_public_description: parsed.command.publicDescription,
    p_amount_in_cents: parsed.command.amountInCents,
    p_expected_date: parsed.command.expectedDate,
    p_received_date: null,
    p_allocation_type: allocation.type,
    p_allocation_amount_in_cents:
      allocation.type === "FIXED" ? allocation.amountInCents : null,
    p_allocation_percentage:
      allocation.type === "PERCENTAGE" ? allocation.basisPoints / 100 : null,
    p_shared_amount_in_cents: parsed.command.sharedAmountInCents,
  });

  if (error) {
    console.warn("income_save_failed", { reason: "request_rejected" });
    return {
      message:
        "Não foi possível salvar a receita. Confira a distribuição e tente novamente.",
    };
  }

  revalidatePath("/");
  redirect("/?receita=salva");
}

export async function deleteIncomeAction(
  _previousState: IncomeFormState,
  formData: FormData,
): Promise<IncomeFormState> {
  const incomeId = formData.get("incomeId");
  if (
    typeof incomeId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      incomeId,
    )
  ) {
    return { message: "Não foi possível excluir esta receita." };
  }

  const client = await createClient().catch(() => null);
  if (!client) {
    return {
      message: "Não foi possível excluir esta receita. Tente novamente.",
    };
  }

  const { data: auth, error: authError } = await client.auth.getUser();
  if (authError || !auth.user) {
    console.warn("income_delete_denied", { reason: "invalid_session" });
    return { message: "Sua sessão expirou. Entre novamente para excluir." };
  }

  const { error } = await client.rpc("delete_income", {
    p_income_id: incomeId,
  });
  if (error) {
    console.warn("income_delete_failed", { reason: "request_rejected" });
    return {
      message:
        "Não foi possível excluir a receita. Confira o vínculo e tente novamente.",
    };
  }

  revalidatePath("/");
  redirect("/?receita=excluida");
}
