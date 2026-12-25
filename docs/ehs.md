# EHS

Environment, health and safety: `apps/web/src/modules/ehs`, addresses under `/ehs`, its own sidebar group. So far: reporting, incidents and observations, and the set-up pages.

| Page | Opens with | Changes with |
| --- | --- | --- |
| `/ehs` (My EHS Work), `/ehs/my-reports/:id` | `CanViewOwnEhsWork` | the report key of the kind, until the EHS team starts |
| `/ehs/incidents/new`, `/ehs/observations/new` | `CanReportIncident`, `CanReportObservation` | |
| `/ehs/incidents`, `/ehs/incidents/:id` | `CanViewAllIncidents` or `CanViewTeamIncidents` | `CanEditIncident`; people involved: `CanViewInjuryDetails` and `CanEditInjuryDetails` |
| `/ehs/observations`, `/ehs/observations/:id` | `CanViewAllObservations` or `CanViewTeamObservations` | `CanEditObservation`; making it an incident also `CanEditIncident` |
| files in a report | `CanViewEhsFile` | `CanAddEhsFile`, `CanRemoveEhsFile` |
| `/ehs/settings/lists` | `CanViewEhsLists` | `CanCreateEhsListItem`, `CanEditEhsListItem`, `CanDeleteEhsListItem` |
| `/ehs/settings/rules` | `CanViewEhsRules` | `CanEditEhsRules` |

- The open list is in the address (`?list=severities`). A choice that records use cannot be deleted; switch it off instead.
- The rules form sends the version it was read at. When somebody else saved first, it keeps what was typed and offers the current rules.
- An observation in which somebody was hurt cannot be sent. The form offers to make it an incident and keeps what was typed.
- Files are sent one by one after the report. When one fails, the report is there and the page says which file to add again.
- Files are private: they are read with the person's own sign-in each time, so there is no link to copy.
- Every change sends the version the dialog was opened with. When somebody else saved first, the dialog stays open with what was typed.
- The API comes from `bun scripts/import-ehs.ts EXPORT.json`. The server's rules are in the backend's `docs/ehs.md`.
