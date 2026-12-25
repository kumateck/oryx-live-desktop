# EHS

Environment, health and safety: `apps/web/src/modules/ehs`, addresses under `/ehs`, its own sidebar group. This part has the set-up pages.

| Page | Opens with | Changes with |
| --- | --- | --- |
| `/ehs/settings/lists` | `CanViewEhsLists` | `CanCreateEhsListItem`, `CanEditEhsListItem`, `CanDeleteEhsListItem` |
| `/ehs/settings/rules` | `CanViewEhsRules` | `CanEditEhsRules` |

- The open list is in the address (`?list=severities`). A choice that records use cannot be deleted; switch it off instead.
- The rules form sends the version it was read at. When somebody else saved first, it keeps what was typed and offers the current rules.
- The API comes from `bun scripts/import-ehs.ts EXPORT.json`. The server's rules are in the backend's `docs/ehs.md`.
