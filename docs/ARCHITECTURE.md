# Arquitetura do Somii

[Visão geral](../README.md) · [Dados](DATABASE.md) · [Interface](UI_STANDARDS.md)

## Uma unidade de implantação, módulos por funcionalidade

O MVP usará um monólito modular em Next.js com TypeScript estrito. Receitas, despesas, metas e acertos têm regras distintas, mas precisam consultar o mesmo período financeiro e respeitar as mesmas permissões. Uma implantação e um banco transacional permitem manter essas operações próximas. A divisão em módulos protege o domínio da dependência direta do framework.

| Fronteira | Responsabilidade | Exemplo |
| --- | --- | --- |
| Apresentação | Compor telas com Server Components e usar Client Components para interação | Prévia de uma distribuição de renda |
| Entrada no servidor | Validar sessão e formato em tempo de execução. Usar Server Actions curtas para escritas | Interpretar o formulário e encaminhar a intenção de quem está autenticado |
| Aplicação | Autorizar a operação, coordenar o domínio e a persistência | Verificar autoria e vínculo ativo antes de salvar |
| Domínio | Calcular com funções puras, em centavos e datas financeiras | Determinar o valor compartilhado de uma receita |
| Adaptadores | Usar supabase-js no servidor, tipos gerados e identidade do usuário | Chamar uma função PostgreSQL via RPC quando a escrita exigir atomicidade |

Uma leitura do dashboard parte de um Server Component e chega diretamente à consulta autorizada. Evitar uma requisição HTTP da aplicação para ela mesma. Reservar Route Handlers para contratos HTTP concretos. Extrair uma interface quando houver uma fronteira real ou uma variação que justifique seu custo.

## Do formulário à visão do casal

```mermaid
flowchart TD
  A["Titular envia receita"] --> B["Validar sessão e entrada"]
  B --> C{"Pode alterar esta receita?"}
  C -->|Não| D["Recusar sem expor dados"]
  C -->|Sim| E["Calcular distribuição"]
  E --> F["Gravar em uma transação"]
  F --> G["Receita individual"]
  F --> H["Declaração opcional"]
  G --> I["Consulta do titular"]
  H --> J["Projeção mínima do casal"]
```

O mesmo lançamento pode gerar dois registros. A projeção do casal revela o valor declarado, a pessoa responsável, a data pertinente e a descrição pública opcional. O servidor não usa a descrição privada para preencher um texto público ausente. Versões de uma série e parâmetros de distribuição ficam restritos ao titular.

A duplicação de alguns campos permite preservar o histórico compartilhado quando a origem privada muda após o encerramento. O custo é coordenar as escritas. Uma falha entre elas deve desfazer toda a operação. Uma tentativa repetida deve produzir o mesmo resultado.

## Segurança por fronteira

- **Navegador.** Enviar apenas dados autorizados, inclusive na serialização de Server Components. Evitar cache público de conteúdo privado.
- **Servidor.** Resolver o perfil pela sessão e autorizar cada operação no recurso solicitado. Validar entradas, tratar erros esperados e manter segredos fora do cliente.
- **Banco.** Combinar políticas de acesso por linha, permissões de colunas e funções transacionais restritas. Testar também consultas diretas à API de dados.
- **Operação.** Registrar falhas e mudanças de acesso sem valores monetários, descrições, tokens, cookies ou identificadores pessoais desnecessários. Revisar dependências e permissões dos workflows.

A revisão de segurança usa o OWASP Top 10 como referência de riscos. Cada mudança deve trazer evidência do controle pertinente. A documentação por si só não comprova segurança em produção.

## Estratégia de verificação

| Camada | Ferramenta prevista | Exemplo de teste |
| --- | --- | --- |
| Domínio | Vitest | Uma divisão de R$ 100,01 fecha exatamente em R$ 50,01 e R$ 50,00 |
| Interação | React Testing Library | O formulário anuncia um erro de valor e mantém visível a responsabilidade |
| Integração | Supabase local, sessões independentes e pgTAP | Apenas uma das retiradas concorrentes que excederiam o saldo é aceita |
| Jornada | Playwright | O parceiro não recebe a descrição privada na resposta, mesmo quando o campo público está vazio |

O primeiro cenário de ponta a ponta deve envolver duas pessoas vinculadas e uma terceira pessoa sem vínculo. Repetir o teste após o arquivamento e verificar que a consulta histórica permanece limitada aos participantes originais.
