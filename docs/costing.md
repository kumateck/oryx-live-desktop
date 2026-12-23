# Costing

Costing is its own module, next to Finance in the module rail. Every page below is an entry in its sidebar, shown by that page's own view key. The pages keep their `/finance/costing` addresses, so saved links, approvals and notifications still open them. The permission keys stay under Finance → Costing on the role page.

**Price Lists** opens the one **Price List Master**: every product's price per packing style, whatever its department or division, following the Approved Vendor List document pattern. Each row is a whole master revision. The earlier Beta-lactam and Non-beta-lactam lists are kept as read-only pricing history behind "Earlier … list" (shown only when they exist). On the revision page, the search above Product pack prices matches product name, code or packing style across all pages. Forms use FormDialog/FormWizard, Select and DatePicker. Printing uses PrintPreviewDialog and the shared print sheet.

| Page | Route | Access |
| --- | --- | --- |
| Price List Master revisions | `/finance/costing` | `CanViewCostingPriceList` |
| Earlier division list (history) | `/finance/costing?division=0` or `division=1` | `CanViewCostingPriceList` |
| Revision and its pack prices | `/finance/costing/revisions/:id` | `CanViewCostingPriceList` |
| Pending packing lists | `/finance/costing/pending` | `CanViewCommercialTransactions` |
| Commercial transactions | `/finance/costing/transactions` | `CanViewCommercialTransactions` |
| Credit notes | `/finance/costing/credit-notes` and `/:id` | `CanViewCreditNotes` |
| New credit note | `/finance/costing/credit-notes/new` | `CanCreateCreditNote` |
| Landed costs: invoices to cost and costed (`?view=costed`) | `/finance/costing/landed-costs` and `/:id` | `CanViewLandedCosts` |
| Batch costs | `/finance/costing/batch-costs` | `CanViewMaterialBatchCosts` |
| Material cost schedule (`?month=2026-12`) | `/finance/costing/material-cost-schedule` | `CanViewMaterialCostSchedule` |
| Product costing schedule (`?month=2026-12`) | `/finance/costing/product-costing-schedule` | `CanViewProductCostingSchedule` |
| Customer agreements | `/finance/costing/agreements` and `/:id` | `ManageCosting` |

`/finance/costing` opens Price Lists. Someone without `CanViewCostingPriceList` who follows a saved link there is sent to the first Costing page they may open.

## Credit notes (2026-12-22)

The rules are on the server, in `oryx-backend/docs/credit-notes.md`.

- **New credit note** (`CanCreateCreditNote`) asks for the customer, the number of the waybill the goods came back on, and the returned batches. Only batches that were sent to the customer can be chosen. The price is the one on their invoice, after any discount, and is never typed.
- Each batch is a **Sales return**, which is credited, or **Re-work**, which is not. A batch added twice is split between the two. The two together cannot exceed what the customer received less what is already on another credit note.
- The page of a credit note shows it as it prints, in the client's layout. Batches of the same product, style, invoice, price and type share one row. **Approve** (`CanApproveCreditNote`) signs it as the manager and gives it its number; **Reject** (`CanRejectCreditNote`) and **Cancel credit note** (`CanCancelCreditNote`) need a reason.
- The number, such as `001/12/26`, is the count, month and year of approval. There is one count for the company, starting again at 001 each January. A cancelled note keeps its number.
- Waiting credit notes are listed in My pending approvals and open on this page.

## Material cost schedule (2026-12-22)

The rules are on the server, in `oryx-backend/docs/material-cost-schedule.md`.

- One month at a time, chosen with the month and year picker and kept in the address. It lists the raw materials costed in the month, then the packaging materials, by batch, in the columns of the costing team's own sheet, with a total for each kind.
- An invoice belongs to the month Costing costed it. Top-ups are listed apart, in the month they were shared. The amounts of a closed month do not change.
- A quantity without a batch says **Not in stock records yet**. When invoices cleared or arrived by the end of the month are still to be costed, the page and the print say so.
- **Print** opens the same schedule in the shared print preview. Viewing and printing use `CanViewMaterialCostSchedule`.

## Product costing schedule (2026-12-22)

The rules are on the server, in `oryx-backend/docs/product-costing-schedule.md`.

