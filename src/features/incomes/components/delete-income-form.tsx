"use client";

import { useActionState } from "react";
import { deleteIncomeAction } from "../server/actions";

export function DeleteIncomeForm({ incomeId }: { incomeId: string }) {
  const [state, formAction, isPending] = useActionState(deleteIncomeAction, {
    message: null,
  });

  return (
    <form
      action={formAction}
      className="mt-4 border-t border-border pt-4"
      onSubmit={(event) => {
        if (
          !window.confirm("Excluir esta receita e a declaração compartilhada?")
        ) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="incomeId" value={incomeId} />
      <button
        className="min-h-11 rounded-md px-3 text-sm font-semibold text-destructive underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60"
        type="submit"
        disabled={isPending}
      >
        {isPending ? "Excluindo…" : "Excluir receita"}
      </button>
      {state.message ? (
        <p role="alert" className="mt-2 text-sm font-medium text-destructive">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
