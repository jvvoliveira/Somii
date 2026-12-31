# Somii · Padrões de interface

[Visão geral](../README.md) · [Experiência do usuário](UX.md) · [Arquitetura](ARCHITECTURE.md)

**Direção aprovada em 29/12/2026.** Adotar mobile first e tema claro em todas as telas. O escopo atual não inclui modo escuro nem troca automática do tema pela preferência do sistema. O [guia de UX](UX.md) define navegação, conteúdo, comportamento financeiro e acesso por perspectiva. Este documento orienta a apresentação e a revisão dos componentes.

## 1. Identidade e composição

- **Marca.** Usar a assinatura vetorial “somii” em minúsculas, com traços arredondados e os dois pontos dos “i” em laranja. A marca é um desenho independente da fonte dos textos; não substituí-la por texto digitado. Usar branco sobre verde-petróleo e verde-petróleo sobre branco. Oferecer o nome acessível “Somii”. Repetir o laranja no marcador de hoje ajuda a reconhecer a marca.
- **Hierarquia.** Começar pelo valor disponível, seguido da previsão, evolução e lançamentos. Alinhar à esquerda a informação principal e à direita valores comparáveis nas listas. Usar a pilha `"Segoe UI", system-ui, sans-serif`, com pesos regular e seminegrito, algarismos tabulares e moeda completa em pt-BR. A Segoe UI é utilizada quando disponível no sistema; nos demais ambientes, aplica-se a fonte de sistema substituta. Evitar negrito generalizado. Os tamanhos exatos podem ser ajustados pela legibilidade.
- **Superfícies.** Usar espaços em branco, alinhamento e divisórias finas para agrupar conteúdo. No celular, concentrar a área verde no cabeçalho e no resumo do Início. No desktop, priorizar fundo branco e destaques pontuais em verde. Reservar cartões para agrupamentos com função clara. Evitar uma grade de caixas, sombras repetidas, gradientes decorativos e ícones coloridos em cada lançamento.
- **Conforto.** Preservar margens e ritmo entre linhas em consultas prolongadas. Limitar a largura útil no desktop. Testar a leitura em sequência de valores, rótulos e datas sem exigir que o olhar percorra a largura inteira do monitor.
- **Movimento.** Usar transições breves para explicar mudanças de contexto ou resultado. Respeitar `prefers-reduced-motion` e manter a informação disponível sem animação. Evitar contagens artificiais a partir de zero e ilustrações sem função na tarefa.

**Alinhamento aprovado em 31/12/2026.** A tipografia dos textos usa a pilha de fontes do sistema acima, e a assinatura da marca preserva seu desenho vetorial.

## 2. Tokens e cor

Centralizar os tokens semânticos em `src/app/globals.css`. As cores abaixo são referências para reproduzir a direção aprovada. Validar contraste nas superfícies e estados reais antes de fixar variantes. A aprovação da paleta não certifica todas as combinações.

| Função | Referência | Aplicação |
| --- | --- | --- |
| `primary` | Verde-petróleo `#005349` | Marca, ação principal, navegação ativa, disponível e linha sobre branco |
| `background`, `primary-foreground` | Branco `#FFFFFF` | Superfície principal e texto sobre verde |
| `foreground` | Grafite `#14242C` | Texto e valores correntes |
| `muted-foreground` | Cinza `#506069` | Datas, detalhes e eixos em fundo claro |
| `border` | Cinza claro `#DCE3E2` | Divisórias discretas entre seções e linhas |
| `brand-detail` | Laranja `#FF8514` | Pontos da marca e marcador de hoje com identificação textual |
| `chart-on-primary` | Menta `#A0F5DC` | Linha do gráfico sobre verde-petróleo |
| `destructive` | Vermelho escuro `#A62C22` | Erro, excesso sinalizado em texto ou ação destrutiva |

Despesas comuns usam texto neutro, sinal e rótulo. Usar o laranja com moderação. Em fundo branco, reforçar marcadores essenciais com contorno contrastante ou identificação textual. Para foco, usar um anel que contraste com a superfície adjacente. Não depender da divisória clara para identificar um controle.

No Tailwind CSS v4, expor os tokens do tema com `@theme inline`, preservando os imports e o contrato do shadcn/ui. Exemplo de extensão para o gráfico, com os valores da tabela definidos na raiz do tema.

