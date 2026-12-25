# EHS

Environment, health and safety: `apps/web/src/modules/ehs`, addresses under `/ehs`, its own sidebar group. It has the reports, their findings and actions, the inspections with their checklists, the closing of all three, the overview, and the set-up pages.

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
| closing a record, on its own page | as the record | ask: `CanRequestIncidentClosure`, `CanRequestObservationClosure`; close and return: `CanCloseIncident`, `CanCloseObservation`; open again: `CanReopenIncident`, `CanReopenObservation`; cancel: `CanCancelIncident`, `CanCancelObservation`; for inspections `CanRequestEhsInspectionClosure`, `CanCloseEhsInspection`, `CanReopenEhsInspection`, `CanCancelEhsInspection` |
| `/ehs/overview` | any key to view incidents, observations or inspections | – |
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
- "Ask to close" shows the server's list `missingToClose` while something is missing, and the Details tab shows the same list to those who edit or ask.
- "Close" and "Return" appear only when the server says `mayDecideClosure`: it is this person's turn and they did not ask themselves, unless a stage names them.
- My pending approvals lists a closure with number and site and opens the record, where it is decided (`direct-documents.ts`). In the approval settings they are "Incident closure", "Observation closure" and "Inspection closure".
- The overview counts what the server sends, over the records this person may see. Its table has incidents and observations; inspections are counted and open their own list. It never says that somebody was hurt.
- Alerts of the kinds 200 to 207 open the list they belong to.
- The API comes from `bun scripts/import-ehs.ts EXPORT.json`. The server's rules are in the backend's `docs/ehs.md`.
