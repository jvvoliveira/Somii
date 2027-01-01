# Ambiente local e integração contínua

Este documento descreve a base local e a integração contínua configuradas a partir das decisões aprovadas em 31/12/2026. Os resultados locais e as verificações pendentes aparecem ao final.

## Primeira tela

A primeira entrega mantém a página institucional existente como superfície demonstrável da aplicação. Ela deve aplicar a marca, os tokens semânticos, o tema claro e o comportamento responsivo definidos em [Padrões de interface](UI_STANDARDS.md).

O aceite visual começa pelo celular e inclui a mesma página em tela ampla. Os fluxos financeiros serão implementados nas entregas correspondentes.

Em 31/12/2026, foi aprovado alinhar a tipografia à pilha `"Segoe UI", system-ui, sans-serif` e usar a marca vetorial. A aplicação usa a fonte disponível no sistema, sem baixar ou distribuir arquivos da Segoe UI. O componente `src/components/somii-logo.tsx` preserva os traços da marca independentemente da fonte instalada.

## Ambiente

Usar Node.js **26.13.1** e npm **11.20.0**, conforme a decisão de manter o ambiente já instalado. A versão do Node está em `.node-version`; ambas estão declaradas em `package.json`, que também identifica o gerenciador em `packageManager`. O CI instala a distribuição correspondente à versão do Node.

Usar npm e `package-lock.json` para reproduzir a instalação. Conferir `node --version` e `npm --version` antes de executar os comandos.

