# Finished goods: operator interface and backend contract

The coordinated implementation starts at finished goods transfer-note generation
and continues through receipt, stock reconciliation, packing-list reservation,
parallel loading/commercial preparation, actual invoice, waybill, departure,
delivery and recall. The detailed operating rules, industry benchmark sources,
permissions, migrations and validation log are in the backend's
`docs/finished-goods-workflow.md`.

## Pages and existing components

- Transfer notes: Receive the actual count; zero or short receipts need discrepancy
  evidence. The note detail offers permission-specific QA hold/release and historical
  reconciliation actions. Shippers/packs use the saved stock conversion.
- Approved products: compact stock summaries distinguish on-site, reserved and
  available quantities for every batch/packing style. The list reads its summary
  data once, with no per-row requests. Missing/invalid conversions are surfaced.
- Packing lists: the record page shows the customer, the packed batches, review, approval, revision
  and edit. The older per-list steps (generate proforma, record loading, waybill, costing confirmation,
  commercial clearance, departure, delivery) were removed: a proforma raised there kept the list out of
  Costing. Pricing, the PFI and the invoice are in Costing; loading, waybills and delivery are in
  Loading, Waybills & Delivery.
- Proformas keep their own identity after invoice issuance. PO verification is an
  explicit task and uploading a file is evidence only. The separate
  issued-invoice pages were removed. The proforma page records no loading.
- Product recalls have division/search/page controls, stock/quarantine and consignee
  tables, authority-decision history, notifications, recoveries, disposition, Finance
  resolution links and closure/reopening. The printable report includes the traced
  consignments, held stock, recovered goods/disposition and decision history.

## Customer orders and department production orders (15 December 2026)

- CRM is its own sidebar module, right after Main: Customer Management (customers and
  their quotations), Customer Orders and Production Orders. CRM works for the whole company:
  the general manager usually prepares these for every product, and the server does not limit
  them to the user's department. Proforma invoices sit under Finance.
- CRM → Production Orders → "Generate from quotations" (`/crm/department-orders/new`,
  `ConvertCustomerQuotation`) lists approved, accepted, unexpired quotations not yet ordered,
  and customer orders not yet on a production order. Choose several (an approved quotation's
  "Generate production order" opens the page with it chosen), preview what each department will
  be asked for, then generate. Each quotation becomes its own customer order at its prices and
  discounts, and each department gets one production order (`PRD-yyMMdd-nnn-DEPT`) holding every
  chosen customer's demand for its products. A quotation or customer order line is never put on
  two production orders.
- A production order reads product first: each product with what is ordered, still to make and
  the batches to make (with `CanCreateProductSchedule`), and every customer underneath with their
  customer order, quotation, quantity and due date. It prints, with signatures for the view.
- CRM → Customer Orders (`/crm/production-order`) is the per-customer order as before: prices,
  approvals, packing lists, invoices, waybills, dispatch and recalls hang off it unchanged.
- Production Planning → Production Orders (`/production/orders`, `CanViewOrder`, production
  departments) lists only the user's own department's production orders; the server enforces it.
  Active and Fulfilled tabs. Nothing is changed from here.
- FG Warehouse → Production Orders (`/warehouse/production-orders`, `CanViewOrder`) chooses a
  department (or all), with Active and Fulfilled tabs. On an order, the warehouse picks a customer,
  sees only that customer's orders and products of this department, and "Generate packing list"
  (`CanGeneratePackingList`) opens the existing manual packing list for that customer order,
  limited to this department's products.
- Creating a schedule can start from the department's production orders ("Add from production
  orders", needs `CanViewOrder` and `CanCreateProductSchedule`) or from "Packs needed" on a line.
  What the chosen orders still need of one product, packing style and customer (approved, unrejected parts) is added
  up into one line with the customer as market, so the batches are worked out once for the total. An order added later joins the
  line already there, whose batches are worked out again; matching lines with no packs needed were entered by hand and stay. The server
  works out the batches from the packing style's expected yield: full batches, and a half
  batch when what is left needs half a batch or less. Part-packed orders are planned for what
  is still outstanding. Full batches of one product, packing style and market share one line;
  the form says so instead of repeating it. Lines can still be entered by hand.
- Finished goods transfers are unchanged: everything goes to general stock, and packing
  lists are still built by hand from the customer order. Holding transferred goods for a
  customer, generating packing lists from a transfer and a consolidated customer packing list
  are kept on the `feature/fg-customer-allocation` branch for later.

Forms reuse FormWizard/FormDialog, existing date/select/upload fields and Zod.
Lists reuse the existing datatables and actions; documents reuse PrintPreviewDialog,
PrintHeader, PrintFacts, PrintTable and PrintSignatures. Task-specific checks run
again immediately before every mutation. A 403 is never automatically retried as a
write. Sensitive new powers need administrator assignment after migration.

