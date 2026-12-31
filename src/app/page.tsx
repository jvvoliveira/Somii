import { SomiiLogo } from "@/components/somii-logo";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-6 py-8 wrap-anywhere sm:px-10">
      <header className="text-primary">
        <SomiiLogo />
      </header>

      <section className="mt-24 max-w-2xl space-y-5 sm:mt-32">
        <p className="text-sm font-medium text-muted-foreground">
          Planejamento financeiro
        </p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Organize o dinheiro com privacidade individual.
        </h1>
        <p className="max-w-xl text-base leading-7 text-muted-foreground">
          Planeje suas finanças e os objetivos do casal, escolhendo o que
          compartilhar.
        </p>
      </section>
    </main>
  );
}
