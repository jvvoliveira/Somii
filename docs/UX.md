# Experiência do usuário

[Visão geral](../README.md) · [Padrões de interface](UI_STANDARDS.md) · [Glossário](../GLOSSARY.md) · [Arquitetura](ARCHITECTURE.md) · [Dados](DATABASE.md)

**Modelo aprovado em 29/12/2026.** Esta direção substitui a referência visual anterior. A aprovação cobre a organização das telas, a identidade e as interações descritas aqui. Cada funcionalidade continua sujeita aos requisitos de negócio, à autorização sobre os dados e à validação na aplicação.

## O que a pessoa deve conseguir fazer

Ao abrir o Somii, identificar de quem são os dados, quanto está disponível e o que ainda deve mudar até o fim do mês. Ao registrar um gasto, saber quem poderá vê-lo, quem pagou e onde encontrá-lo depois. O primeiro lançamento deve ser possível sem configuração prévia.

A linguagem é próxima e direta. Usar descrições concretas como “Pago por Ana” ou “R$ 50,00 acima do limite”. Evitar julgamentos sobre hábitos financeiros. Reservar o primeiro plano para valores, datas, gráficos e ações úteis.

## Navegação mobile first

Projetar a jornada completa no celular antes de distribuir o conteúdo em áreas maiores. Manter o seletor **Individual / Casal** identificável no topo quando houver vínculo ativo. O mês e as ações acompanham o conteúdo. A pessoa deve poder continuar a mesma tarefa ao mudar a largura, sem perder o período, a perspectiva ou o que digitou.

| Tela | Navegação e ação principal | Organização do Início |
| --- | --- | --- |
| Celular | Barra inferior com **Início**, **Extrato**, **+** (Novo lançamento), **Metas** e **Mais**. Em Mais, abrir **Orçamentos** e **Vínculo**. | Cabeçalho e resumo em verde-petróleo. Abaixo, lançamentos sobre branco e seções complementares em sequência. |
| Tablet | Manter os controles de toque e passar para a navegação ampla quando houver espaço para rótulos e valores completos. | Aproveitar a largura para a legenda e para agrupar seções sem espremer os dados. |
| Desktop | Barra superior com **Início**, **Extrato**, **Orçamentos**, **Metas** e **Vínculo**. Botão **Novo lançamento** junto aos lançamentos. | Duas colunas sobre branco, resumo e gráfico à esquerda, últimos lançamentos à direita. Limitar a largura do conteúdo e usar uma divisória discreta. |

Em telas largas, o verde destaca a marca, a opção ativa, o disponível, o gráfico e as ações. Evitar grandes blocos saturados em sessões longas. A navegação fixa deve deixar o último item, o foco e as ações de formulário acessíveis, inclusive com teclado virtual.

## Início e Extrato

1. **Resumo.** Exibir o mês, o controle de ocultar valores e o disponível em destaque. No mês atual, separar “Disponível hoje” de “Previsão para o fim do mês”. Em mês encerrado, apresentar o disponível do período e o resultado antes das metas. O disponível do mês não equivale ao saldo bancário.
2. **Evolução diária.** Usar linha contínua em degraus para o realizado, marcador laranja com o rótulo “Hoje” e trecho tracejado para a projeção. Em meses encerrados, encerrar a série no último dia sem marcador de hoje nem trecho futuro. Abrir pelo gráfico um resumo com receitas, despesas, resultado antes das metas, aportes líquidos, pendências pertinentes e valores por dia. Manter esses dados acessíveis também no celular.
3. **Últimos lançamentos.** Priorizar descrição, data, valor com sinal e participante. Indicar responsabilidade, categoria e pagador ou recebedor quando aplicáveis. Em telas estreitas, manter os detalhes acessíveis ao abrir a linha. “Ver extrato completo” leva à lista do mesmo mês e perspectiva.
4. **Extrato.** Permitir consulta por mês e filtros de receitas, despesas, movimentos de metas e previstos. Diferenciar data prevista de data efetiva. Uma pendência ainda não integra o realizado. Preservar os filtros de negócio pertinentes e evitar contagem duplicada.
5. **Acompanhamento.** Mostrar gastos realizados por categoria, progresso das metas e sugestão opcional de acerto em seções secundárias. Distinguir o resultado após um eventual repasse do valor realizado. A sugestão não registra dívida, quitação ou transferência.

## Orçamentos

A tela responde a duas perguntas diferentes. O mês e a perspectiva selecionados valem para ambas.

