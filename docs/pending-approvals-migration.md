# My pending approvals

Frontend-only. No backend change. Rebuilt from `oryx-next` (`qa/pending-approvals`, `components/pages/qa/approvals`).

## Pages

| Page | Route | Permission |
| --- | --- | --- |
| What is waiting, by document | `/qa/pending-approvals` | `CanViewPendingApprovals` |
| Documents of one type | `/qa/pending-approvals?type=<Document>` | same |
| One request | `/qa/pending-approvals/:type/:id` | same; the server also refuses a request that is not waiting for the signed-in user |

Module: `modules/pending-approvals`.

## What each page does

- **By document.** One card per document type that has something waiting, with its count, most first. The full count is asked for; a server without it falls back to the older count.
- **One type.** The requests of that type: document, who asked, department, date, and how many approvers have already acted.
- **One request.** Who asked and when, the document itself laid out for reading, what earlier approvers decided and wrote, and **Approve** / **Reject**. Each opens a confirmation. A rejection has to give a reason; a comment on an approval is optional. Afterwards the page returns to the list of that type.

## Permissions

| Action | Permission |
| --- | --- |
| See the queue and open a request | `CanViewPendingApprovals` |
| Approve | `CanApprovePendingApproval` |
| Reject | `CanRejectPendingApproval` |
| Transfer approval rights | `CanTransferApprovalRights` |
| Workflows: view / create / edit / delete | `CanViewApprovals` / `CanCreateNewApproval` / `CanEditApprovalWorkflow` / `CanDeleteApprovals` |

The server defines all of these. `oryx-next` never checked the approve, reject or transfer keys: anyone who could see the queue could do all three. A role that approves today needs the approve and reject keys to keep doing so here.

## Documents that can be read and decided here

- **Procurement:** purchase order, billing sheet, shipment document, purchase / trial / stock requisition, supplier pricing agreement.
- **Production and stock:** production extra material, finished goods transfer note, stock adjustment, analytical raw data (material or product test results).
- **Sales:** customer quotation, production order, production order allocation, proforma invoice.
- **People and services:** leave request, overtime request, staff requisition, job request, payroll run, performance review.
- **R&D:** project, formulation.

Where the app already has the document's page, the same components are used (order lines and totals, billing sheet charges, requisition facts).

Notes on particular documents:

- **Analytical raw data** shows each test with its result beside its specification, counts the results that do not comply, and shows only the answers of the data sheet being approved (a batch can carry answers from other sheets). The certificate preview and OOS investigation actions are described below.
- **Supplier pricing agreement** shows the proposed price beside the current one and the difference between them, and says when approving would archive the agreement.
- **Technology transfer** is shown with its project and the formula being transferred.
- Customer quotation, pricing proposal, payroll run and performance review are read from endpoints the server publishes without a response type, so they are declared by hand in `api/evidence-api.ts`.

## Documents that are not decided here

| Document | Why | Where |
| --- | --- | --- |
| QC documents (`Qc…`) | Signing needs the approver to give their password again; the general approval request cannot do that and the server refuses it. | Quality Control (not in the desktop app yet) |
| Formula, procedure and template revisions | Reviewed on the revision's own page. | Not in the desktop app yet |
| Payment | Decided under payment approvals. | Finance (not in the desktop app yet) |

These show as cards with their counts but do not open. A document type the app does not know opens, shows who asked and the history, and cannot be decided.

## Transfer approval rights

`/qa/approval-rights-transfer`, module `modules/approval-rights-transfer`. Choose who the approvals are taken from (people with something waiting) and who takes them over (any active user, never the same person), then confirm.

A transfer does two things on the server: every request waiting for the first person moves to the second, **and the second replaces the first in every approval workflow**. The page says both before anything is sent, and the confirmation names both people.

`oryx-next` showed a table of the first person's pending approvals. The server refuses to show one user's queue to another, so that table could only ever fail; it is left out.

## Approval workflows

`/settings/approvals`, `/create`, `/edit/:id`, module `modules/approval-settings`.

- **List:** each document with its approvers in order and how long a stage waits before it is escalated.
- **Create / edit:** the document, the escalation time as days, hours and minutes, and the stages. A stage is a role or a named person. Stages can be moved up and down; their order on the page is the order they are asked in.
- **Delete**, after a confirmation.

Rules:

