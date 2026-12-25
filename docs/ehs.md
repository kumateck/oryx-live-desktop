# EHS

Environment, health and safety: `apps/web/src/modules/ehs`, addresses under `/ehs`, its own sidebar group. It has the reports, their findings and actions, the inspections with their checklists, and the set-up pages.

| Page | Opens with | Changes with |
| --- | --- | --- |
| `/ehs` (Actions to do, Inspections to do, Finished actions, Finished inspections, My reports), `/ehs/my-reports/:id` | `CanViewOwnEhsWork` | the report key of the kind, until the EHS team starts |
| `/ehs/my-actions/:id` | `CanViewOwnEhsWork` | the same key: start, comment, done |
| `/ehs/incidents/new`, `/ehs/observations/new` | `CanReportIncident`, `CanReportObservation` | |
| `/ehs/incidents`, `/ehs/incidents/:id` | `CanViewAllIncidents` or `CanViewTeamIncidents` | `CanEditIncident`; people involved: `CanViewInjuryDetails` and `CanEditInjuryDetails` |
| `/ehs/observations`, `/ehs/observations/:id` | `CanViewAllObservations` or `CanViewTeamObservations` | `CanEditObservation`; making it an incident also `CanEditIncident` |
| files in a report, finding, action or comment | `CanViewEhsFile` | `CanAddEhsFile`, `CanRemoveEhsFile` |
| Findings tab of a record | as the record | `CanCreateEhsFinding`, `CanEditEhsFinding`, `CanDeleteEhsFinding` |
| Actions tab of a record | as the record | `CanCreateEhsAction` |
| `/ehs/actions` | `CanViewAllEhsActions` or `CanViewTeamEhsActions` | – |
| `/ehs/actions/:id` | any of `CanViewOwnEhsWork`, the two keys above, and the keys to view records | `CanEditEhsAction`, `CanCloseEhsAction`, `CanCancelEhsAction`; the responsible person starts, comments and finishes with `CanViewOwnEhsWork` |
| `/ehs/inspections`, `/ehs/inspections/:id` | `CanViewAllEhsInspections` or `CanViewTeamEhsInspections` | `CanCreateEhsInspection`, `CanEditEhsInspection`, `CanReturnEhsInspection`, `CanCancelEhsInspection` |
| `/ehs/inspections/:id/answer` | `CanViewOwnEhsWork`, the inspector only | the same key; files and signatures with `CanAddEhsFile` and `CanRemoveEhsFile` |
| `/ehs/settings/checklists`, `/ehs/settings/checklists/:id` | `CanViewEhsChecklists` | `CanEditEhsChecklist`, `CanDeleteEhsChecklist` |
| `/ehs/settings/checklists/new` | `CanCreateEhsChecklist` | |
| `/ehs/settings/lists` | `CanViewEhsLists` | `CanCreateEhsListItem`, `CanEditEhsListItem`, `CanDeleteEhsListItem` |
| `/ehs/settings/rules` | `CanViewEhsRules` | `CanEditEhsRules` |

- The open list is in the address (`?list=severities`). A choice that records use cannot be deleted; switch it off instead.
- The rules form sends the version it was read at. When somebody else saved first, it keeps what was typed and offers the current rules.
- An observation in which somebody was hurt cannot be sent. The form offers to make it an incident and keeps what was typed.
- Files are sent one by one after the report. When one fails, the report is there and the page says which file to add again.
- Files are private: they are read with the person's own sign-in each time, so there is no link to copy.
- Every change sends the version the dialog was opened with. When somebody else saved first, the dialog stays open with what was typed.
- The page of an action opens for several kinds of people; the server decides who sees which one, and says with `isMine`, `seesRecord` and `mayCheck` what this person is to it.
- Findings and actions change only while a report is in progress or an inspection is submitted. `lib/records.ts` says what a finding or action belongs to, so both share their pages. A finding is saved with the version of the record, an action with its own.
- "Done" with files sends the comment first, then the files, then finishes, because nothing can be added to a finished action. When a file is refused, the action stays open and only that file is left to send again.
- The answers are saved together and only the changed ones are sent. A file or signature is sent at once, because it does not change the version of the inspection.
- When somebody else changed the inspection meanwhile, the page keeps what was typed and offers the current answers, or saves the changed answers over them.
- "Submit" first shows under each question what is still missing. The server checks the same again.
- "I carry it out myself now" makes the inspection for the person who is signed in, due today, and opens the answers.
- Alerts of the kinds 200 to 207 open the list they belong to.
- The API comes from `bun scripts/import-ehs.ts EXPORT.json`. The server's rules are in the backend's `docs/ehs.md`.
