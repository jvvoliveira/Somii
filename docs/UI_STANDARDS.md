# Somii · Padrões de interface do organizador financeiro

[Visão geral](../README.md) · [Arquitetura](ARCHITECTURE.md)

As convenções abaixo orientam a primeira implementação. A paleta de exemplo é ilustrativa e ainda depende de validação visual. A interface deve permitir o primeiro lançamento sem configuração prévia e mostrar com clareza quem verá os dados.

## 1. Como decidir onde colocar um estilo

| Necessidade | Escolha inicial | Exemplo |
| --- | --- | --- |
| Organizar elementos de uma tela | Utilitários locais | `grid gap-4 sm:grid-cols-2` |
| Expressar um significado visual recorrente | Token semântico | `text-income` |
| Exibir uma coleção homogênea | Uma estrutura JSX com `map` | Lista de categorias |
| Repetir estrutura, comportamento ou acessibilidade | Componente React | Campo de valor monetário com erro e descrição |
| Alterar apenas a aparência ou o tamanho de um componente | Variante tipada | `<Button variant="outline">` |
| Mostrar um valor calculado em tempo de execução | Propriedade CSS ou componente especializado | Progresso de uma meta |
| Resolver seletor complexo e isolado | CSS Module local, se simplificar a leitura | Integração com marcação de terceiros |

**Pergunta de revisão** — Se o produto mudar amanhã, esses trechos precisam mudar juntos? Se sim, extraia a regra comum. Coincidência entre duas classes de layout não basta. Evite wrappers que apenas renomeiam uma div, limites arbitrários de classes e uso sistemático de `@apply` para encurtar JSX.

## 2. Estrutura inicial

- `src/app/globals.css` centraliza o tema, a integração Tailwind e os estilos globais mínimos.
- `src/components/ui/` reúne as primitivas do shadcn/ui e as adaptações compartilhadas. Conferir os aliases do projeto antes de adicionar componentes. Revisar o diff antes de substituir arquivos locais.
- `src/components/finance/` recebe componentes financeiros já usados por mais de uma funcionalidade.
- `src/features/<feature>/components/` recebe a primeira versão de um componente específico.
- `src/lib/utils.ts` contém o utilitário compartilhado `cn` para classes condicionais, seguindo a configuração do shadcn/ui.

As páginas compõem os elementos. O domínio calcula resultados, parcelas e acertos em centavos. A camada de apresentação recebe só os dados autorizados e formata valores com um único formatador pt-BR/BRL. Ocultar uma informação com CSS não protege dados.

## 3. Contrato de design tokens

Um token nomeia uma decisão visual. O nome deve resistir a mudanças de marca. Por exemplo, `income` continua significando receita mesmo que sua cor mude.

| Uso | Convenção |
| --- | --- |
| Superfícies | `bg-background text-foreground`, `bg-card text-card-foreground` |
| Ações e foco | `bg-primary text-primary-foreground`, `ring-ring` |
| Informação secundária | `text-muted-foreground`, mantendo contraste |
| Valores financeiros | `text-income`, `text-expense`, `text-reserve` |
| Erro ou ação destrutiva | `destructive` nas variantes apropriadas. Uma despesa comum não é um erro. |
| Espaçamento | Escala nativa. Começar com `gap-2` entre itens relacionados, `gap-4` entre campos, `gap-6` entre seções. |
| Tipografia | `text-sm` para apoio, `text-base` para conteúdo, `text-2xl font-semibold tabular-nums` para totais principais. |
| Forma | Usar a escala de raios do tema. Preferir a aparência padrão das primitivas antes de criar variantes. |

### Exemplo de extensão do tema

Acrescentar ao CSS gerado pelo shadcn/ui, preservando seus imports e tokens existentes. No Tailwind v4, `@theme inline` expõe a variável referenciada como utilitário. O prefixo `--color-` permite usar `text-income`. Os exemplos abaixo são para texto sobre branco no tema claro. Outras superfícies e temas exigem nova verificação.

```css
:root {
  --income: #166534;
  --expense: #9f1239;
  --reserve: #1e40af;
}

@theme inline {
  --color-income: var(--income);
  --color-expense: var(--expense);
  --color-reserve: var(--reserve);
}
```

Evitar repetir cores literais, inclusive nos gráficos. Uma exceção legítima é a cor escolhida pelo usuário para uma categoria. Validar o formato e aplicar como estilo limitado ao marcador, mantendo o texto legível com o token do tema. Não aceitar CSS livre nem montar nomes de utilitários com dados do usuário.

## 4. Exemplo de reutilização no dashboard

O Tailwind detecta nomes completos presentes no código. Evitar construir classes como `text-${kind}`. Um mapa tipado mantém os valores detectáveis e faz o TypeScript apontar variantes ausentes.

