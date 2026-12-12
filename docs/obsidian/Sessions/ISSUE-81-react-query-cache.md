---
type: session
date: 2026-12-10
workitems: [ISSUE-81]
tags: [session, cache, react-query]
status: closed
parent_workitem: [[ISSUE-81]]
parent_session: none
---

# Session — Cache de serviços com TanStack Query (#81)

## Contexto

As telas chamavam os use cases remotos direto no `useEffect`. Cada visita repetia a mesma requisição.

## Feito nesta sessão

- Query client no composition root (`src/main`), sem colocar React Query em `domain` ou `data`.
- `useInfiniteQuery` em `usePlaceList` e `useSearch`, com o prefetch de página curta ainda dentro da primeira página.
- `useQuery` na home e no detalhe do lugar.
- `useSavedPlaceMutation` invalida o cache depois de salvar ou remover.
- 400 "search changed" vira `SearchChangedError` e o `loadMore` recomeça da página 1.

## Proximo

- PR contra `develop` com `Closes #81`.