## Revised packing lists (15 December 2026)

- A quotation made into a customer order shows **Amend order** to holders of `CanAmendCustomerQuotation`
  (`/crm/quotations/:id/amend`). The form starts from the order's current lines and asks why the customer changed it.
  An unchanged price is not sent, so the order keeps its price on record. It is sent for approval at once; the
  server refuses a line below what has left and an increase that free stock cannot cover once packing has started.
- The quotation page lists the original and every amendment, with which is current and which are superseded.
- An approved amendment flags the order's packing lists still on site. The list page shows "Revise: order changed",
  the detail page shows the reason and hides every onward step (proforma, loading, waybill, costing, clearance,
  departure, cancel and edit). Holders of `CanReviseFinishedGoodsPackingList` revise it with count-back evidence;
  the dialog says the unpaid invoice and waybills are voided and the packs released.
- A retired list says so. The next packing list shows "Revision n" with a link to the list it replaced.

Import the contract with `bun scripts/import-packing-list-revisions.ts EXPORT.json` (the revise operation and
`AllocateProductionOrderDto`'s cancellation and revision fields), then regenerate and check. Digest
`b8274c40713cc0f88dc1b39f1bfc1d4a4340530e2acaba460807e4eb8ad018b3`. The amendment call is declared in the
customer API alongside the other quotation calls.

## Packing Lists and shipping (20 December 2026)

The founder's process document is the specification for these pages.

- **Packing Lists** (`/crm/allocations`, `fg-dispatch/components/packing-lists-page.tsx`; the separate Allocations and Invoice
  pages were removed: this list shows every stage, and Costing and Customer Purchase Orders show and print the invoice). A customer filter, department tabs with All first, and the columns PL Ref, Customer, Date,
  Dept, Total Packs and Status (Draft, Submitted, Costed, Loaded, Dispatched, Delivered, Cancelled). Row actions: Print and
  View Details (`CanViewPackingList`), Edit (`CanEditPackingList`) until the customer's PO is matched, and Cancel
  (`CanCancelFinishedGoodsAllocation`, with a reason) while the list is a draft or submitted. Editing a costed list warns that Costing must cost it again.
- **FGTN receipt** (`modules/finished-goods-notes`): the store enters the physical count in packs, and the **Damaged** and
  **No label** shippers. Under each input its shippers, loose packs and total packs are shown, and "Goes into stock" shows the count
  less what goes back, on both Confirm and Adjust. Quarantine and Rejected appear only when adjusting an older receipt that has them. Damaged and
  unlabelled shippers are not stock: they go back to the sending department on a repackaging record. **Return to
  department** (`CanReturnFgtn`) sends back a whole transfer sent by mistake, before receipt, with a reason; it is then
  listed under Returned and its batch can be transferred again.
- **Repackaging** (`/warehouse/repackaging`, module `fg-repackaging`, `CanViewFinishedGoodsRepackaging`): production sees its own
  department's records, the store sees every department by division. **Resend FGTN** (`CanCreateFgtn`) sends only what is
  left on the record. **Request extra material** (`CanRequestExtraPacking`) opens the batch's extra material page and keeps
  the request with the record.
- **New Customer Packing List (Per Department)** (`CanGeneratePackingList`): customer, department, the department's
  customer request (CPO) and date load the request's products as cards (Available / Requested, or Fully packed; no stock disables the
  card). The request is no limit: a list can hold more or fewer packs than were requested, up to the stock in each batch. The subtotal
  shows Requested and the difference, and Costing charges the packs on the list. A fully packed request stays, for extra packs the customer agrees to. Batches come from **Auto-allocate FEFO** or **Add batch** (Series No, product, batch, MFG/EXP, packing style and
  packs per shipper, shippers, loose, total packs). A product subtotal preview and summary follow. **Save as Draft** keeps
  the list and reserves its packs; **Submit to Costing** starts its approval. A FEFO exception reason is asked for only
  when a later-expiring batch is packed before an earlier one, because the server requires it; the document does not
  show this field. Editing sends `packingListId` to the request picker so the list's own packs count as available.
- The older Generate packing list dialog on a customer order has no draft step, so it always submits. It has no limit either, and
  stays available when the order is fully packed.