- One month at a time, kept in the address. Each product has its raw material, packaging and total cost; opening it lists the material batches used, the leftovers returned, the net quantity and the cost price. Materials only: no labour or overheads.
- A material without a cost says **Not costed** and why, never zero, and the page and the print say how many lines the totals leave out.
- Top-ups for material already used are listed apart, in the month they were shared, and are not split by product.
- **Print** opens every product with its materials. Viewing and printing use `CanViewProductCostingSchedule`.

## Landed costs and batch costs (2026-12-22)

The rules are on the server, in `oryx-backend/docs/landed-cost.md`. All costs are in US dollars.

- **To cost** lists supplier invoices whose shipment is cleared and whose billing sheet is approved. **Cost invoice** (`CanPostLandedCost`) asks for sea or air, the containers for sea, freight and insurance. It shows the worked-out cost first; only the figures shown can be posted, and changing an entry asks for them again.
- A **Local** invoice is listed once its goods have arrived. It costs its invoice price alone, at the rate of the arrival day, so nothing is asked for: no tax, delivery or top-up.
- **Costed** opens the cost of one invoice, its charges and top-ups. **Share top-up** (`CanPostLandedCostTopUp`) appears when charges were added to the billing sheet later. **Cancel cost** (`CanCancelLandedCost`) needs a reason and works only in the month the cost was posted.
- **Free zones fee** (`CanSetFreeZonesRate`) sets the fee per sea container from a date on. It must be set before the first sea consignment is costed. An air consignment's fee is a charge on its billing sheet.
- **Batch costs** finds the unit cost of a material batch by batch number. A batch without one says **Not costed** and why, never zero.
- On an approved billing sheet, **Add charges** records top-ups: a charge already on the sheet can be added again, and the sheet shows the date it was added.

## Quantities and units (2026-12-23)

Material quantities on every costing page and printout go through `materialQuantity` (`lib/material-units.ts`), which shows
the largest unit that fits: 2,280,000 mg is 2.28 kg. The cost beside it goes through `dollarsPer` / `usdPer`, which state the
unit the price was entered in and never convert it: a material quoted per g is costed and shown per g.
Finished goods lines show shippers and loose packs with the total under them (`PackQuantity`);
totals across products stay in packs.

## Pending packing lists and commercial transactions (2026-12-20)

Pending Packing Lists and Commercial Transactions are Costing tabs 1 and 2 of the Final Finished Goods Processes document. The backend rules are in `oryx-backend/docs/commercial-transactions.md`.

