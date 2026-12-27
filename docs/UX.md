# Experiência do usuário

[Visão geral](../README.md) · [Interface](UI_STANDARDS.md) · [Arquitetura](ARCHITECTURE.md) · [Dados](DATABASE.md)

## Objetivos

O Somii organiza o planejamento financeiro individual e compartilhado, com privacidade individual desde a concepção. A experiência deve ajudar cada pessoa a entender o mês, registrar movimentos sem configuração prévia e identificar quem pode ver cada informação. A participação em um espaço compartilhado não torna privadas as informações pessoais visíveis ao parceiro.

A direção geral de UX foi aprovada em 27/12/2026 a partir de um protótipo navegável. O protótipo orienta a exploração visual e comportamental, mas não valida isoladamente requisitos, critérios, regras financeiras ou escolhas de marca. Ele não representa uma aplicação implementada. Os requisitos de produto, arquitetura, modelo de dados e padrões de interface mantêm suas responsabilidades próprias.

## Decisões de usabilidade

- Apresentar o escopo Individual ou Casal de forma compreensível no contexto da tela e do lançamento.
- Tornar visíveis responsabilidade e pagador como conceitos diferentes.
- Antes de salvar uma receita distribuída, explicar o valor declarado ao casal e quais campos permanecem privados.
- Mostrar valores monetários completos, datas e rótulos textuais; não depender apenas de cor ou ícone.
- Oferecer ações principais claras e deixar opções menos frequentes acessíveis sem sobrecarregar o formulário inicial.
- Diferenciar valores realizados, previstos e sugestões financeiras. Uma sugestão de acerto não deve parecer uma dívida quitada.
- Prever estados de carregamento, erro, ausência de dados, resultado zero conhecido e informação ainda indisponível.

Esses princípios orientam a experiência. Cálculos, permissões e persistência devem ser definidos pelas fontes de referência correspondentes.

## Arquitetura da informação

A navegação de referência agrupa o produto em:

1. **Visão geral:** resumo do período, movimentações recentes, distribuição de despesas por categoria, metas e, quando disponível, uma sugestão de acerto.
2. **Lançamentos:** receitas, despesas e movimentos de metas, com filtros por período e tipo.
3. **Orçamentos:** limites por categoria e acompanhamento de gastos.
4. **Metas:** objetivos, progresso e movimentos associados.
5. **Vínculo:** contexto do espaço compartilhado, convite e informações de encerramento.

O conteúdo pode ser consultado no espaço individual ou compartilhado. A implementação deve garantir que cada perspectiva receba somente os dados que a pessoa está autorizada a acessar. Consultas, agregações, buscas, filtros, exportações e respostas serializadas fazem parte dessa fronteira.

## Hierarquia visual

A referência coloca o disponível do mês em posição de destaque, seguido de resultado antes das metas, receitas, despesas e aportes. Em áreas secundárias aparecem lançamentos, categorias, metas e sugestão de acerto. Cada movimento deve tornar reconhecíveis descrição, categoria quando aplicável, responsabilidade, pagador/recebedor, data e valor.

A hierarquia precisa ser validada junto das definições financeiras do produto. Não inferir significado de valores ou somas a partir da aparência do protótipo. Usar tokens semânticos e componentes descritos em [UI_STANDARDS.md](UI_STANDARDS.md); cores, tipografia e identidade visual permanecem abertas a validação específica.

## Navegação responsiva

A referência visual apresenta navegação lateral e conteúdo em colunas em telas largas, com controles reorganizados e conteúdo empilhado em telas estreitas. Mês, escopo e ações devem continuar localizáveis sem exigir rolagem horizontal. Formulários e diálogos devem conservar contexto, rótulos, foco visível, mensagens associadas e retorno de foco.

A responsividade deve ser validada em larguras estreitas, zoom de 200%, nomes longos e valores como R$ 1.234.567,89. O layout do protótipo não comprova essa validação.

