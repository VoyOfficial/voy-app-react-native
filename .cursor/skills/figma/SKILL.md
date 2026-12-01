---
name: figma
description: Design-to-code operations, component mapping, and diagram-oriented documentation workflows.
metadata:
  version: '1.1.0'
  status: active
  owner: squad-app
  tags: [figma, ui, design-system, code-connect]
---

# Skill: Figma Integration

## Default Project Prototype (Exclusive Reference)

Unless the user explicitly overrides with a different Figma URL or `fileKey`, ALWAYS target the official Voy prototype:

- **Canonical URL:** `https://www.figma.com/design/A4xRHE4GG5pQr6FCmp4eby/Voy---Copy-?node-id=0-1&m=dev`
- **File Key:** `A4xRHE4GG5pQr6FCmp4eby`
- **Default Page:** `UI Design` (`0:1`)
- **Reference Viewport:** `375×812`

### Main Sections Map (`UI Design` — `0:1`)

| Section | Node ID | Scope |
| --- | --- | --- |
| `Splash` | `835:1641` | Telas de abertura (`4:2`, `57:438`) |
| `Início` | `835:1642` | Home (`35:498`), Detalhes (`132:2948`, `183:729`, `184:963`), Galeria (`189:1205`), Lista (`356:1017`), Busca (`128:2257`, `732:1384`), Modal filtro (`504:1327`, `506:1158`, `825:1601`) |
| `Roteiros` | `835:1643` | Listagem, criação, detalhes e modais de roteiros |
| `Favoritos` | `835:1644` | Listagem de lugares favoritos e estado desconectado |
| `Perfil` | `835:1645` | Tela de perfil autenticado e desconectado |

### Exposed Figma Variables & Effect Styles

- `Icon / Positive`: `#222222` (mapeado para `theme.colors.themeColors.icon.positive`)
- `Shadow Card`: `DROP_SHADOW #0A151A08, offset (0, 0), radius 21, spread -3` (`theme.shadows.card`)
- `Shadow preview`: `DROP_SHADOW #000000B2, offset (-1, 5), radius 10, spread -3` (`theme.shadows.preview`)
- `Light Object`: `DROP_SHADOW #5452F64D, offset (0, 0), radius 15, spread 0` (`theme.shadows.lightObject`)

> Note: Spacings, typography sizes, and radii are not exposed as Figma variables on `Início` and must be inspected directly from the target screen frames via Figma MCP (`get_design_context` / `get_screenshot`) and mapped to `src/presentation/theme/tokens/index.ts`.

## When to use

- Convert Figma designs into React Native components.
- Extract design tokens and map design components to code.
- Audit spacing, typography, color contrast, and shadows against `A4xRHE4GG5pQr6FCmp4eby`.
- Create visual documentation diagrams.

## When not to use

- Backend or non-UI implementation tasks.

## Inputs

- Target screen/component path and optional node ID.
- Figma URL / `fileKey` is optional and defaults to `A4xRHE4GG5pQr6FCmp4eby` (`0:1`).

## Outputs

- UI implementation aligned to `src/presentation/theme/` tokens (light & dark).
- Token extraction references (`spacings`, `radii`, `typography`, `shadows`, `colors`).
- Mapping between Figma nodes and code artifacts.

## Allowed tools

- Figma MCP tools (`create_session`, `get_design_context`, `get_screenshot`, `get_metadata`, `get_variable_defs`).
- Workspace search/read tools for target component context.

## Constraints and guardrails

- Always use `A4xRHE4GG5pQr6FCmp4eby` as the default prototype unless explicitly overridden.
- Reuse and extend tokens in `src/presentation/theme/` instead of hardcoding colors, spacings, fonts, or shadows.
- Validate compatibility in both `lightTheme` and `darkTheme`.
- Preserve project visual language where established.
- Prefer reusable shared components (`src/presentation/components/` or `src/shared/presentation/components/`).
- Keep accessibility (`accessibilityRole`, `accessibilityLabel`) and `testID`s in delivered UI code.
- Place feature-specific components in `src/presentation/[feature]/` or `src/features/[feature]/presentation/components/`; only promote to shared when 2+ features need it.

## Usage examples

```markdown
/ui alinhar espaçamentos da tela Home ao protótipo oficial
/ui gerar código React Native para node 504:1327
/ui mapear componente Figma para src/presentation/components/listCard/index.tsx
/ui implementar design do Figma [URL opcional para override]
```