| Pergunta | Visualização | Como conferir |
| --- | --- | --- |
| Como o orçamento foi distribuído? | Total planejado e gráfico de pizza. Cada fatia representa o limite vigente da categoria dividido pela soma dos limites vigentes do mesmo espaço e mês. | Mostrar nome e percentual na legenda. Selecionar uma fatia ou um item da legenda revela o limite em reais. Incluir categorias com limite e sem despesas. |
| Quanto já foi gasto? | Barras de despesas pagas em relação ao limite de cada categoria. | Mostrar gasto, limite e valor livre ou excedente. Mesmo com a barra cheia, informar o excesso em reais. Aportes em metas e despesas pendentes ficam fora do consumo realizado. |

No celular, colocar a distribuição antes das barras. Empilhar gráfico e legenda quando necessário. No desktop, manter a distribuição à esquerda e o consumo à direita. Atualizar ambos ao mudar o mês, a perspectiva ou o limite, preservando a vigência. Com total conhecido igual a zero, explicar a ausência de orçamento distribuível e omitir a pizza. Com dados ainda indisponíveis, indicar o estado da consulta.

**Exemplo fictício.** Com limites de R$ 750,00 para moradia e R$ 250,00 para transporte, a pizza mostra 75% e 25%. Se transporte consumir R$ 300,00, a barra informa R$ 50,00 acima do limite. A fatia continua em 25%.

## Lançamentos, Metas e Vínculo

- **Despesa.** Dar prioridade a descrição, valor, responsabilidade, categoria, pagador quando aplicável e data. Quem registra pode ser diferente de quem paga. Deixar opções menos frequentes, como tags, parcelas e recorrência, acessíveis conforme o fluxo.
- **Receita.** Antes de salvar, informar ao titular quanto ficará visível ao casal e quais dados continuam privados. Uma declaração ao casal não cria outra entrada. Cada perspectiva contabiliza a receita conforme as próprias regras. Nunca somar as duas perspectivas.
- **Metas.** Exibir objetivo, progresso em reais e percentual, aportes e retiradas. Explicar como o movimento afeta o disponível sem alterar gastos por categoria.
- **Vínculo.** Mostrar quem participa, o que é compartilhado e as consequências de encerrar. Confirmar o encerramento antes de concluir. No histórico, sinalizar a consulta em modo somente leitura e retirar ações de escrita, inclusive o botão de novo lançamento.

## Privacidade desde a concepção

A interface não é uma barreira de segurança. O servidor deve autorizar cada operação e retornar apenas campos permitidos para a perspectiva solicitada. Ocultar um campo com CSS ou trocar o papel no cliente não protege dados.

Os quatro cenários abaixo são referências de experiência. O protótipo os simula em estado local e não comprova autenticação ou autorização reais.

| Cenário de acesso | Experiência esperada |
| --- | --- |
| Titular | Consulta seus registros privados e compartilhados e controla a distribuição da própria receita conforme os requisitos. |
| Parceiro | Consulta dados compartilhados permitidos, sem acesso ao total privado, à parcela não declarada ou à descrição privada da receita. Não altera a receita de outra pessoa. |
| Terceiro sem vínculo | Usa seu próprio espaço. Um convite pendente não concede acesso ao espaço de outra pessoa. Tentativas não autorizadas devem ser recusadas sem revelar dados. |
| Histórico após encerramento | Participantes originais podem consultar o histórico compartilhado permitido em modo somente leitura. Dados individuais seguem privados e novas relações não herdam o histórico. |

Ocultar valores é um recurso de discrição. Mascarar também totais, prévias, descrições acessíveis e gráficos que revelem montantes ou proporções. Anunciar a ação e o estado do controle. Garantir no servidor que a renda privada nunca seja deduzida por campos, filtros, contagens, séries, totais, mensagens ou exportações.

## Validação de uma jornada

- No celular, pedir que uma pessoa registre uma despesa, explique quem pode vê-la e a encontre no Extrato. Repetir em tela ampla com a mesma perspectiva.
- Conferir que uma receita com declaração fixa alterada apenas na parte privada deixa intacta a resposta para o parceiro, inclusive nos dados dos gráficos. Testar as permissões dos quatro cenários nas camadas aplicáveis.
- Verificar com teclado, toque e leitor de tela se é possível consultar um dia e uma categoria sem depender de cor ou de passar o ponteiro. Conferir valores extensos, zoom de 200%, foco, estados vazios, zero, carregamento e erro conforme os [padrões de interface](UI_STANDARDS.md).
- Reproduzir uma mudança de mês, um pagamento em data diferente da prevista e um limite excedido. Conferir que o histórico conserva os dados autorizados e bloqueia alterações.

Esses critérios orientam a implementação e a revisão. A aprovação visual não comprova segurança, acessibilidade ou disponibilidade dos fluxos em produção.