## Painel individual e compartilhado

O painel individual serve à consulta das próprias finanças. O painel compartilhado reúne informações autorizadas para o casal. Uma receita pode produzir perspectivas diferentes: o titular consulta a receita e sua configuração; o parceiro consulta somente a parcela declarada e os campos compartilhados. O valor privado não pode ser deduzido por totais, filtros, contagens ou mensagens.

Despesas e metas compartilhadas precisam indicar responsabilidade e participante relevante. Um aporte em meta não deve ser confundido com gasto por categoria. Uma sugestão de acerto deve ficar conceitualmente separada das movimentações realizadas e respeitar a regra vigente do período.

## Privacidade desde a concepção

A interface não é uma barreira de segurança. O servidor deve autorizar cada operação e retornar apenas campos permitidos para a perspectiva solicitada. Ocultar um campo com CSS ou trocar o papel no cliente não protege dados.

Os quatro cenários abaixo são referências de experiência. O protótipo os simula em estado local e não comprova autenticação ou autorização reais.

| Cenário de acesso | Experiência esperada |
| --- | --- |
| Titular | Consulta seus registros privados e compartilhados e controla a distribuição da própria receita conforme os requisitos. |
| Parceiro | Consulta dados compartilhados permitidos, sem acesso ao total privado, à parcela não declarada ou à descrição privada da receita. Não altera a receita de outra pessoa. |
| Terceiro sem vínculo | Usa seu próprio espaço. Um convite pendente não concede acesso ao espaço de outra pessoa; tentativas não autorizadas devem ser recusadas sem revelar dados. |
| Histórico após encerramento | Participantes originais podem consultar o histórico compartilhado permitido em modo somente leitura. Dados individuais seguem privados e novas relações não herdam o histórico. |

## Acessibilidade

A implementação deve seguir os padrões públicos de interface e buscar WCAG 2.2 AA. Validar navegação por teclado, ordem e retorno do foco, nomes acessíveis, rótulos e erros associados, contraste, zoom e reflow. Comunicar significado com texto além de cor. Gráficos devem ter alternativa textual ou tabular. Controles de ocultar valores precisam anunciar sua ação e estado.

As verificações devem abranger estados carregando, erro, vazio, zero e valor desconhecido, bem como conteúdo financeiro longo. O protótipo ainda não constitui evidência de conformidade.

## Exemplos fictícios

- **Visão individual:** uma pessoa recebe R$ 6.000 e consulta o total no espaço privado.
- **Planejamento compartilhado:** a mesma pessoa declara R$ 3.500 ao casal. A outra pessoa consulta o valor compartilhado autorizado, sem receber o total privado.
- **Despesa compartilhada:** uma despesa do casal pode ser paga por uma só pessoa; a interface identifica separadamente responsabilidade e pagador.

Os exemplos descrevem comportamento esperado, não funcionalidade disponível. Os valores são fictícios.

## Critérios técnicos de validação

Para cada fluxo visual, vincular os requisitos pertinentes e demonstrar:

- A perspectiva correta para titular, parceiro, terceiro e histórico encerrado, incluindo ações permitidas e recusadas.
- Respostas do servidor e dados serializados sem campos privados ou inferências por totais, filtros, contagens e erros.
- Datas previstas e efetivas, valores realizados e projetados e estados de carregamento, vazio, erro e zero conforme o fluxo.
- Operação por teclado, foco, mensagens acessíveis, contraste WCAG 2.2 AA, zoom de 200%, reflow e leitura de valores extensos.
- Coerência entre rótulos, responsabilidade, pagador, visibilidade, metas, orçamento e sugestão de acerto.
- Cobertura automatizada adequada à camada: regras do domínio, interação acessível, autorização e persistência e jornadas responsivas, quando implementadas.

As fontes de produto e os padrões técnicos mantêm seus escopos próprios. Funcionalidades planejadas não devem ser descritas como implementadas.
