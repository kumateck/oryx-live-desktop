# Research and development

Module `apps/web/src/modules/rnd`. The rules are the server's: see `oryx-backend/docs/research-and-development.md`. This page covers the screens.

## Pages

| Path | What it is for | Key |
| --- | --- | --- |
| `/rnd/projects` | Every project | `CanViewRndProjects` |
| `/rnd/projects/:id?tab=` | One project: overview, design, formulas, procedures, methods, trials, QC tests, deviations, stability protocols, stability, transfer, development report. A tab shows only with its own key | `CanViewRndProjects` |
| `/rnd/projects/:id/dossier` | The development record in CTD order, printable | `CanViewRndDossier` |
| `/rnd/projects/:id/formulas/:formulaId`, `/formulas/new` | One formula version, or a new one | `CanViewRndFormulations`, `CanCreateRndFormulation` |
| `/rnd/projects/:id/methods/:methodId` | One analytical method | `CanViewRndAnalyticalMethods` |
| `/rnd/formulation-reviews` | Formulas waiting for approval | `CanViewRndFormulations` |
| `/rnd/documents/:id` | A design, procedure, protocol or report | The view key of its kind |
| `/rnd/trials/:id` | Where a trial is planned, worked on, ended and reviewed | `CanViewRndTrialBatches` |
| `/rnd/test-requests`, `/:id` | QC's list and one request | `CanViewRndTestRequests` |
| `/rnd/deviations`, `/:id` | Deviations | `CanViewRndDeviations` |
| `/rnd/stability-studies`, `/:id`, `/rnd/stability-pulls`, `/rnd/stability-chambers` | Studies, samples due, chambers | `CanViewRndStabilityStudies` |
| `/rnd/transfers`, `/:id` | Technology transfers | `CanViewRndTechnologyTransfers` |
| `/rnd/production-drafts`, `/:id` | Drafts for Production and QA | `CanViewRndProductionDrafts` |

Menu entries are set in `scripts/import-navigation.ts`: R&D has its own group, QC finds test requests under Testing, and Production has
drafts from R&D. A page opens with one key and never needs `CanViewRndProjects` as well.

## Department and materials

R&D has no store, so a new trial asks for the department that supplies it (`trials/department.tsx`). The department that makes the product is chosen
first. It can change from the trial's actions while no requisition waits.

On the Materials tab R&D asks by material and quantity (`materials/request-dialog.tsx`), starting from what the formula still needs. The server sets
batches aside and raises ordinary `RM/` and `PM/` stock requisitions. They follow the same approvals as Production's, and the department's store issues
them on **Issue stock requisitions** (`/warehouse/stock-requisition`) with its usual keys. That page marks them as an R&D trial and hides
material choices, alternative batches and issue quantities: R&D cancels a wrong requisition and asks again.
Raw material is weighed. Packaging is counted, so it has no balance or tare.

## How it is put together

- `lib/access.ts` names every key once. `lib/api.ts` gives the generated types short names. `lib/labels.ts` holds the words for each status; their order is the API's enum order.
- `components/action-form.tsx`: `ActionForm` is a form that does one permitted thing and checks the key again before sending. `SignDialog` adds the password.
  The password is sent with the request and never stored.
- `components/rows.tsx`: `Rows` edits a list inside a document. A `RowKind` describes the columns and fields of one kind of row.
- `components/tables.tsx`: `Col` describes a column once, for the screen and for paper.
- `components/print-mode.ts`: inside `PrintMode` the same panels, facts and rows draw print pieces, so a document has one component for reading, editing and printing.
- `documents/editors.tsx` loads the editor of a document kind when it is opened.

Every R&D save refreshes the R&D records on screen (`shared/api/cache-effects.ts`), because they are read through each other: a QC decision lets a trial go on.

The server repeats every rule. The screens hide what cannot be done and show the server's own words when something is refused.
