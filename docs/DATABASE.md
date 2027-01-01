# Modelo de dados do Somii

[Visão geral](../README.md) · [Arquitetura](ARCHITECTURE.md)

Este recorte do modelo lógico explica as relações necessárias para revisar privacidade e consistência financeira. O diagrama omite atributos auxiliares, versões de regras e tabelas operacionais. A implementação das restrições será verificável nas migrations e nos testes quando existirem.

## Identidade e responsabilidade

```mermaid
erDiagram
    PROFILES ||--o{ WORKSPACE_MEMBERS : participa
    WORKSPACES ||--|{ WORKSPACE_MEMBERS : inclui
    WORKSPACES ||--o{ INCOMES : registra
    INCOMES |o--o| INCOME_ALLOCATIONS : origina
    WORKSPACES ||--o{ INCOME_ALLOCATIONS : recebe
    WORKSPACES ||--o{ EXPENSES : organiza
    CATEGORIES ||--o{ EXPENSES : classifica
    EXPENSES ||--o{ EXPENSE_TAGS : possui
    TAGS ||--o{ EXPENSE_TAGS : identifica
    WORKSPACES ||--o{ GOALS : acompanha
    GOALS ||--o{ GOAL_MOVEMENTS : acumula
```

Cada cadastro concluído tem um espaço individual. Uma pessoa pode participar de no máximo um casal ativo e manter acesso a vários vínculos encerrados. A participação tem chave composta por espaço e perfil. Para evitar dois casais simultâneos, a operação de aceite também deve serializar a verificação dos participantes.

A identidade da aplicação usa um ID próprio. Separá-lo da conta de autenticação permite retirar o acesso e preservar referências históricas. Um novo cadastro com o mesmo e-mail não recupera participações anteriores.

## Regras que precisam sobreviver à persistência

| Área | Invariante |
| --- | --- |
| Receitas | A origem pertence ao titular. Cada ocorrência pode gerar até uma declaração no casal. Uma declaração arquivada pode sobreviver à remoção da origem |
| Despesas | Uma categoria do próprio espaço e zero ou mais tags distintas. O pagador pode ser diferente do autor e é obrigatório na realização |
| Consultas | Filtrar por tags sem multiplicar linhas. Duas compras legítimas do mesmo valor contam separadamente |
| Parcelamentos | Gerar as parcelas em uma transação. O agrupador fica fora das somas. A última parcela absorve a diferença de centavos |
| Recorrências | Identificar a ocorrência pela série e pelo mês original. Projetar sob demanda. Uma edição, confirmação ou cancelamento substitui a projeção correspondente |
| Orçamentos | Consultar o limite da categoria vigente no mês. Não transportar sobras ou excessos |
| Metas | Derivar o saldo de aportes e retiradas. Verificar alterações simultâneas e rejeitar correções que produzam saldo diário negativo |
| Acerto | Usar apenas receitas compartilhadas recebidas e despesas compartilhadas pagas no período. Manter a regra de divisão por vigência |

Na origem privada, a descrição pública opcional permanece separada da descrição privada. A projeção do casal recebe somente esse texto, que pode ficar vazio. Nunca preencher a descrição pública com o texto privado.

## Três casos de borda

**Pagamento em outro mês.** Uma conta vence em 31 de janeiro e é paga em 2 de fevereiro. A data prevista continua em janeiro. A pendência é encerrada e o pagamento entra uma vez em fevereiro. Usar datas de calendário para eventos financeiros e instantes UTC para auditoria.

**Centavo residual.** Na divisão igual de R$ 100,01, arredondar a cota do primeiro participante pela ordem de entrada, com meio centavo para cima. O segundo recebe a diferença. A ordem de quem consulta a tela não altera as cotas. Na divisão proporcional, renda ausente e renda zero confirmada são estados distintos.

**Encerramento.** O arquivo preserva os dados já compartilhados e bloqueia novas gravações financeiras. Uma nova relação começa sem histórico herdado. Excluir a conta é uma operação distinta, que também requer tratamento dos dados pessoais.

## Acesso esperado

| Recurso | Leitura | Alteração |
| --- | --- | --- |
| Dados individuais | Titular | Titular |
| Renda declarada ao casal | Participantes autorizados, somente campos compartilhados | Autor da receita durante o vínculo ativo |
| Despesas, metas e classificações do casal | Participantes autorizados | Ambos durante o vínculo ativo |
| Histórico encerrado | Participantes originais com acesso válido | Nenhuma edição financeira |

Aplicar o mesmo isolamento a filtros, buscas, totais e exportações. Cobrir tentativas de acesso por ID, chamadas diretas ao banco pela API de dados e operações simultâneas.