- **A document with no workflow is approved automatically** by the server, with nobody asked. The list and the delete confirmation say so, and a workflow cannot be saved with no stage.
- One workflow per document. Documents that already have one are shown as taken when creating.
- The document cannot be changed on edit.
- The five quality routes (test results to a QA role, extra material to the QA GM) take exactly one approver, which has to be a role.
- The same approver cannot be in a workflow twice.
- A changed approver also takes over the undecided stage of requests already waiting. Decided stages stay as they are, and added or removed stages apply only to requests made afterwards.

## Changed from oryx-next, and why

| oryx-next | Now | Why |
| --- | --- | --- |
| Approve and Reject were offered on every type, including those whose page said "No details available". | A document is decided here only when it can be read here. | Nothing should be approved unseen. |
| A rejection could be sent with no comment. | A reason is required. | The requester has to know what to change. |
| The comment was a rich-text editor. | Plain text. Earlier comments that carry formatting are shown sanitised. | A decision note needs no formatting. |
| A request no longer waiting showed a generic error. | "Not waiting for you", with a way back. | The server's refusal means exactly that. |
| The list for one type showed whatever the server returned. | Rows of another type are left out. | The page is about one type. |
| Approving, rejecting and transferring were open to anyone who could see the queue. | Each has its own permission. | The server defines them; one permission per action. |
| The workflow's escalation time was typed as a clock time with AM/PM, and was blank on edit. | Days, hours and minutes, filled in on edit. | It is a length of time, not a time of day. |
| A workflow could be saved with no stage. | At least one stage. | With none, the server approves everything automatically. |

## Notes

- Approving a stock adjustment applies it: the recorded stock of each line becomes what was counted. The page says so above the lines.
- A staff requisition has no number of its own; the server sends its id as its code.
- A leave request whose paid days exceed the balance is flagged.
- A decision refreshes the queue and the lists the document appears in (orders, billing sheets, shipments, requisitions, the production board).

## Analytical raw data: certificate and OOS investigation

- **Certificate of analysis** (`components/details/ard-certificate.tsx`): a print preview of the certificate from the recorded results, with each test's result, specification and compliance. Nothing is generated or saved. A test with no result is "Not recorded"; Oryx Next printed "Complies". Oryx Next also printed "Each uncoated tablet contains" and an empty composition on every certificate, and a fixed comment; those are left out.
- **Start OOS investigation** (`components/details/start-oos-dialog.tsx`), on results rejected earlier and sent again, with `CanInitiateOosInvestigation`. The certificate number, name, batch and the rejection reason are filled in. The dialog says what the server also does: a material batch goes back to quarantine; a product's test request (found from the tested step) goes back to testing. The server does not check for an investigation already open, so the dialog says to start one only once. The investigation is continued in the web app until Quality Assurance is migrated.

## Delegating approvals

Built with a backend change in `oryx-backend` (the old `POST approval/delegate` only checked that the user existed and saved nothing; the Oryx Next dialog never called it). See `oryx-backend/docs/approval-delegation.md`.

- **My pending approvals** has a Delegation panel (`components/delegation-panel.tsx`): **Delegate my approvals** (who, first and last day, an optional reason), the delegations the user gave and received (including ones ended in the last 30 days), and **End** / **Give back** after a confirmation.
- Whole local days: the first day starts at midnight, or now when it is today; the last day runs to the next midnight. At most 90 days and one delegation at a time; the server enforces both.
- Requests reached through a delegation show **For <name>** in the list, and the request page says the decision is recorded as that person's, with a note that the user made it.
- Signed QC documents are never delegated.
- The three endpoints are declared by hand (`api/delegation-api.ts`) until `contracts/openapi/backend.v1.json` is exported again from a backend that has them.

## Not migrated

- The pages where QC documents, revisions and payments are decided.

## Tests

`modules/approval-settings/components/workflows.test.tsx` covers the workflow rules, the list, edit, create and delete, and the transfer page. `modules/pending-approvals/components/approvals.test.tsx`: naming and routing of document types, the reason rule, counts and their fallback, the list filter, the detail page (document, history, sanitised text), reject and approve request bodies, documents that cannot be decided here, a request not waiting for the user, and every readable document laid out from full and from empty data.

## Formula evidence in COA approvals (2026-10-19)

