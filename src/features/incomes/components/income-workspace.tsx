import { randomUUID } from "node:crypto";
import Link from "next/link";
import { calculateSharedAmount } from "../domain/distribution";
import { DeleteIncomeForm } from "./delete-income-form";
import { IncomeForm } from "./income-form";
import type {
  IncomePageData,
  OwnedIncome,
} from "../server/get-income-page-data";

function formatCurrency(amountInCents: number): string {
  const reais = Math.floor(amountInCents / 100);
  const centavos = String(amountInCents % 100).padStart(2, "0");
  return `R$ ${new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 0,
  }).format(reais)},${centavos}`;
}

function formatDate(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

function sharedAmount(income: OwnedIncome): number {
  if (income.allocation_type === "FIXED") {
    return calculateSharedAmount(income.amount_in_cents, {
      type: "FIXED",
      amountInCents: income.allocation_amount_in_cents ?? 0,
    });
  }
  if (income.allocation_type === "PERCENTAGE") {
    return calculateSharedAmount(income.amount_in_cents, {
      type: "PERCENTAGE",
      basisPoints: Math.round((income.allocation_percentage ?? 0) * 100),
    });
  }
  return calculateSharedAmount(income.amount_in_cents, {
    type: income.allocation_type,
  });
}

export function IncomeWorkspace({
  data,
  saved,
  deleted,
  perspective,
}: {
  data: IncomePageData;
  saved: boolean;
  deleted: boolean;
  perspective: "individual" | "couple";
}) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
      <header className="border-b border-border pb-6">
        <p className="text-sm font-medium text-primary">
          Espaço individual de {data.personalName}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Receitas</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Registre cada receita uma vez e escolha qual parte pode ser consultada
          pelo casal.
        </p>
      </header>

      {data.hasActiveCouple ? (
        <nav aria-label="Perspectiva" className="mt-5 flex gap-2">
          <Link
            href="/?perspectiva=individual"
            aria-current={perspective === "individual" ? "page" : undefined}
            className="inline-flex min-h-11 items-center rounded-md border border-border px-4 text-sm font-semibold aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
          >
            Individual
          </Link>
          <Link
            href="/?perspectiva=casal"
            aria-current={perspective === "couple" ? "page" : undefined}
            className="inline-flex min-h-11 items-center rounded-md border border-border px-4 text-sm font-semibold aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
          >
            Casal
          </Link>
        </nav>
      ) : null}

      {saved ? (
        <p
          className="mt-5 rounded-md bg-muted px-4 py-3 text-sm font-medium"
          role="status"
        >
          Receita salva.
        </p>
      ) : deleted ? (
        <p
          className="mt-5 rounded-md bg-muted px-4 py-3 text-sm font-medium"
          role="status"
        >
          Receita excluída.
        </p>
      ) : null}

      {perspective === "individual" ? (
        <section className="mt-6 rounded-xl border border-border bg-background p-4 sm:p-6">
          <h2 className="text-xl font-semibold">Adicionar receita</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            A distribuição é uma declaração para planejamento. Ela não registra
            transferência ou pagamento.
          </p>
          <div className="mt-5">
            <IncomeForm
              incomeId={randomUUID()}
              hasActiveCouple={data.hasActiveCouple}
            />
          </div>
        </section>
      ) : null}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {perspective === "individual" ? (
          <section aria-labelledby="private-incomes-heading">
            <h2 id="private-incomes-heading" className="text-xl font-semibold">
              Suas receitas
            </h2>
            {data.incomes.length === 0 ? (
              <p className="mt-3 rounded-lg bg-muted p-4 text-sm text-muted-foreground">
                Nenhuma receita registrada ainda.
              </p>
            ) : (
              <ul className="mt-3 space-y-3">
                {data.incomes.map((income) => {
                  const amountDeclared = sharedAmount(income);
                  return (
                    <li
                      key={income.id}
                      className="rounded-lg border border-border p-4"
                    >
                      <p className="font-medium">{income.description}</p>
                      <p className="mt-1 text-lg font-semibold tabular-nums">
                        {formatCurrency(income.amount_in_cents)}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Prevista para {formatDate(income.expected_date)}
                        {amountDeclared > 0
                          ? ` · ${formatCurrency(amountDeclared)} declarado ao casal`
                          : " · somente você"}
                      </p>
                      <details className="mt-3 border-t border-border pt-3">
                        <summary className="min-h-11 cursor-pointer content-center text-sm font-semibold text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                          Editar receita
                        </summary>
                        <div className="pt-4">
                          <IncomeForm
                            incomeId={income.id}
                            income={income}
                            hasActiveCouple={data.hasActiveCouple}
                          />
                          <DeleteIncomeForm incomeId={income.id} />
                        </div>
                      </details>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        ) : null}

        {perspective === "couple" ? (
          <section aria-labelledby="shared-incomes-heading">
            <h2 id="shared-incomes-heading" className="text-xl font-semibold">
              Receitas que o casal pode consultar
            </h2>
            {data.sharedIncomes.length === 0 ? (
              <p className="mt-3 rounded-lg bg-muted p-4 text-sm text-muted-foreground">
                Ainda não há receitas declaradas ao casal.
              </p>
            ) : (
              <ul className="mt-3 space-y-3">
                {data.sharedIncomes.map((income) => (
                  <li
                    key={income.id}
                    className="rounded-lg border border-border p-4"
                  >
                    {income.archived ? (
                      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                        Histórico compartilhado
                      </p>
                    ) : null}
                    <p className="mt-1 font-medium">
                      {income.description ?? "Receita compartilhada"}
                    </p>
                    <p className="mt-1 text-lg font-semibold tabular-nums">
                      {formatCurrency(income.amountInCents)}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Informada por {income.authorName} · prevista para{" "}
                      {formatDate(income.expectedDate)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : null}
      </div>
    </main>
  );
}
