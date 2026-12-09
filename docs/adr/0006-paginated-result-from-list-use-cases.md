# ADR 0006 — Use cases de lista retornam resultado paginado

- **Status:** Accepted
- **Date:** 2026-12-06
- **Issue:** [#108](https://github.com/VoyOfficial/voy-app-react-native/issues/108)

## Context

Infinite scroll em Search e PlaceList (Descobrir / Recomendações) precisa do `nextPageToken` da resposta remota (`NearbyPlacesResponse`). Hoje `SearchPlaces`, `ListPlaces` e `ListRecommendations` retornam só `Model[]`, então a presentation não consegue saber se há próxima página nem enviar o token no `loadMore`.

## Decision

Os três use cases passam a retornar um **resultado paginado**:

```ts
{ items: T[]; nextPageToken?: string }
```

em vez de um array nu. A presentation das telas dedicadas usa `nextPageToken` para append; a Home (preview) ignora o token e consome só `items`.

## Alternatives considered

| Opção | Por que não |
|-------|-------------|
| Manter `T[]` e expor o token só via side channel / callback | Quebra tipagem e esconde o contrato de paginação |
| Retornar paginado só em recommendations | Search e Places também precisam do token da response; contrato inconsistente |
| Wrapper só na camada data, domain continua `T[]` | Domain deixaria de modelar o fato de negócio “lista pode ter próxima página” |

## Consequences

- Breaking change em `SearchPlaces`, `ListPlaces`, `ListRecommendations` e spies/factories/testes
- `Remote*` mapeiam `places` → `items` e propagam `nextPageToken` da `NearbyPlacesResponse`
- Home continua funcional: usa `result.items` e descarta o token
- Mobile não envia `pageSize` (default da API; só recommendations aceita esse query)