- **Loading, Waybills & Delivery** (`/warehouse/shipping`, module `fg-shipping`). Tabs: Transactions Ready for
  Loading, before or after approval and marked "Order not approved yet" before it (Create Loading Record: vehicle, container, a loading supervisor searched among active users by name, driver name and
  phone, loaded and damaged packs per line, a reason for each shortage; `CanLoadFinishedGoods`. Damaged packs go back for repackaging and can be
  replaced from stock, from the same batch or another; what is not replaced stays owed to the packing list), Loading Records & Container Capacity
  (Generate Waybill with the delivery method, once the order is approved; `CanCreateWaybillForFgw`. Unload vehicle, with a
  reason, until it is dispatched; `CanUnloadFinishedGoods`), Waybills, Dispatch & Delivery Confirmation
  (Print; Dispatch, `CanDispatchFinishedGoods`; Record POD with one of the five statuses, `CanDeliverFinishedGoods`) and
  Batch Substitution (history with `CanViewBatchSubstitutions`; Record with `CanRequestBatchSubstitution`; Approve and
  Reject with their own keys, which are granted to nobody until an administrator assigns them). The first three tabs
  need `CanViewFinishedGoodsShipping`. Container capacity is the vehicle and container reference only; nothing is
  calculated.

## Returns, rework and customer transfers (23 December 2026)

The rules are in the backend's `docs/returns-and-customer-transfers.md`.

- **Returns & Exceptions** (`/warehouse/returns`, module `fg-exceptions`, `CanViewFinishedGoodsExceptions`). Tabs:
  - *Returns & Exceptions*: records by type, Open or Closed. **Log Return, Recall, or Rework** (`CanLogFinishedGoodsException`)
    takes one of seven types (Customer Return, Transport Damage, Product Rejection, Batch Recall, Repackaging, Authorized
    Rework, Destruction), a batch found by its number, who has the packs, the original waybill, packs, reason and notes. The
    packs wait in restricted stock. Row actions: Send for repackaging (`CanSendExceptionForRepackaging`), Authorise rework
    (`CanAuthorizeExceptionRework`), Record destruction (`CanDestroyExceptionGoods`), Cancel record
    (`CanCancelFinishedGoodsException`) and Load for customer (`CanLoadFinishedGoods`). A recalled batch can only be destroyed.
  - *Batch Search*: a batch number shows who has the batch now, its waybills and invoices, our stock, exceptions and
    customer transfers.
  - *Sent Back to Customers*: print the waybill, Dispatch (`CanDispatchFinishedGoods`), Unload vehicle
    (`CanUnloadFinishedGoods`) and Record delivery (`CanDeliverFinishedGoods`). These goods never enter saleable stock and are not
    invoiced again.
- **Repackaging** also lists goods from an exception. A customer's goods are finished with **Finish repackaging** or **Finish
  rework** (`CanCompleteReturnRepackaging`), giving the packs that can go back; they are never sent on a transfer note. The
  store's own packs are still sent with Resend FGTN.
- **Customer Transfers** (`/warehouse/customer-transfers`, module `customer-transfers`, `CanViewCustomerStockTransfers`; log with
  `CanLogCustomerStockTransfer`): packs one customer passed to another. Nothing in stock, invoices or balances changes; returns
  and recalls then look to the customer who has the packs. The recall record lists these transfers.

## Ownership and regeneration

`fg-dispatch` owns the commercial/physical consignment controls and exports an
explicit `public.ts` contract for transfer-note and recall consumers. `product-recalls`
owns its routes, manifest, navigation composition, forms, state schema and report.
The domain navigation extension is idempotent when the upstream catalogue includes
the same route. Generated API clients are never edited manually.

To refresh only the reviewed finished-goods contract additions from a local API export:

```sh
bun scripts/import-finished-goods.ts /tmp/oryx-finished-goods-openapi.json
bun run api:generate
bun run api:check
bun run routes:check
```

`contracts/openapi/reviewed/finished-goods-scope.json` names the exact added paths,
schemas, DTO fields and allocation statuses. The contract regression removes only
that scope and verifies the earlier approved costing fingerprint remains unchanged.
Coordinate API and desktop deployment: retired status-only loaded/delivered actions
cannot supply the evidence required by this workflow.

## Rollout

The user's pipeline applies backend migrations. Existing transfer notes are deliberately
blocked from new allocation/loading/departure until signed stock, conversion and
historical departure evidence are reconciled. Do not clear flags in bulk. Follow the
backend operator guide and assign QA/FG/Costing/Finance tasks before enabling users.
Costing confirmation records an approved external manufacturing-cost basis. Recall
Finance resolutions record approved credit/refund/replacement evidence; they do not
create duplicate accounting entries or replacement stock movements.

## Validation record

Backend workflow/finance/costing/QA and permission checks passed (122 combined,
plus the separately enabled costing PostgreSQL check). The PostgreSQL finished-goods
migration and concurrent reservation test passed against a disposable database;
there are no pending EF model changes. Repository/contract checks passed (200;
18 optional/platform checks skipped). The focused interface suites passed (82),
and the final control/delivery-evidence suite passed (23). TypeScript and the web
production build passed. React Doctor reported no issues on the changed scope.
Built screens were reviewed at desktop and narrow widths using mocked records;
waybill printing uses the shared preview, with print disabled while data is loading
or unavailable. No live/demo deployment or application database migration occurred.
