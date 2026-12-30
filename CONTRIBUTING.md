# Desenvolvimento e revisão

[Somii](README.md) · [Segurança](SECURITY.md)

O repositório contém documentação de projeto. Antes de propor uma funcionalidade ou dependência, alinhe o escopo com o mantenedor. Uma boa proposta descreve uma ação, o resultado observável e um caso em que a operação deve ser recusada.

## Mudanças de documentação

1. Crie uma branch curta a partir da base atualizada. Mantenha a alteração ligada a um objetivo verificável.
2. Verifique links relativos, blocos de código, tabelas, exemplos de cálculo e a distinção entre decisões e comportamentos implementados.
3. Inspecione o conteúdo preparado com `git diff --cached` e verifique a formatação com `git diff --cached --check`. Confira também os arquivos novos, os commits da branch e quaisquer anexos.
4. Use Conventional Commits e o [modelo de pull request](.github/PULL_REQUEST_TEMPLATE.md). Declare o que não foi testado. Para documentação, indique quais verificações de aplicação ainda não se aplicam.

Não publique material interno, dados reais ou exemplos identificáveis. Em caso de dúvida, descreva o comportamento com dados fictícios.

## Quando houver código executável

- Comece por um teste que falhe pelo motivo esperado. Implemente e demonstre um comportamento por vez. Para correções, inclua regressão. Revise e refatore com os testes verdes.
- Use os comandos definidos no próprio projeto para formatação, lint, checagem de tipos, build, testes unitários e de componentes. Inclua as integrações e jornadas afetadas. Use dados sintéticos e banco local isolado.
- Em mudanças de persistência, valide banco novo, atualização sobre o estado anterior, isolamento por usuário e recuperação após falha. Explique como reverter a mudança sem perda de dados.
- Em mudanças visuais, siga a [revisão de interface](#revisão-de-interface). Para mudanças de permissão, demonstre um acesso permitido e uma recusa na camada de dados.

## Revisão de interface

1. Identifique a jornada em [UX](docs/UX.md) e use a [lista de revisão visual](docs/UI_STANDARDS.md). Comece pelo celular. Repita a tarefa em uma largura intermediária e no desktop, conferindo se as ações continuam acessíveis com teclado, toque e zoom de 200%.
2. Anexe evidências da aplicação com dados fictícios em celular e desktop. Informe larguras, estados exercitados e pendências. Inclua o foco após fechar diálogos, os efeitos da barra fixa e a leitura de valores longos quando pertinentes.
3. Para gráficos, confira os números e o período com a alternativa textual. Valide realizado e previsto, limites e consumo, seleção sem mouse e ocultação de valores conforme a área afetada.
4. Quando o fluxo envolver mais de uma perspectiva, verifique a resposta autorizada e os dados serializados, além da tela. Em alterações apenas documentais, confira links, exemplos e coerência entre os guias.

## Aprovação

A revisão deve considerar o diff final. A estratégia de CI prevê GitHub Actions com formatação, segurança, cobertura, lint, tipos, build e testes de unidade, componentes, integração e jornadas críticas. Enquanto a automação não estiver configurada, não declare verificações remotas como concluídas.

Mantenha o PR atualizado a cada alteração. Resolva as discussões e solicite nova revisão se o diff mudar. O mantenedor decide a aprovação e o merge.
