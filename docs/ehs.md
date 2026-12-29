# EHS

Environment, health and safety: `apps/web/src/modules/ehs`, addresses under `/ehs`, its own sidebar group. It has the reports, their findings and actions, the inspections and audits with their checklists, the closing of all of them, regulations with their checks, licences and permits, the safety certificates, the overview, and the set-up pages.

| Page | Opens with | Changes with |
| --- | --- | --- |
| `/ehs` (Actions, Inspections and Audits to do, the same three finished, My reports, My certificates), `/ehs/my-reports/:id` | `CanViewOwnEhsWork` | the report key of the kind, until the EHS team starts |
| `/ehs/my-actions/:id` | `CanViewOwnEhsWork` | the same key: start, comment, done |
| `/ehs/incidents/new`, `/ehs/observations/new` | `CanReportIncident`, `CanReportObservation` | |
| `/ehs/incidents/record`, `/ehs/observations/record` | `CanRecordIncident` and `CanViewAllIncidents`, `CanRecordObservation` and `CanViewAllObservations` | |
| `/ehs/incidents/:id/steps`, `/ehs/observations/:id/steps` | as the record | details: `CanEditIncident`, `CanEditObservation`; people, findings, files and costs: their own keys |
| Costs tab and step of an incident | `CanViewIncidentCosts` | `CanCreateIncidentCost`, `CanEditIncidentCost`, `CanDeleteIncidentCost` |
| `/ehs/incidents`, `/ehs/incidents/:id` | `CanViewAllIncidents` or `CanViewTeamIncidents` | `CanEditIncident`; people involved: `CanViewInjuryDetails` and `CanEditInjuryDetails` |
| `/ehs/observations`, `/ehs/observations/:id` | `CanViewAllObservations` or `CanViewTeamObservations` | `CanEditObservation`; making it an incident also `CanEditIncident` |
| files in a report, finding, action or comment | `CanViewEhsFile` | `CanAddEhsFile`, `CanRemoveEhsFile` |
| Findings tab of a record | as the record | `CanCreateEhsFinding`, `CanEditEhsFinding`, `CanDeleteEhsFinding` |
| Actions tab of a record | as the record | `CanCreateEhsAction` |
| closing a record, on its own page | as the record | ask: `CanRequestIncidentClosure`, `CanRequestObservationClosure`; close and return: `CanCloseIncident`, `CanCloseObservation`; open again: `CanReopenIncident`, `CanReopenObservation`; cancel: `CanCancelIncident`, `CanCancelObservation`; for inspections `CanRequestEhsInspectionClosure`, `CanCloseEhsInspection`, `CanReopenEhsInspection`, `CanCancelEhsInspection`; for audits `CanRequestEhsAuditClosure`, `CanCloseEhsAudit`, `CanReopenEhsAudit`, `CanCancelEhsAudit` |
| "Print" on the page of a record | as the record | `CanPrintIncident`, `CanPrintObservation`, `CanPrintEhsInspection`, `CanPrintEhsAudit`; photos also `CanViewEhsFile`, injury details also `CanViewInjuryDetails`, costs also `CanViewIncidentCosts` |
| `/ehs/overview` | any key to view incidents, observations or inspections | – |
| `/ehs/actions` | `CanViewAllEhsActions` or `CanViewTeamEhsActions` | – |
| `/ehs/actions/:id` | any of `CanViewOwnEhsWork`, the two keys above, and the keys to view records | `CanEditEhsAction`, `CanCloseEhsAction`, `CanCancelEhsAction`; the responsible person starts, comments and finishes with `CanViewOwnEhsWork` |
| `/ehs/inspections`, `/ehs/inspections/:id` | `CanViewAllEhsInspections` or `CanViewTeamEhsInspections` | `CanCreateEhsInspection`, `CanEditEhsInspection`, `CanReturnEhsInspection`, `CanCancelEhsInspection` |
| `/ehs/inspections/:id/answer` | `CanViewOwnEhsWork`, the inspector only | the same key; files and signatures with `CanAddEhsFile` and `CanRemoveEhsFile` |
| `/ehs/audits`, `/ehs/audits/:id` | `CanViewAllEhsAudits` or `CanViewTeamEhsAudits` | `CanCreateEhsAudit`, `CanEditEhsAudit`, `CanReturnEhsAudit`, `CanCancelEhsAudit` |
| `/ehs/audits/:id/answer` | `CanViewOwnEhsWork`, the lead auditor and the team only | the same key, only the lead submits; files and signatures as for inspections |
| `/ehs/regulations`, `/ehs/regulations/:id` | `CanViewEhsRegulations` | `CanCreateEhsRegulation`, `CanEditEhsRegulation` (also end and put back), `CanAssessEhsRegulation`, `CanDeleteEhsRegulation` |
| `/ehs/licences`, `/ehs/licences/:id` | `CanViewEhsLicences` | `CanCreateEhsLicence`, `CanEditEhsLicence` (also end and needed again), `CanRenewEhsLicence` (terms and "renewal applied for"), `CanWithdrawEhsLicenceTerm`, `CanDeleteEhsLicence` |
| `/ehs/certificates` | `CanViewSafetyCertificates` | `CanRecordSafetyCertificate`, `CanWithdrawSafetyCertificate`; files open with `CanViewEhsFile` and are added with `CanRecordSafetyCertificate` and `CanAddEhsFile` |
| `/ehs/settings/checklists`, `/ehs/settings/checklists/:id` | `CanViewEhsChecklists` | `CanEditEhsChecklist`, `CanDeleteEhsChecklist` |
| `/ehs/settings/checklists/new` | `CanCreateEhsChecklist` | |
| `/ehs/settings/lists` | `CanViewEhsLists` | `CanCreateEhsListItem`, `CanEditEhsListItem`, `CanDeleteEhsListItem` |
| `/ehs/settings/rules` | `CanViewEhsRules` | `CanEditEhsRules` |

