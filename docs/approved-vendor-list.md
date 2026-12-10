# Approved vendor list

QA's Approved Manufacturer List for Raw Materials (Annexure QAD/SOP/007/A03-06) is a document with revisions.
The server owns its rules (backend `docs/approved-vendor-list.md`). This page covers what the desktop shows.

## Pages (`approved-vendor-list` module, Quality Assurance → Approved Vendor List)

| Route | Key | What |
| --- | --- | --- |
| `/qa/approved-vendor-list` | `CanViewApprovedVendorList` | Every revision, newest first. **Prepare list** (no list yet, `CanCreateApprovedVendorList`) or **New revision** (from the current list, `CanReviseApprovedVendorList`). Neither is offered while a revision is being prepared. |
| `/qa/approved-vendor-list/new` | view + create | The first list: Annexure No., Revision No., Supersedes, and its lines. |
| `/qa/approved-vendor-list/revise` | view + revise | Starts from the current list's lines. Supersedes is fixed to the current revision number. |
| `/qa/approved-vendor-list/:id/details` | view | Header, lines (lapsed lines marked), Prepared / Checked / Approved by with designation and date, and the Review panel for submitted revisions. Drafts offer **Edit draft** and **Submit for review** with their respective keys. **Correct list** (`CanEditApprovedVendorList`) is available on the current approved list when the preparation slot is free, and while a submission is open for review. **Print** requires `CanPrintApprovedVendorList`. |
| `/qa/approved-vendor-list/:id/draft` | view + `CanEditApprovedVendorListDraft` | Saves changes with the version of the draft that was opened. |
| `/qa/approved-vendor-list/:id/edit` | view + edit | Corrects a list awaiting review or returned, or sends a same-revision correction of the current approved list through review again. It sends the review version it was opened at. |

Correcting the current list opens review on the same record and keeps its revision number. The overview tracks that record through approval, and procurement uses its last approved details until the correction is approved.

A line names a raw material, a manufacturer and a supplier. The pickers offer the manufacturers mapped to the material first, then the suppliers mapped to supply it from that manufacturer, then everything else. A new name can be entered instead. A draft saves the proposed name. Submission creates the record and maps it when the user holds the corresponding manufacturer and supplier permissions. Qty/Pack (kg) defaults to the manufacturer mapping's single pack size. Dates are month and year, as on the paper form. A line lapses on the first day of its validity month. The validity month must be after the approval month.

The print follows the paper layout: the material table with #, Item code, Material name, Manufacturer name & address, Supplier name, Qty/Pack (kg), Date of approval and Validity date. It closes with three signature lines, Prepared by, Checked by and Approved by. The print reads `GET approved-vendor-list/{id}/print`, which needs the print key.

## Review and approval

Every revision offers **Delete revision** in the table's row menu and on the detail page for users with `CanDeleteApprovedVendorList` under Quality Assurance → Approved Vendor List. Deleting a draft requires a reason. The confirmation rechecks access before sending `DELETE approved-vendor-list/{id}`. Success refreshes the revision list, pending work queues and procurement eligibility and returns an open detail to the list. A server refusal keeps the confirmation open with the reason. The backend retains history and later revision links. Deleting the current approved revision removes its procurement restrictions until another revision is approved.

Preparing or revising a list saves a draft. Users with `CanSubmitApprovedVendorList` can send a saved draft with at least one material for review. Checking happens in the Review panel (`CanReviewApprovedVendorList` / `CanReturnApprovedVendorList`), and the item also appears in My Pending Reviews. Approval goes through Pending Approvals as `ApprovedVendorList`, with `CanApproveApprovedVendorList` / `CanRejectApprovedVendorList`. Configure the approval workflow (General Manager QA) under Settings → Approvals. Without a workflow the list is approved automatically on check and carries no "Approved by".

Open **Correct list** on the current approved list to edit, add or remove materials. **Send correction for review** starts a fresh check and approval under the same revision number. The previous signed copy stays in use until approval and links to the submitted correction. Use **New revision** to start a higher numbered revision.

## Procurement

The superseded-deletion contract (23 November 2026) is imported with `bun scripts/import-approved-vendor-list-delete.ts EXPORT.json`, followed by `bun run api:generate` and `bun run api:check`. It adds only `DELETE /api/v1/approved-vendor-list/{id}`; removing that operation reproduces the preceding `4de3b27d…39083` contract exactly. The reviewed source digest is `1d528fdcdfa83245abf471694dd7a95ced8e47aafa3c4e2f05a11a8df7a091a8`, retained alongside all preceding fingerprints. Deploy the matching backend before activating this desktop action, and explicitly assign its delete permission. This source change performs no customer deployment or database change.

`shared/procurement/approved-vendors.ts` reads `POST approved-vendor-list/eligibility` (`CanViewApprovedVendorEligibility`) and disables what the current list does not allow:

- Sourcing: the suppliers to ask for a material.
- Price comparison: choosing a quote.
- Purchase order revision: adding a material.
- Shipment invoices: a line's manufacturer.

Materials not on the list are unrestricted. Without the key nothing is disabled, but the server still refuses the save. The quotation price entry and the PO invoice screen have no UI hint yet; the server refuses there with the reason.
