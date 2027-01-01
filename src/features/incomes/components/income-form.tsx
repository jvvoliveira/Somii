"use client";

import { useActionState, useId, useState } from "react";
import {
  calculateSharedAmount,
  type IncomeAllocation,
} from "../domain/distribution";
import {
  formatAmountInput,
  parseAmountInCents,
  parsePercentageBasisPoints,
} from "../domain/input";
import type { IncomeFormState } from "../server/actions";
import { saveIncomeAction } from "../server/actions";
import type { OwnedIncome } from "../server/get-income-page-data";
import { formatCurrency } from "./format-currency";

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
  publicDescription,
  hasActiveCouple,
}: {
  incomeId: string;
  income?: Income;
  publicDescription?: string | null;
  hasActiveCouple: boolean;
}) {
  const [state, formAction, isPending] = useActionState<
    IncomeFormState,
    FormData
  >(saveIncomeAction, { message: null });
  const [allocationType, setAllocationType] = useState(
    initialAllocation(income),
  );
  const [amount, setAmount] = useState(
    income ? formatAmountInput(income.amount_in_cents) : "",
  );
  const [fixedAmount, setFixedAmount] = useState(initialFixedAmount(income));
  const [percentage, setPercentage] = useState(initialPercentage(income));
  const formId = useId();
  const privacyNoteId = `${formId}-privacy-note`;
  const percentageHelpId = `${formId}-percentage-help`;
  const errorId = `${formId}-error`;
  const describedBy = (field: NonNullable<IncomeFormState["field"]>) =>
    state.field === field ? errorId : undefined;
  const preview = getAllocationPreview(
    amount,
    allocationType,
    fixedAmount,
    percentage,
  );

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
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            aria-invalid={state.field === "amount"}
            aria-describedby={[privacyNoteId, describedBy("amount")]
              .filter(Boolean)
              .join(" ")}
            inputMode="decimal"
            placeholder="0,00"
            required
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
              value={fixedAmount}
              onChange={(event) => setFixedAmount(event.target.value)}
              aria-invalid={state.field === "fixedAmount"}
              aria-describedby={describedBy("fixedAmount")}
              inputMode="decimal"
              placeholder="0,00"
              required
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
                value={percentage}
                onChange={(event) => setPercentage(event.target.value)}
                aria-invalid={state.field === "percentage"}
                aria-describedby={[percentageHelpId, describedBy("percentage")]
                  .filter(Boolean)
                  .join(" ")}
                inputMode="decimal"
                placeholder="60"
                required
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

        {hasActiveCouple && allocationType !== "NONE" ? (
          <label className="grid gap-1.5 text-sm font-medium">
            Descrição pública (opcional)
            <input
              className="h-11 rounded-md border border-input bg-background px-3 text-base font-normal"
              name="publicDescription"
              defaultValue={publicDescription ?? ""}
              autoComplete="off"
              aria-describedby={privacyNoteId}
            />
          </label>
        ) : null}

        <p id={privacyNoteId} className="text-sm text-muted-foreground">
          Só você vê a descrição privada e o valor total. O casal vê o valor
          declarado e, se informado, a descrição pública.
        </p>
      </fieldset>

      <section
        aria-label="Prévia da distribuição"
        aria-live="polite"
        aria-atomic="true"
        className="rounded-lg bg-muted p-4"
      >
        <h3 className="text-sm font-semibold">Prévia da distribuição</h3>
        {preview ? (
          <dl className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Individual</dt>
              <dd className="font-semibold wrap-anywhere tabular-nums">
                {formatCurrency(preview.personalAmountInCents)}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Casal</dt>
              <dd className="font-semibold wrap-anywhere tabular-nums">
                {formatCurrency(preview.sharedAmountInCents)}
              </dd>
            </div>
          </dl>
        ) : (
          <p className="mt-1 text-sm text-muted-foreground">
            Informe valores válidos para ver a prévia.
          </p>
        )}
      </section>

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

function getAllocationPreview(
  amount: string,
  allocationType: Income["allocation_type"],
  fixedAmount: string,
  percentage: string,
): { personalAmountInCents: number; sharedAmountInCents: number } | null {
  const amountInCents = parseAmountInCents(amount);
  if (amountInCents === null || amountInCents <= 0) return null;

  let allocation: IncomeAllocation;
  if (allocationType === "FIXED") {
    const amountToShare = parseAmountInCents(fixedAmount);
    if (amountToShare === null) return null;
    allocation = { type: "FIXED", amountInCents: amountToShare };
  } else if (allocationType === "PERCENTAGE") {
    const basisPoints = parsePercentageBasisPoints(percentage);
    if (basisPoints === null) return null;
    allocation = { type: "PERCENTAGE", basisPoints };
  } else {
    allocation = { type: allocationType };
  }

  try {
    const sharedAmountInCents = calculateSharedAmount(
      amountInCents,
      allocation,
    );
    return {
      personalAmountInCents: amountInCents - sharedAmountInCents,
      sharedAmountInCents,
    };
  } catch {
    return null;
  }
}