- The open list is in the address (`?list=severities`). A choice that records use cannot be deleted; switch it off instead.
- The rules form sends the version it was read at. When somebody else saved first, it keeps what was typed and offers the current rules.
- An observation in which somebody was hurt cannot be sent. The form offers to make it an incident and keeps what was typed.
- The EHS team records in steps (`lib/recording-steps.ts`): What, When, Where, Who, Why, Findings and, for incidents, Costs. The first three hold everything a new record needs. "Save and continue" then makes the record, and only once: files that were refused are sent again on their own.
- The other steps save each entry as it is added. The same page completes a short report after "Start", and is where the details of a record are edited. Going to a step with entries while details are unsaved asks what to do with them.
- A step somebody may not see says so, and the server is not asked for it. The Costs step does not exist for observations.
- Costs have a total for each currency. The dialog shows what the server will work out (`costTotal`). Nothing is posted to finance.
- Files are sent one by one after the report. When one fails, the report is there and the page says which file to add again.
- Files are private: they are read with the person's own sign-in each time, so there is no link to copy.
- Every change sends the version the dialog was opened with. When somebody else saved first, the dialog stays open with what was typed.
- The page of an action opens for several kinds of people; the server decides who sees which one, and says with `isMine`, `seesRecord` and `mayCheck` what this person is to it.
- Findings and actions change only while a report is in progress or an inspection or audit is submitted. `lib/records.ts` says what a finding or action belongs to, so both share their pages. A finding is saved with the version of the record, an action with its own.
- "Done" with files sends the comment first, then the files, then finishes, because nothing can be added to a finished action. When a file is refused, the action stays open and only that file is left to send again.
- The answers are saved together and only the changed ones are sent. A file or signature is sent at once, because it does not change the version of the inspection.
- When somebody else changed the inspection meanwhile, the page keeps what was typed and offers the current answers, or saves the changed answers over them.
- "Submit" first shows under each question what is still missing. The server checks the same again.
- "I carry it out myself now" makes the inspection for the person who is signed in, due today, and opens the answers.
- An audit is an inspection of another kind on the server, but has its own addresses and keys here. No key of inspections opens an audit, and the reverse. These audits have nothing to do with the quality audits under QA.
- An internal audit needs a checklist. One by a customer, supplier or authority can do without; then "Submit" asks for closing notes. The checklist's "Used for" says where it is offered: inspections, audits or both.
- The answers of an audit carry the version of each question. Colleagues can answer different questions at the same time: after every save and refusal `followAudit` (`lib/answers.ts`) takes in what others saved and keeps what is typed. When both changed the same question, the page says which one, and offers the current answers or to save over them.
- Auditors from outside are typed one on each line: name, comma, organisation.
- Another lead auditor or other days need a reason.
- When the rule "Auditors cannot be responsible for actions of their own audit" is on, the server sends `notResponsible` and the action form leaves those people out. The server checks it again.
- "Ask to close" shows the server's list `missingToClose` while something is missing, and the Details tab shows the same list to those who edit or ask.
- "Close" and "Return" appear only when the server says `mayDecideClosure`: it is this person's turn and they did not ask themselves, unless a stage names them.
- Safety certificates are HR's training records of skills marked "Safety certificate" on the Skills page. The page never shows other training. A renewal is recorded as a new certificate; the older one shows as replaced. Nothing is edited, only withdrawn with a reason.
- A certificate can be recorded for several people at once. They then share the number, and files are added to each record afterwards. A file of a certificate cannot be removed.
- HR's Training records page has the same fields and files with HR's keys (`shared/training`). Both pages read again after a change on the other.
- The alert that training ends (kind 25) opens Training records with `CanViewTrainingRecords`. Without it, a safety certificate opens `/ehs/certificates` or "My certificates", and other training opens nothing.
- My pending approvals lists a closure with number and site and opens the record, where it is decided (`direct-documents.ts`). In the approval settings they are "Incident closure", "Observation closure", "Inspection closure" and "Audit closure".
- The overview counts what the server sends, over the records this person may see. Its table has incidents and observations; inspections are counted and open their own list. Audits, regulations and licences are not counted yet. It never says that somebody was hurt.
- The server works out the status of a regulation and of a licence each time. The pages only show it (`lib/compliance.ts`), and never work out a day themselves.
- Both lists show what is in force unless "Show" asks for more. Licences come in the order of the server: the one that ends first at the top.
- The Licences tab of a regulation, and the names of those that ran out, need `CanViewEhsLicences`. A licence links to its regulation only for people who may open it.
- A check and a term cannot be edited. Their files are sent after they are saved; when one is refused, the dialog stays open and only that file is left to send again (`hooks/use-files-after.ts`).
- A new term starts the day after the last one. The server refuses days that overlap, and the dialog keeps what was typed.
- Ending one locks it. Its actions show, but nothing can be done with them (`recordEnded`).
- Alerts of the kinds 200 to 212 open the list they belong to.
- "Print" asks whether photos and injury details must be on the sheet, then calls the server once. The server puts the sheet together and records it in the history, so the sheet is never fetched when a page or dialog opens. The sheet shows only that answer (`printed-record.tsx`).
- Injury details and pictures of injuries are not in the answer unless they were asked for, and the sheet says so. With them, "Confidential" is at the top of every printed page: `runningHead` of `PrintPreviewDialog` is the head of a table around the sheet, which the printer repeats.
- Photos are read with the person's own sign-in, at most three at a time, and made small enough for paper (`lib/pictures.ts`). Printing waits for them. One that cannot be shown is named on the sheet. Other files are only listed.
- The API comes from `bun scripts/import-ehs.ts EXPORT.json`. The server's rules are in the backend's `docs/ehs.md`.

## Hours worked and injury outcomes

`/ehs/hours` lists the hours of one year by month, site and group of workers, and says which full months are missing. `CanViewEhsHours` opens it;
`CanRecordEhsHours` records and corrects hours. The dialog shows what attendance has for the month as a help only, because attendance does not
say at which site somebody worked. The people of an incident also have an outcome, days away, days of restricted work and, for people from outside, a mark for
contractors. The EHS rules choose whether injury rates are for 1,000,000 or 200,000 hours. The EHS KPIs in the reports hub use all of these.
