---
type: workitem
date: 2026-12-10
workitems: [ISSUE-81]
tags: [cache, react-query, mobile]
status: in-progress
github: https://github.com/VoyOfficial/voy-app-react-native/issues/81
---

# ISSUE-81 — Cache de chamadas de serviço

## Objetivo

Cachear leituras remotas com TanStack Query sem mudar o que a tela mostra, e invalidar esse cache quando um lugar é salvo ou removido dos salvos.

## Plano

- [[Sessions/ISSUE-81-react-query-cache]]

## Critérios

- Listas paginadas usam `useInfiniteQuery` e o `nextPageToken`.
- `staleTime` de 5 minutos para listas e busca, 10 minutos para detalhe, `gcTime` de 30 minutos.
- Salvar ou remover um lugar invalida listas, busca, recomendações e detalhe.
- Token reutilizado em outra busca (400 "search changed") recomeça da página 1.
