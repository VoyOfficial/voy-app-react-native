---
type: session
workitems: [ISSUE-84]
date: 2026-12-10
status: closed
parent_workitem: [[ISSUE-84]]
parent_session: none
tags: [task, presentation]
---

# ISSUE-84 - Remover o botao de Salvar

## Work Item

- Primary: [[ISSUE-84]]

## Contexto

MVP sem a acao de Salvar. O botao estava nos cards de lugar e de recomendacao. A tela de detalhes nao tinha botao nem acao no header.

## O que foi feito

- Removeu o botao, os estilos e as props `favorite`, `onSaveLocation` e `handleSaveLocation`.
- Removeu o stub `favorite` de `useHome` e `usePlaceList`.
- Manteve `isSaved`, `FavoritePlaceModel` e `RemoteListFavoritePlaces`.

## Decisoes tecnicas

- Mudanca só na presentation. A camada de dados fica para quando Salvar voltar, e para nao colidir com o cache React Query da issue #81.

## Arquivos modificados

- src/presentation/components/listCard
- src/presentation/components/cardList
- src/presentation/placeList
- src/presentation/home
- src/presentation/search/search.tsx
- src/presentation/recommendation/components
- testes de presentation correspondentes

## Validacao

- 414 testes unitarios passaram. `yarn test` ainda sai 1 pelo threshold global de branches (83.44% vs 90%), ja abaixo por barrels e helpers fora desta mudanca.
- `yarn lint:check` ficou sem erros depois de formatar arquivos que ja falhavam no develop e de ajustar tipos pre-existentes nesses testes (URLSearchParams, aliases e closures).
- `yarn typecheck` segue com erros pre-existentes; nenhum arquivo desta mudanca aparece.
- `yarn test:integration` falhou com 401 porque `API_ACCESS_TOKEN` nao esta neste ambiente.

## Proximos passos

- PR contra develop com Closes #84.