- **Pending packing lists.** Choose a customer; only customers with lists waiting are offered. Each row shows the PL Ref (the packing list's code), its departments, each product with its batches and expiry, and the total packs. Select the lists to combine, from any department. **Cost list** opens the priced summary: the price per pack, the source (customer agreement or Price List Master revision), the order discount, the amount and a total per currency. Add a note, then **Consolidate & price** (`CanCreateCommercialTransaction`). The server creates the commercial transaction (CT) and returns its code, `CT-yyMMdd-nnn`. A line without a price blocks consolidation; the dialog lists the problems and keeps the button disabled.
- **Commercial transactions.** One collapsible row per CT shows its number, status, customer, packing lists, packs and totals. Opening a row loads its packing lists and priced lines. The row shows its actions as buttons, as the founder's process document draws them: **Generate PFI**, **Generate Invoice**, **Print PFI**, **Print Invoice** and **Cancel**. **Cancel** (`CanCancelCommercialTransaction`) needs a reason and sends the version the user saw; the lists return to Pending packing lists. **Generate PFI** (`CanGenerateProformaInvoice`) and then **Generate Invoice** (`CanCreateInvoice`) produce `PFI-yyMMdd-nnn` and `INV-yyMMdd-nnn` from the stored prices, once each, on a single click with no confirmation step. **Print PFI** and **Print invoice** need `CanViewProformaInvoice` or `CanViewInvoice`, and `CanViewCommercialTransactions`, because they read the transaction's detail. A CT can be cancelled until its customer PO is reconciled.
- **Cost again** (`CanCreateCommercialTransaction`) appears when a packing list was edited after costing (status *Must be costed again*) or the documents were rejected. It prices the lists as they are now, at today's prices. The PFI and invoice it replaces are listed under **Earlier versions**; the new ones carry `-R1`, `-R2` and need a new approval. An edited list must be submitted and approved first.
- **List prices**, the price list's product lines, and every other list with a Non-Beta choice have a **Department** filter there (`shared/departments/non-beta-department-filter.tsx`).
- Packing-list pages and prints now show the PL Ref instead of the order code where one exists.

## Customer purchase orders (2026-12-20)

**Finance → Customer Purchase Orders** (`/finance/costing/customer-orders`, `CanViewProformaInvoice`) has the document's two tabs. The server rules are in `oryx-backend/docs/commercial-transactions.md`.

- **Yet to send PFI** lists each CT with its PFI and invoice: CT code, PFI, INV, customer, value and status.
  - The PFI, invoice and packing lists are approved first (since 21 December 2026). Generating the invoice sends them for approval.
  - **Send PFI and packing list** (`CanSendProformaInvoice`), once approved, emails both as PDFs or records how they were handed over (`components/send-pfi-dialog.tsx`). The invoice is never sent. **Print packing list** prints the customer's copy, without prices.
  - **Record PO** (`CanVerifyFinishedGoodsCustomerPo`, plus `CanViewCommercialTransactions` to read the PFI lines) takes the customer's PO number, date, file and notes, and the PO packs for each PFI line. **Reconcile customer PO** first attaches the file, then checks the permission again, then sends the reconciliation. The server refuses a PO that differs from the PFI.
  - A PO that matches the approved PFI moves the CT to Approved to customer orders, with no second approval.
  - A rejected CT shows its reason. Costing uses **Cost again** or cancels it.
- **Approved to customer orders** lists the approved CTs, with the customer PO number and date.
- **The approval document** (`/finance/costing/customer-orders/:id`, `CanViewProformaInvoice` and `CanViewCommercialTransactions`) shows:
  - the status, a progress line (priced, PFI and invoice, documents approved, sent, customer PO matched, approved) with each date and person;
  - the customer, value, packs, customer PO with its file, and when the documents were sent;
  - the documents as tabs, drawn as they print: the **invoice** first (`CanViewInvoice`; without it the PFI is first), then the PFI, the packing lists, and the priced lines with earlier versions. Each document tab has its own Print button. The PFI and invoice carry what the client asked for: number, customer and address, contact, date, commercial transaction, shippers, loose, pack size, packs, description, unit price, amount, total FOB and the terms of payment (the invoice also counts the batches). The manager's name and saved signature come from the approval; the auditor and head of control sign by hand. The open tab is kept in `?document=`.

  **Approve** (`CanApproveCommercialTransaction`) and **Reject** with a reason (`CanRejectCommercialTransaction`) are buttons beside the title while the CT awaits approval. The document is listed in My Pending Approvals as *Customer order (PFI, invoice and packing lists)*. It always waits for a person.

## One Price List Master (2026-12-20)

There is one governed price list, not a Beta list and a Non-Beta list. Department and division are only filters: the
revision page's "All products / Beta-lactam / Non-beta-lactam" buttons narrow what is shown (the lines table has no Department column; its price column is headed "Current price"),
never which prices the revision holds. Customer agreements still take precedence over the master.

- **Prepare Price List Master** starts the first revision. It copies the latest approved Beta-lactam and Non-beta-lactam
  prices line for line and adds every other packing style unpriced. It must take effect after the latest division list,
  and it waits while a division revision is still open (the page links to it). Until it is approved and effective, the
  division lists keep pricing as before.
- Later revisions copy the latest approved master revision. The server refuses a new revision for a division.
- Earlier division lists cannot be revised, and once the master exists they cannot be corrected. Their revisions show
  as Superseded once the master is in force, and remain the record of what applied on earlier dates.

Deploy the backend with its `AddConsolidatedPriceListMaster` migration first; this desktop sends no division on new
revisions, which the earlier backend rejects.

## Revisions and dates

The revisions list follows the document's columns: Document No., Effective from, Prepared by & date, Approved by & date (the final approver of the published revision), product pack price lines, revision, supersedes and status. On a revision's lines, the product name is shown above its code.

Prepare a draft, set the document number, revision number, effective date and reason, then set its pack prices. Only one draft or pending revision can exist at a time. The revision source and open-state information come from the server independently of the table's current page and search.

Send for review opens the existing document review workflow. A required `CostingPriceList` approval workflow must be configured first. A reviewer may return it for correction. Confirmed revisions go to their assigned human approval stages. Approvers and checkers see price lists whichever production department prepared them; whoever prepared a list may approve it when the approval workflow names them or a role they hold.

An assigned approver can **Return for correction** instead of approving or rejecting, with a required reason. The list goes back to its preparer with its prices kept, can be edited, and is then sent back, checked and approved again by every approver. While it waits for approval it cannot be edited. “New revision” copies the latest approved document, including an approved future revision, and requires a later number and effective date.

Use **Correct revision** on an approved revision to prepare a correction to its header or pack prices. The correction keeps the revision number and effective date. Submit it for review and approval. The approved document and prices continue to apply while the correction is in progress. Final approval publishes the corrected copy under the original revision, with the earlier prices retained for historical reporting.

An approved revision becomes current only when its effective date and approval time have both arrived. Dates are calendar dates at midnight UTC. Approval after the effective date takes effect at approval time. Earlier approved revisions remain current until then; historical rows are retained as superseded. No scheduled job or rewrite of product master prices is required.

Use **Delete revision** from the row or revision menu to remove it from use, including scheduled, current and superseded revisions. The system retains the revision number, price snapshots, approval history, and deletion time and actor. Once the current revision is deleted, pricing uses the previous effective approved revision, or the existing legacy price fallback if none remains. Historical pricing uses the revisions that were in effect on the relevant date. If a revision in progress refers to a deleted predecessor, prepare a replacement from the latest remaining approved revision.

## Packing styles and currency

Every line is one **product + packing style**, priced per complete pack. A 100 ml bottle and a carton of 24 bottles have separate amounts; one style never borrows another's price. “Priced in” chooses the line's configured currency. Amounts are stored exactly as entered, without conversion. The saved currency name and symbol are snapshots and appear beside current/previous amounts and in print.

The first master draft carries the division lists' prices and every other active packing style (a division that never had a list seeds legacy product prices only for single-style products). Subsequent revisions copy the predecessor. Add a newly introduced style with “Add product pack”, whose choices search product name, code and style across every product and show its department. Mark unwanted styles “Leave this packing style unpriced”.

Customer-specific agreements still take precedence. Once a master (or, before it, a division) revision is effective, an absent or unpriced style cannot fall back to a different style or old product price. Before the first approved revision becomes effective, legacy pricing remains available. New quotation/order lines retain their chosen amount and revision reference. Orders with a saved amount/currency carry them into fulfilment; migrated historical invoices retain their prior amounts.

The product details link to pack prices in Finance instead of showing a potentially stale product-level amount. Older direct price-setting endpoints refuse price changes once the master or the product's division has revision documents.

## Printing

The Print action has its own permission and requests only the selected document when opened. The landscape sheet shows document/revision/effective-date/status, product code/name, packing style, amount with currency, and prepared/checked/approved signatures. Draft, scheduled and superseded documents show their status rather than being presented as current.

## Permissions and deployment

The price-list keys are under Finance → Costing. Assign `CanCorrectCostingPriceList` to roles that can prepare corrections and `CanDeleteCostingPriceList` to roles that can remove revisions. Corrections use the existing edit, submit, review and approval permissions for subsequent steps.

Deploy the backend and additive migrations before this desktop change. Existing `ManageCosting` roles receive view/create/edit/revise/submit/print grants with the same access types. `CanReturnCostingPriceListApproval` (return during approval) is granted to every role that holds `CanRejectCostingPriceList`. Review/return/approve/reject are new oversight tasks granted to nobody by the migration; configure these and the required approval stages through the existing access/workflow settings. Customer agreement management keeps its existing permission and behavior.

Deploy the backend with `AddCommercialTransactions` before the commercial tabs. That migration codes existing packing lists and grants `CanViewCommercialTransactions`, `CanCreateCommercialTransaction` and `CanCancelCommercialTransaction`, with the same access types, to every role that holds `CanGenerateProformaInvoice`.

The list reads are scalar projections with server search and pagination. They do not fetch warehouse, equipment, inventory or BOM graphs. Only explicit print loads all snapshot lines of the selected revision. The legacy product price lookup also now uses a narrow projection, stable ordering, search, department/currency and optional division filters.
