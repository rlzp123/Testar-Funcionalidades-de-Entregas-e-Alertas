# Central de Alertas e Filtros — Industrial Control Tower

Sprint 3 — módulo demonstrativo de monitoramento de ocorrências operacionais industriais.

## Funcionalidades

- Painel de indicadores: alertas ativos, críticos, em andamento e resolvidos.
- Lista de alertas com busca por identificador, título, pedido/material, departamento e responsável.
- Filtros combináveis por criticidade, departamento, categoria, status e período.
- Abas para todos, não lidos, abertos, em andamento e resolvidos.
- Ordenação por data mais recente ou mais antiga.
- Painel de detalhes com origem, impacto operacional e recomendação de ação.
- Fluxo de tratamento: assumir alerta, marcar como resolvido e marcar como lido.
- Histórico mantido na lista após a resolução.
- Regras de entrega testáveis: em trânsito, risco de atraso, atrasada, entregue no prazo e entregue com atraso.
- Validação de data prometida e data efetiva de entrega, incluindo conclusão dentro ou fora do prazo.
- Geração de alerta logístico a partir do status de uma entrega.
- Layout responsivo para desktop, tablet e celular.

## Testes automatizados

Instale as dependências e execute:

```bash
npm install
npm test
```

A suíte cobre renderização dos indicadores, abertura e resolução de alertas, leitura em massa, busca, filtros combinados, validação das datas prometida e realizada, classificação do prazo e geração de alertas logísticos. Para executar em modo de observação: `npm run test:watch`.

## Regras simuladas de entrega

A lógica em `src/domain/deliveries.js` classifica entregas com base na data prometida e na data efetiva de entrega. Entregas não concluídas com prazo vencido são classificadas como atrasadas; entregas com até 24 horas restantes entram em risco; as demais permanecem em trânsito. A função recebe a data atual como parâmetro para permitir testes determinísticos.

## Limitações

A base da interface contém exemplos fictícios. Os dados ficam no estado da interface e são reiniciados ao recarregar a página. Não há integração com ERP/MES, banco de dados, transportadoras ou sistemas industriais reais. As regras de prazo são demonstrativas e devem ser validadas pela operação antes de uso produtivo.

## Tecnologias

- React 18
- Vite 6
- Vitest + Testing Library
- CSS responsivo
- Lucide React

## Executar localmente

```bash
npm install
npm run dev
```

Para gerar a versão de produção:

```bash
npm run build
npm run preview
```

## Estrutura

```
index.html
src/
  App.jsx
  App.test.jsx
  main.jsx
  domain/
    deliveries.js
    deliveries.test.js
  test/
    setup.js
package.json
vitest.config.js
```