Referência: [distribuição oficial do Node.js](https://nodejs.org/en/download).

## Sessão e espaços · decisão de 31/12/2026

A base de identidade usa Supabase Auth, perfil interno, espaço individual e espaço do casal. A migração cria a categoria **Outros** em cada espaço; o catálogo adicional de categorias será tratado com a funcionalidade de classificação. A criação do perfil e do espaço individual é uma operação interna idempotente. O acesso direto da API de dados aceita apenas leituras autorizadas por RLS e não permite criar ou modificar espaços, participantes e categorias.

Esta etapa usa três contas fictícias locais: duas compartilham um espaço de casal e a terceira possui apenas o seu espaço individual. A operação interna de criação ainda não tem um chamador no fluxo público; ele será definido junto com o cadastro. Cadastro público, login na interface, convites de casal e telas financeiras ainda não fazem parte desta entrega. A consulta de espaços no servidor valida a sessão antes de selecionar somente identificador, tipo e data de arquivamento. Uma sessão inválida gera um evento de acesso negado sem valores, nomes ou identificadores pessoais.

Para validar o banco local, é necessário Docker em execução. O Supabase CLI está no projeto como dependência de desenvolvimento. Os comandos abaixo atuam apenas na stack local; não use `--remote` ou `--linked` nesses testes.

```sh
npx --no-install supabase start -x realtime,storage-api,imgproxy,mailpit,postgres-meta,studio,edge-runtime,logflare,vector
npx --no-install supabase db reset
npm run test:db
npm run test:integration
```

O reset recria o banco local, aplica as migrations e carrega `supabase/seed.sql` com dados fictícios. O teste pgTAP cobre criação repetida, categoria padrão, cardinalidade e RLS. O teste de integração autentica as três contas locais pelo Auth e verifica a API de dados com as identidades separadas. Para usar a consulta do servidor no app, copie `.env.example` para `.env.local` e preencha a chave publicável indicada por `npx --no-install supabase status -o env`; não versione a chave. O fluxo de login da interface será acrescentado em entrega própria.

A migration é aditiva sobre a base anterior, que não tinha tabelas financeiras. Para reverter código antes de qualquer dado persistido, reverta a migration junto com seus consumidores. Depois que houver dados, uma reversão precisa de migration progressiva que preserve perfis, participações e histórico, com ensaio de restauração.

**Validação local em 31/12/2026.** O banco foi recriado a partir da migration e da fixture. Passaram 25 verificações pgTAP, incluindo arquivo histórico e recusa de cardinalidade inválida, e o teste com três sessões reais pela API de dados. Cadastro público foi recusado. Formatação, lint, tipos, build, 10 testes de unidade/componente, cobertura, seis jornadas Chromium e auditoria de dependências passaram. A execução do novo job de integração no GitHub Actions permanece pendente até existir PR.

## Validação

Usar Vitest e React Testing Library para os testes de componentes, conforme a estratégia em [Arquitetura](ARCHITECTURE.md). Em 31/12/2026, foi aprovado iniciar as jornadas Playwright com Chromium, em tamanhos de celular e desktop.

Os critérios gerais de revisão estão em [Contribuição](../CONTRIBUTING.md). Componentes Server assíncronos devem ser exercitados no navegador; o teste de componente atual cobre a página síncrona. A cobertura inclui o código de apresentação exercitado, sem o layout raiz, cuja integração com fontes e documento é exercitada pelas jornadas.

O relatório de cobertura ainda é pequeno porque não há regras financeiras implementadas. Seu percentual não comprova cobertura do produto planejado.

## Critérios aprovados

Os critérios desta seção foram aprovados em 31/12/2026 e orientam a configuração local:

- Reproduzir a instalação com `npm ci`, usando as versões aprovadas de Node e npm.
- Disponibilizar comandos de formatação com Prettier e o plugin oficial do Tailwind, lint, checagem de tipos e build de produção.
- Executar testes de componentes com Vitest e React Testing Library e publicar o relatório de cobertura, inicialmente sem percentual mínimo bloqueante.
- Usar Playwright sobre o build de produção para abrir a página institucional no Chromium em celular e desktop. Conferir a apresentação em tema claro mesmo quando o sistema preferir tema escuro, a semântica acessível e a ausência de rolagem horizontal indevida.
- Revisar contraste, leitura com zoom de 200% e apresentação em larguras estreita, intermediária e ampla.
- Automatizar a análise de dependências, bloqueando vulnerabilidades de severidade alta ou crítica e reportando os demais achados. Revisar os workflows com permissões mínimas, ações fixadas por commit e execução sem segredos de produção.
- Configurar uma verificação agregada que só passe quando todas as etapas obrigatórias terminarem com sucesso. Demonstrar que falha, cancelamento ou etapa obrigatória não executada impedem o sucesso do agregado.
- Documentar os comandos e as evidências efetivamente obtidas, distinguindo validação local de execução no GitHub Actions.

A página institucional orienta quais componentes serão necessários. Adicionar primitivas shadcn/ui somente quando houver uso real na tela.

A entrega inicial tratou da base da aplicação. Sessão, persistência e testes de integração com banco foram acrescentados na etapa descrita acima. A configuração local do CI não altera proteções remotas nem autoriza publicação ou implantação.

## Executar localmente

Com as versões de Node e npm acima disponíveis no terminal:

```sh
npm ci
npm run dev
```

Abrir `http://localhost:3000`. Para as jornadas, instalar primeiro o Chromium e criar o build de produção:

```sh
npm run test:e2e:install
npm run build
npm run test:e2e
```

O Playwright inicia e encerra seu próprio servidor em `127.0.0.1:3100`. Deixar essa porta livre. O comando de testes não faz build automaticamente, permitindo que o CI valide explicitamente essa etapa.

| Comando | Finalidade |
| --- | --- |
| `npm run format` | Formatar código e configurações |
| `npm run format:check` | Conferir formatação sem editar |
| `npm run lint` | Analisar código sem aceitar avisos |
| `npm run typecheck` | Gerar os tipos de rotas e executar TypeScript estrito |
| `npm test` | Executar testes de componente e do agregado do CI |
| `npm run test:watch` | Repetir testes durante o desenvolvimento |
| `npm run test:db` | Verificar integridade e RLS no Supabase local com pgTAP |
| `npm run test:integration` | Verificar Auth e acesso direto à API de dados com contas fictícias |
| `npm run test:coverage` | Gerar relatórios em `coverage/` |
| `npm run build` | Compilar a aplicação para produção |
| `npm run test:e2e` | Executar as jornadas contra o build existente |
| `npm run audit:dependencies` | Reportar vulnerabilidades e falhar para severidade alta ou crítica |

O Prettier ordena classes Tailwind e reconhece `cn`. Markdown permanece sujeito à revisão de conteúdo e links; não é reformatado automaticamente. As recomendações do VS Code estão em `.vscode/extensions.json`. Arquivos de texto usam LF.

## CI e evidências

O workflow `.github/workflows/ci.yml` executa nos PRs destinados a `master` e nos pushes para essa branch. Os jobs verificam qualidade, componentes e cobertura, Supabase local e isolamento, build e navegador, e dependências. Usam permissões de leitura, checkout sem credencial persistida e actions fixadas por commit.

O job **Verificações obrigatórias** recebe os resultados dos demais e executa `scripts/check-ci.mjs`. Ele recusa falha, cancelamento, job pulado ou resultado obrigatório ausente. Exigir esse status na proteção da branch depende da configuração do mantenedor; o workflow não altera essa proteção.

Os artefatos de cobertura, auditoria e navegador são retidos por sete dias no CI. Localmente, `playwright-report/index.html` contém o resultado das jornadas e as capturas da aplicação. Esses arquivos gerados são ignorados pelo Git.

As capturas da aplicação usadas na revisão estão versionadas para [celular](../.github/evidence/local-base/mobile.png) e [desktop](../.github/evidence/local-base/desktop.png).

## Validação local em 31/12/2026

- `npm ci` recriou as dependências a partir do lockfile no Node 26.13.1 e npm 11.20.0.
- Formatação, lint, tipos e build passaram. Os testes de componente e do agregado passaram: sete cenários no total.
- As seis jornadas Chromium passaram. Foram exercitados tema claro com preferência de sistema escura, idioma e semântica da página, texto ampliado a 200% e ausência de rolagem horizontal em larguras de 320, 360, 768 e 1440 pixels.
- As capturas de 360 × 800 e 1440 × 900 foram inspecionadas. Não há dados financeiros de demonstração ou controles de aplicação nessa página.
- Os contrastes calculados sobre branco foram 15,93:1 para o texto principal, 6,53:1 para o texto secundário e 9,00:1 para o verde-petróleo da marca.
- O actionlint 1.7.12 validou o workflow localmente. A auditoria npm da instalação limpa não apontou vulnerabilidades.
- A revisão separada de padrões e aderência ao escopo não identificou defeitos de implementação. O mantenedor confirmou a validação manual da apresentação em 31/12/2026.

## Limitações e próximos bloqueios

- Antes da integração, conferir no PR o resultado do GitHub Actions para o commit atual. A validação local não comprova o funcionamento remoto nem a exigência desse status na proteção da branch.
- A ampliação automatizada altera o tamanho do texto e não equivale a zoom nativo. A validação manual foi relatada pelo mantenedor; a automação não produziu evidências próprias de zoom nativo ou uso de leitor de tela.
- ESLint 9.39.5 atende aos peers dos plugins usados por `eslint-config-next`, mas é marcado pelo registro npm como fora de suporte. Esses plugins ainda não declaram compatibilidade com ESLint 10. A combinação precisa ser reavaliada quando houver versões compatíveis; a auditoria sem achados não elimina essa limitação.
- Firefox, WebKit e integração com banco não foram exercitados neste recorte.

Para reverter esta configuração, reverter as alterações de código, ferramentas e workflow pela revisão normal do projeto. Não há migration ou dados persistidos nesta entrega.