```tsx
type Kind = "income" | "expense" | "reserve"

const presentation = {
  income: { label: "Receitas", tone: "text-income" },
  expense: { label: "Despesas", tone: "text-expense" },
  reserve: { label: "Reservado para metas", tone: "text-reserve" },
} satisfies Record<Kind, { label: string; tone: string }>

type SummaryItem = { kind: Kind; formattedAmount: string }

export function MonthlySummary({ items }: { items: SummaryItem[] }) {
  return (
    <dl className="grid gap-4 sm:grid-cols-3">
      {items.map(({ kind, formattedAmount }) => {
        const { label, tone } = presentation[kind]
        return (
          <div key={kind} className="min-w-0 rounded-lg border bg-card p-4">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className={`mt-2 text-xl font-semibold tabular-nums ${tone}`}>
              {formattedAmount}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}
```

O exemplo pressupõe um item por tipo. O texto identifica o conceito mesmo sem cor. O mapa contém classes completas e a interpolação apenas seleciona uma delas. Se o mesmo bloco ganhar ações, ajuda contextual ou uso em outras telas, reavaliar a extração. Para várias dimensões visuais independentes, seguir o padrão de variantes do Button quando ele for incorporado, aproveitando CVA caso já esteja instalado.

## 5. Experiência e acessibilidade

- Começar pelo celular. Conferir a menor largura prevista, zoom de 200%, valores como R$ 1.234.567,89, números negativos e nomes longos. Preservar o valor monetário completo.
- Manter visíveis a responsabilidade Individual ou Casal e o pagador quando aplicável. Usar Mais opções para tags, recorrências e parcelas.
- Mostrar rótulos, mensagens de erro associadas aos campos, foco perceptível e operação por teclado. Conferir abertura, fechamento e retorno de foco de diálogos.
- Buscar WCAG 2.2 AA. Para texto comum, verificar contraste de pelo menos 4,5 para 1. Para texto grande, 3 para 1. Usar texto e sinais além da cor. Oferecer resumo textual ou tabela para os dados dos gráficos.
- Prever carregamento, ausência de lançamentos, erro e resultado zero. Não exibir R$ 0,00 enquanto o valor ainda for desconhecido.
- No histórico encerrado, apresentar indicação de somente leitura e remover ações indisponíveis. O servidor deve aplicar a mesma restrição.

## 6. Revisão e automação

**Ao configurar o repositório** — Usar o plugin oficial `prettier-plugin-tailwindcss` para ordenar as classes e Tailwind CSS IntelliSense no editor. Configurar o formatador para reconhecer chamadas a `cn` quando usado. Rodar formatação em modo de verificação, lint, checagem de tipos e testes no CI. Evitar adicionar outra biblioteca visual para resolver um único componente.

**Checklist de pull request**

- [ ] Procurei uma primitiva, token ou variante existente antes de criar outra.
- [ ] As classes são detectáveis no build. Exceções de valores arbitrários têm justificativa.
- [ ] O componente mantém uma única responsabilidade e não repete cálculos financeiros.
- [ ] Validei estados, teclado, foco, contraste, telas estreitas e valores longos.
- [ ] A interface deixa claro quem vê o registro. Dados privados não chegam ao cliente de outro usuário.
- [ ] Cobri o comportamento relevante com testes acessíveis por papel e nome. Para mudanças visuais, anexei uma captura com dados fictícios.

## 7. Referências oficiais

- [Tailwind CSS — variáveis de tema](https://tailwindcss.com/docs/theme)
- [Tailwind CSS — utilitários e duplicação](https://tailwindcss.com/docs/styling-with-utility-classes)
- [Tailwind CSS — detecção de classes](https://tailwindcss.com/docs/detecting-classes-in-source-files)
- [Tailwind CSS — editor e ordenação de classes](https://tailwindcss.com/docs/editor-setup)
- [shadcn/ui — temas e tokens semânticos](https://ui.shadcn.com/docs/theming)
- [W3C — referência WCAG 2.2](https://www.w3.org/WAI/WCAG22/quickref/)

Os caminhos de arquivos, os papéis financeiros e a escala inicial de uso são decisões propostas para este produto. O guia não pressupõe que o repositório ou as ferramentas já estejam configurados.

## 8. Direção de experiência do usuário

Existe uma direção geral de UX aprovada para orientar a implementação dos componentes e a organização das interfaces. Consulte [UX.md](UX.md) para os princípios, os quatro cenários de acesso e os critérios de validação. Essa referência não fixa cores, tipografia ou identidade visual como definitivas, nem substitui os requisitos de negócio.

Preserve as decisões deste guia sobre Tailwind CSS v4, shadcn/ui, tokens semânticos, componentização proporcional, responsividade, acessibilidade e reutilização de código. Use o protótipo como referência visual e comportamental quando disponível, sem copiar sua estrutura HTML/JavaScript para a aplicação. Em divergências, mantenha os requisitos aprovados e registre o ponto para revisão.
