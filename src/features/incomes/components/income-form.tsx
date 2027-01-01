"use client";

import { useActionState, useId, useState } from "react";
import { formatAmountInput } from "../domain/input";
import type { IncomeFormState } from "../server/actions";
import { saveIncomeAction } from "../server/actions";
import type { OwnedIncome } from "../server/get-income-page-data";

type Income = OwnedIncome;

function initialAllocation(income?: Income) {
  if (!income) return "NONE";
  return income.allocation_type;
}

function initialFixedAmount(income?: Income) {
  if (
    income?.allocation_type !== "FIXED" ||
    income.allocation_amount_in_cents === null
  ) {
    return "";
  }
  return formatAmountInput(income.allocation_amount_in_cents);
}

function initialPercentage(income?: Income) {
  if (
    income?.allocation_type !== "PERCENTAGE" ||
    income.allocation_percentage === null
  ) {
    return "";
  }
  return String(income.allocation_percentage).replace(".", ",");
}

export function IncomeForm({
  incomeId,
  income,
  hasActiveCouple,
}: {
  incomeId: string;
  income?: Income;
  hasActiveCouple: boolean;
}) {
  const [state, formAction, isPending] = useActionState<
    IncomeFormState,
    FormData
  >(saveIncomeAction, { message: null });
  const [allocationType, setAllocationType] = useState(
    initialAllocation(income),
  );
  const formId = useId();
  const privacyNoteId = `${formId}-privacy-note`;
  const percentageHelpId = `${formId}-percentage-help`;
  const errorId = `${formId}-error`;
  const describedBy = (field: NonNullable<IncomeFormState["field"]>) =>
    state.field === field ? errorId : undefined;

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="incomeId" value={incomeId} />

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-medium">
          Descrição privada
          <input
            className="h-11 rounded-md border border-input bg-background px-3 text-base font-normal"
            name="description"
            aria-invalid={state.field === "description"}
            aria-describedby={describedBy("description")}
            required
            defaultValue={income?.description ?? ""}
            autoComplete="off"
          />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Valor total
          <input
            className="h-11 rounded-md border border-input bg-background px-3 text-base font-normal tabular-nums"
            name="amount"
            aria-invalid={state.field === "amount"}
            aria-describedby={[privacyNoteId, describedBy("amount")]
              .filter(Boolean)
              .join(" ")}
            inputMode="decimal"
            placeholder="0,00"
            required
            defaultValue={
              income ? formatAmountInput(income.amount_in_cents) : ""
            }
          />
        </label>
        <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">
          Data prevista
          <input
            className="h-11 rounded-md border border-input bg-background px-3 text-base font-normal"
            type="date"
            name="expectedDate"
            aria-invalid={state.field === "expectedDate"}
            aria-describedby={describedBy("expectedDate")}
            required
            defaultValue={income?.expected_date ?? ""}
          />
        </label>
      </div>

      <fieldset className="grid gap-4 rounded-lg border border-border p-4">
        <legend className="px-1 text-sm font-semibold">
          Destino da receita
        </legend>
        <label className="grid gap-1.5 text-sm font-medium">
          Quem pode consultar
          <select
            className="h-11 rounded-md border border-input bg-background px-3 text-base font-normal"
            name="allocationType"
            aria-invalid={state.field === "allocationType"}
            aria-describedby={describedBy("allocationType")}
            value={allocationType}
            onChange={(event) =>
              setAllocationType(event.target.value as Income["allocation_type"])
            }
          >
            <option value="NONE">Somente você</option>
            {hasActiveCouple ? (
              <>
                <option value="FULL">Você e o casal, valor integral</option>
                <option value="FIXED">Você e o casal, valor fixo</option>
                <option value="PERCENTAGE">Você e o casal, percentual</option>
              </>
            ) : null}
          </select>
        </label>

        {allocationType === "FIXED" && hasActiveCouple ? (
          <label className="grid gap-1.5 text-sm font-medium sm:max-w-sm">
            Valor declarado ao casal
            <input
              className="h-11 rounded-md border border-input bg-background px-3 text-base font-normal tabular-nums"
              name="fixedAmount"
              aria-invalid={state.field === "fixedAmount"}
              aria-describedby={describedBy("fixedAmount")}
              inputMode="decimal"
              placeholder="0,00"
              required
              defaultValue={initialFixedAmount(income)}
            />
          </label>
        ) : null}

        {allocationType === "PERCENTAGE" && hasActiveCouple ? (
          <label className="grid gap-1.5 text-sm font-medium sm:max-w-sm">
            Percentual declarado ao casal
            <div className="relative">
              <input
                className="h-11 w-full rounded-md border border-input bg-background px-3 pr-10 text-base font-normal tabular-nums"
                name="percentage"
                aria-invalid={state.field === "percentage"}
                aria-describedby={[percentageHelpId, describedBy("percentage")]
                  .filter(Boolean)
                  .join(" ")}
                inputMode="decimal"
                placeholder="60"
                required
                defaultValue={initialPercentage(income)}
              />
              <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm font-normal text-muted-foreground">
                %
              </span>
            </div>
            <span
              id={percentageHelpId}
              className="font-normal text-muted-foreground"
            >
              Use até duas casas decimais.
            </span>
          </label>
        ) : null}

        <p id={privacyNoteId} className="text-sm text-muted-foreground">
          Só você vê a descrição privada e o valor total. O casal vê apenas o
          valor declarado.
        </p>
      </fieldset>

      {state.message ? (
        <p
          id={errorId}
          role="alert"
          className="text-sm font-medium text-destructive"
        >
          {state.message}
        </p>
      ) : null}

      <button
        className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-wait disabled:opacity-60"
        type="submit"
        disabled={isPending}
      >
        {isPending
          ? "Salvando…"
          : income
            ? "Salvar alterações"
            : "Salvar receita"}
      </button>
    </form>
  );
}