```css
@theme inline {
  --color-brand-detail: var(--brand-detail);
  --color-chart-on-primary: var(--chart-on-primary);
}
```

Usar nomes de classe completos como `text-primary` ou `text-chart-on-primary`. Mapear variantes em TypeScript. Evitar classes construídas com dados do usuário. Para uma cor de categoria configurável, validar o formato e limitar seu uso ao marcador. Nunca aceitar CSS livre.

## 3. Comportamento responsivo e gráficos

| Elemento | Tela estreita | Tela ampla |
| --- | --- | --- |
| Navegação | Barra inferior, ação central de lançamento e acesso a Mais | Barra superior, perspectiva visível e botão de lançamento com texto |
| Início | Resumo integrado ao cabeçalho, gráfico em menta, sequência vertical | Duas colunas claras, gráfico verde à esquerda e lançamentos à direita |
| Listas | Priorizar descrição, valor completo e contexto. Manter os detalhes alcançáveis por toque | Aproveitar a largura para categoria, data e participante sem duplicar a lista |
| Orçamentos | Pizza com legenda ao lado ou abaixo, seguida das barras | Distribuição e consumo em colunas alinhadas |

Escolher as quebras pelo espaço que o conteúdo exige. Verificar o intervalo intermediário antes de mudar o número de colunas. Preservar a ordem de leitura e expor uma única navegação ativa à tecnologia assistiva. A barra inferior precisa respeitar a área segura e deixar margem para a rolagem.

- **Linha.** Preservar os degraus das movimentações. Usar traço contínuo e tracejado com rótulos para separar realizado e projeção. Garantir acesso por teclado ao resumo e à sequência diária em texto.
- **Pizza.** Manter o mesmo marcador de categoria na fatia, na legenda e na linha de consumo. Permitir seleção por toque, clique e teclado pela legenda. Expor nome, percentual, estado selecionado e limite em reais. Oferecer uma indicação visual de seleção além da cor e anunciar o resultado ao leitor de tela. Não depender da precisão de tocar numa fatia estreita.
- **Barras.** Mostrar numericamente o realizado e o limite. Preservar o excedente em texto mesmo quando a barra atingir o fim. Para metas, identificar valor acumulado, objetivo e progresso.
- **Dados.** Reutilizar a série autorizada na representação visual e na alternativa textual. Formatar percentuais apenas na apresentação. Usar os valores originais para a geometria, sem recalcular valores a partir de percentuais arredondados. Ao ocultar valores, cobrir também rótulos acessíveis, detalhes, gráficos e proporções.

## 4. Implementação e reutilização

Aplicar estas convenções ao implementar uma funcionalidade. Os caminhos são orientações de organização. Criar componentes à medida que os fluxos precisarem deles.

| Necessidade | Escolha inicial | Exemplo |
| --- | --- | --- |
| Organizar elementos de uma tela | Utilitários locais | `grid gap-4 sm:grid-cols-2` |
| Expressar um significado visual recorrente | Token semântico | `text-primary` |
| Exibir uma coleção homogênea | Uma estrutura JSX com `map` | Lista de categorias |
| Repetir estrutura, comportamento ou acessibilidade | Componente React | Campo de valor monetário com erro e descrição |
| Alterar apenas a aparência ou o tamanho de um componente | Variante tipada | `<Button variant="outline">` |
| Mostrar um valor calculado em tempo de execução | Propriedade CSS ou componente especializado | Progresso de uma meta |
| Resolver seletor complexo e isolado | CSS Module local, se simplificar a leitura | Integração com marcação de terceiros |

**Pergunta de revisão** — Se o produto mudar amanhã, esses trechos precisam mudar juntos? Se sim, extraia a regra comum. Coincidência entre duas classes de layout não basta. Evite wrappers que apenas renomeiam uma div, limites arbitrários de classes e uso sistemático de `@apply` para encurtar JSX.

- `src/app/globals.css` centraliza o tema, a integração Tailwind e os estilos globais mínimos.
- `src/components/ui/` reúne as primitivas do shadcn/ui e as adaptações compartilhadas. Conferir os aliases do projeto antes de adicionar componentes. Revisar o diff antes de substituir arquivos locais.
- `src/components/finance/` recebe componentes financeiros já usados por mais de uma funcionalidade.
- `src/features/<feature>/components/` recebe a primeira versão de um componente específico.
- `src/lib/utils.ts` contém o utilitário compartilhado `cn` para classes condicionais, seguindo a configuração do shadcn/ui.

