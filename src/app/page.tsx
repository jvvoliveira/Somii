export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-6 py-8 sm:px-10">
      <header aria-label="Somii">
        <p className="text-lg font-semibold tracking-tight">Somii</p>
      </header>

      <section className="mt-24 max-w-2xl space-y-5 sm:mt-32">
        <p className="text-sm font-medium text-foreground/70">
          Planejamento financeiro
        </p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Organize o dinheiro com privacidade individual.
        </h1>
        <p className="max-w-xl text-base leading-7 text-foreground/70">
          A base do aplicativo está pronta para iniciar a implementação do
          planejamento individual e compartilhado.
        </p>
      </section>
    </main>
  );
}