The approval route follows Oryx Next: `ArdTemplateBody` renders the specification/result summary, uniformity sections, and full **Test & Observations** worksheet. Its COA dialog reports compact numeric results and compliance through `getResponsesForSection`; equations belong to the worksheet. `ardDisplayData` adapts parsed approval records without dropping formula metadata, field descriptions, or attachments. Existing response-ID filtering and recorded compliance flags remain in force.

The shared formula reader normalizes nested JSON strings, value envelopes, lowercase response keys, and legacy settings wrappers. It renders both the approval worksheet and the material/product COA preview. Read-only views never use a debug formula override. Governed formulas always display the authoritative stored results, including their draft/finalized state. Missing authoritative results never trigger a legacy recalculation.

The compact COA reader preserves a genuine zero but does not convert missing, blank, or invalid values into zero. An unresolved formula shows **Result unavailable** on the COA and on each affected sample equation. The screenshot's empty `spltwt` reading is not silently bound to a different variable. Captured inputs and the unresolved equation remain visible for review.

Issued commercial/routine certificates render their frozen observations as sanitized rich text and show explicitly stored result values as readable results. A historical snapshot containing only input JSON shows those recorded inputs and states that its final result was not included. It does not fetch today's template or compute a new result for an already issued certificate.

The endpoints, approval/rejection/OOS permissions, transitions, stored formula arithmetic/bindings, and audit responsibilities are unchanged. Rendering and opening a COA/print preview perform no writes. Tests cover actual approval/commercial certificate routes, material/product COA previews, wrapped QC shorthand responses, authoritative values, missing readings, and legacy input-only snapshots.

## Rejected documents

The backend's `docs/approvals.md` holds the rules: nobody decides what they raised, optional stages never hold a document up,
and a rejected document can be corrected and submitted again.

- `shared/approvals/rejection-notice.tsx` shows who rejected a record, when and why. **Submit again** appears only when the
  server allows it (`canResubmit`) and the person holds the record's key, which is checked again before sending.
  Show it only while the record is marked rejected (`approvalRejectedAt`).
- `shared/approvals/approval-badge.tsx` shows Approved, Rejected or Awaiting approval.

| Record | Key to submit again |
| --- | --- |
| Purchase order | `CanCreateForeignPurchaseOrder`, `CanCreateLocalPurchaseOrder` |
| Purchase requisition | `CanEditRawMaterialPurchaseRequisition`, `CanEditPackageMaterialPurchaseRequisition` |
| Billing sheet | `CanEditBillingSheet` |
| Shipment document | `CanEditShipmentDocument` |
| Job request | `CanEditJobRequest` |
| Extra material request, on its batch step | `CanRequestExtraPacking` |
| Finished goods transfer note | `CanCreateFgtn` |
| Packing list | `CanGeneratePackingList` |
| Proforma invoice | `CanGenerateProformaInvoice` |
| Production order | `CanEditOrder` |

Trial requisitions can be submitted again through the API; the desktop has no page for them.
A decision's comment is at most 1,000 characters.

## Records decided on their own page (2026-12-13)

`modules/pending-approvals/lib/direct-documents.ts` lists the documents whose own page checks them before they change, such as
rosters, disposals, transfers and store receipts. It mirrors the backend's `DirectApprovalTypes`. My Pending Approvals lists them and
a row opens the record's page, because the shared approve and reject endpoints refuse them. The staged ones are offered in Settings,
Approvals. Success messages on those pages say "Approval recorded", since a signature may be one of several.

With no workflow in Settings the server approves the record when it is submitted. The history then says "by the system".
Approving a service proforma invoice needs `CanApproveServiceProformaInvoice`.

## Documents that need an approval document first (2026-12-13)

The system never approves payroll, price lists, shipment and stock discrepancies or test results. Until Settings names a required
approver for one, the server refuses to submit it. `MissingApprovalNotice` (`shared/approvals`) says so on the payroll list and draft
run, an unapproved price list, the new stock and shipment discrepancy forms, and the pages where test results are sent for approval.
Holders of `CanCreateNewApproval` get a link that opens the new workflow with the document chosen; `CanEditApprovalWorkflow` is used
when the document exists without a required approver. Everyone else is told whom to ask. Settings, Approvals lists all the missing
ones. The notice reads `GET approval/required-documents` and shows nothing if that fails; the server's refusal still explains it.
A rework test of an intermediate or bulk product shows no notice, because its record does not say whether it is Beta.
