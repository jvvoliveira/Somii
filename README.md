# Somii

**Planejamento financeiro para casais, com privacidade individual.**

O Somii parte de uma pergunta prática. Como combinar o orçamento da casa sem precisar abrir toda a vida financeira de cada pessoa? Cada participante escolhe quanto da sua renda entra no planejamento do casal. Uma despesa pode ser dos dois mesmo quando só uma pessoa pagou.

> **Estado do projeto** · A base da aplicação está em desenvolvimento. O modelo de UI/UX foi aprovado em 29/12/2026. Os fluxos financeiros descritos aqui são referências para implementação e validação.

## Um lançamento, duas visões

Imagine uma pessoa que recebe R$ 6.000 e declara R$ 3.500 para o planejamento do casal. Depois, ela corrige a receita para R$ 6.400 e mantém o valor compartilhado fixo.

| O que cada pessoa pode consultar | Antes | Depois |
| --- | ---: | ---: |
| Total recebido, visível apenas ao titular | R$ 6.000 | R$ 6.400 |
| Valor declarado, visível ao casal | R$ 3.500 | R$ 3.500 |

O painel individual conta a receita uma vez. A declaração serve para planejar, sem movimentar dinheiro. Para o outro participante, a resposta do servidor deve permanecer igual após a correção. É possível verificar essa garantia inspecionando a resposta de rede e consultando a camada de dados com a identidade do parceiro.

## Decisões de engenharia

| Problema | Decisão | Como verificar |
| --- | --- | --- |
| A interface poderia esconder dados já enviados ao navegador | Selecionar somente os campos autorizados no servidor e restringir o acesso no banco | Comparar respostas do titular, do parceiro e de alguém de fora |
| Duas pessoas podem retirar a mesma reserva simultaneamente | Verificar o saldo dentro da transação de retirada | Disputar um saldo de R$ 500 com duas retiradas de R$ 400 |
| Uma conta pode vencer em janeiro e ser paga em fevereiro | Separar data prevista e data efetiva | Conferir a previsão em janeiro e uma única realização em fevereiro |
| O encerramento de um vínculo pode apagar ou expor o passado | Arquivar o espaço original e preservar a consulta pelos dois participantes | Tentar escrever no arquivo e abri-lo a partir de um novo vínculo |

## Guia do repositório

- [Arquitetura](docs/ARCHITECTURE.md) — limites do monólito modular, fluxo de uma receita e estratégia de testes.
- [Modelo de dados](docs/DATABASE.md) — relações, integridade financeira e controle de acesso.
- [Experiência do usuário](docs/UX.md) — navegação mobile first, leitura do mês, distribuição do orçamento e privacidade.
- [Interface](docs/UI_STANDARDS.md) — identidade, tema claro, padrões responsivos, gráficos e acessibilidade.
- [Desenvolvimento e revisão](CONTRIBUTING.md) — trabalho em pequenas entregas, TDD e critérios de revisão.
- [Ambiente local e CI](docs/DEVELOPMENT.md) — versões, instalação, comandos e limites da validação automatizada.
- [Segurança](SECURITY.md) — tratamento de relatos e informações sensíveis.
- [Instruções para agentes](AGENTS.md) — autonomia, contexto e limites de publicação.

**Tecnologias escolhidas** · Next.js com App Router, React, TypeScript, PostgreSQL, Supabase Auth, Tailwind CSS e shadcn/ui. A estratégia de testes combina Vitest, React Testing Library, Supabase local e Playwright.

Os valores deste repositório são fictícios. Os exemplos descrevem comportamentos esperados para orientar a implementação e a revisão.

A experiência começa no celular. O Início destaca o disponível e a projeção do mês em verde-petróleo. No desktop, o resumo e o extrato recente dividem uma superfície clara. Em Orçamentos, a pizza mostra a distribuição planejada entre categorias e as barras permitem acompanhar o consumo de cada limite.
