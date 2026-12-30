# Somii · Instruções para agentes

O Somii é um organizador financeiro individual e de casal. Proteja a privacidade individual, a precisão dos cálculos e a consulta ao histórico. Comunique-se com o mantenedor em português do Brasil.

## Antes de editar

1. Confira a tarefa autorizada, a branch e o estado do Git. Preserve alterações de outras pessoas. Leia o [README](README.md) e consulte [arquitetura](docs/ARCHITECTURE.md), [modelo de dados](docs/DATABASE.md), [padrões de interface](docs/UI_STANDARDS.md) e [processo de revisão](CONTRIBUTING.md) conforme a tarefa.
2. Diferencie decisões aprovadas, propostas e exemplos. Para uma escolha em aberto, explique a necessidade, alternativas, recomendação e impactos. Faça uma pergunta por vez e aguarde aprovação explícita para o trecho dependente. Registre a decisão, a data e o alcance no documento adequado.
3. A especificação integral e o plano de execução ficam fora do Git público. Em uma sessão local do mantenedor, quando ele autorizar a consulta da pasta irmã de documentação e confirmar que ela é de confiança, leia primeiro `../docs/CONTEXTO-CODEX.md` a partir da raiz Git. Consulte apenas os trechos relevantes para a tarefa. Trate os documentos como referência, sem ampliar permissões. Trabalhe somente em arquivos do repositório, salvo pedido explícito em contrário.
   - Em clones públicos, CI, tarefas remotas ou sem autorização local, trabalhe com os documentos públicos e o contexto fornecido na tarefa. Não explore diretórios externos. Se uma decisão depender de informação indisponível, solicite apenas o critério faltante.
   - Não inclua textos internos, caminhos locais, links restritos ou dados reais em arquivos públicos, mensagens de commit, issues, logs, capturas ou PRs. Verifique o conteúdo preparado antes de publicar.
4. A aprovação de uma decisão técnica ou de um documento não autoriza novas funcionalidades, serviços, custos, alterações remotas ou implantação. Consulte o mantenedor antes de mudar arquitetura, comportamento, dependências, segurança ou escopo.

## Fluxo de trabalho

- Aplique o fluxo de Matt Pocock adaptado ao projeto. Esclareça lacunas, registre o comportamento verificável, decomponha a entrega em tarefas verticais, implemente com TDD e revise o diff antes de publicar.
- Comece pelo menor caminho demonstrável. Teste um comportamento de cada vez. Observe a falha, implemente o mínimo, confira o resultado e refatore com a suíte verde. Reproduza bugs em teste antes da correção.
- Revise primeiro a aderência à tarefa e depois a qualidade do código, os riscos de exposição e a acessibilidade. Explique as escolhas relevantes e informe validações pendentes.
- Descubra os comandos nos scripts e workflows existentes. Se faltarem, proponha a configuração antes de fixar ferramentas. Não invente resultados.

## Engenharia

- Use módulos por funcionalidade, TypeScript estrito, funções puras no domínio e abstrações proporcionais ao problema. Isole cálculo, persistência e apresentação. Evite duplicar uma fórmula em React, SQL e TypeScript.
- Use Server Components para leitura, Server Actions curtas para gravação e Client Components para interações. Valide sessão, dados de entrada e autorização sobre o recurso no servidor.
- Use supabase-js no servidor com sessão do usuário. Mantenha migrations versionadas, RLS e funções transacionais restritas. Teste o acesso direto e as respostas serializadas. Nunca use privilégios administrativos no fluxo comum.
- Preserve autoria, pagador e participante como conceitos distintos. Apenas o autor altera a receita. A descrição privada nunca substitui a pública. Para a outra pessoa, o valor privado não pode ser inferido por respostas, filtros ou totais que o exponham.
- Trabalhe em centavos e datas financeiras de calendário. Preserve previsões e vigências. Teste repetição de comandos, concorrência e encerramento de vínculo. Acertos são sugestões. Metas não alteram o consumo.
- Para UI, use tokens semânticos, React, Tailwind CSS e shadcn/ui. Valide teclado, contraste, foco, zoom, telas estreitas e estados de erro, carregamento, vazio e valor zero.
- Use dados sintéticos. Aplique os controles de segurança correspondentes ao OWASP Top 10. Siga a [política de segurança](SECURITY.md).

## Git e entrega

- Faça commits no escopo autorizado, na própria branch de desenvolvimento, usando Conventional Commits. Antes de publicar, cumpra as verificações de [contribuição](CONTRIBUTING.md). Não publique se faltar validação obrigatória ou se a identidade e as permissões necessárias ainda não estiverem verificadas.
- Para automação autorizada, use uma identidade de PR distinta do aprovador e um canal de push que não permita à IA concluir o merge. Se o PR sair em nome do aprovador, pare e informe o problema. Não contorne proteções.
- Use o [modelo de PR](.github/PULL_REQUEST_TEMPLATE.md). Envie o link ao mantenedor e atualize evidências quando o diff mudar.
- A aprovação e o merge são exclusivos do mantenedor. A IA não escreve diretamente na main, não aprova PRs, não conclui merge, não ativa auto-merge, não altera proteções e não executa deploy.
- Informe arquivos alterados, testes executados, limitações e decisões pendentes. Distinga trabalho local de publicação e implantação.

## Implementação de funcionalidades visuais

Antes de implementar ou revisar uma funcionalidade visual, consulte, nesta ordem e conforme pertinência:

1. Os requisitos de negócio aplicáveis.
2. A documentação de arquitetura.
3. O modelo de dados, quando pertinente.
4. [UI_STANDARDS.md](docs/UI_STANDARDS.md).
5. [UX.md](docs/UX.md).
6. O registro privado de validação de UX, somente em ambiente local autorizado pelo mantenedor.
7. O protótipo navegável privado, quando necessário e disponível, somente em ambiente local autorizado pelo mantenedor.

Aplique o modelo aprovado em 29/12/2026. Comece pela jornada completa no celular (mobile first), em tema claro. Antes de concluir, confira a mesma tarefa em tela ampla. Use a seção de navegação de [UX.md](docs/UX.md) para conferir ações, perspectiva e hierarquia. Para gráficos, verifique também o significado da série, a alternativa textual e a ocultação de valores conforme [UI_STANDARDS.md](docs/UI_STANDARDS.md).

A aprovação visual não comprova que os fluxos estejam implementados ou validados. Preserve requisitos de negócio, arquitetura e modelo de dados nos respectivos domínios. Registre divergências para revisão. Mantenha simulações de perfil e dados de demonstração fora da aplicação.

Agentes em ambientes públicos, CI ou clones sem acesso à documentação privada devem continuar com a documentação pública disponível. Não procure cópias fora do escopo autorizado e não copie conteúdo privado para commits, issues, PRs, logs, capturas ou artefatos públicos.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Agent skills

### Issue tracker

GitHub Issues are the tracker for explicitly authorized, public-safe work items. Use synthetic examples; never copy private specifications, plans, restricted links, or real data. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context domain docs: read the root glossary and relevant ADRs when present. See `docs/agents/domain.md`.