As páginas compõem os elementos. O domínio calcula resultados, séries, parcelas e acertos em centavos. A camada de apresentação recebe só os dados autorizados e formata valores com um único formatador pt-BR/BRL. Ocultar uma informação com CSS não protege dados.

Para o resumo em uma superfície clara, agrupar os indicadores em uma lista de definições e deixar o contêiner cuidar da separação. O exemplo recebe valores já formatados e um identificador estável por indicador.

```tsx
type Indicator = { id: string; label: string; amount: string }

export function MonthlySummary({ items }: { items: Indicator[] }) {
  return (
    <dl className="grid gap-4 border-t pt-6 sm:grid-cols-3">
      {items.map(({ id, label, amount }) => (
        <div key={id} className="min-w-0">
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="mt-1 text-xl font-semibold tabular-nums wrap-anywhere">
            {amount}
          </dd>
        </div>
      ))}
    </dl>
  )
}
```

## 5. Experiência e acessibilidade

- Começar pelo celular. Conferir a menor largura prevista, zoom de 200%, valores como R$ 1.234.567,89, números negativos e nomes longos. Preservar o valor monetário completo.
- Manter visíveis a responsabilidade Individual ou Casal e o pagador quando aplicável. Usar Mais opções para tags, recorrências e parcelas.
- Mostrar rótulos, mensagens de erro associadas aos campos, foco perceptível e operação por teclado. Conferir abertura, fechamento e retorno de foco de diálogos.
- Buscar WCAG 2.2 AA. Para texto comum, verificar contraste de pelo menos 4,5 para 1. Para texto grande, 3 para 1. Conferir também contraste de controles, foco e informações gráficas essenciais. Usar texto e sinais além da cor. Oferecer resumo textual ou tabela para os dados dos gráficos.
- Prever carregamento, ausência de lançamentos, erro e resultado zero. Não exibir R$ 0,00 enquanto o valor ainda for desconhecido.
- No histórico encerrado, apresentar indicação de somente leitura e remover ações indisponíveis. O servidor deve aplicar a mesma restrição.

## 6. Revisão e automação

**Ao configurar o repositório** — Usar o plugin oficial `prettier-plugin-tailwindcss` para ordenar as classes e Tailwind CSS IntelliSense no editor. Configurar o formatador para reconhecer chamadas a `cn` quando usado. Rodar formatação em modo de verificação, lint, checagem de tipos e testes no CI. Evitar adicionar outra biblioteca visual para resolver um único componente.

**Checklist de pull request**

- [ ] Conferi a hierarquia, a navegação e a leitura prolongada em celular, largura intermediária e desktop.
- [ ] Nos gráficos afetados, verifiquei as interações disponíveis por teclado e toque, a equivalência textual e a ocultação de valores.
- [ ] Procurei uma primitiva, token ou variante existente antes de criar outra.
- [ ] As classes são detectáveis no build. Exceções de valores arbitrários têm justificativa.
- [ ] O componente mantém uma única responsabilidade e não repete cálculos financeiros.
- [ ] Validei estados, teclado, foco, contraste, telas estreitas e valores longos.
- [ ] A interface deixa claro quem vê o registro. Dados privados não chegam ao cliente de outro usuário.
- [ ] Cobri o comportamento relevante com testes acessíveis por papel e nome. Para mudanças visuais, anexei evidências da aplicação em celular e desktop com dados fictícios.

## 7. Referências oficiais

- [Tailwind CSS — variáveis de tema](https://tailwindcss.com/docs/theme)
- [Tailwind CSS — utilitários e duplicação](https://tailwindcss.com/docs/styling-with-utility-classes)
- [Tailwind CSS — detecção de classes](https://tailwindcss.com/docs/detecting-classes-in-source-files)
- [Tailwind CSS — editor e ordenação de classes](https://tailwindcss.com/docs/editor-setup)
- [shadcn/ui — temas e tokens semânticos](https://ui.shadcn.com/docs/theming)
- [W3C — referência WCAG 2.2](https://www.w3.org/WAI/WCAG22/quickref/)
