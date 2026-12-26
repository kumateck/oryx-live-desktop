# Reports hub

All reports open from one place, `/reports`, grouped by what they are about rather than by department:
Suppliers and manufacturers, Purchasing and shipments, Materials, Production and batch records,
Products and finished goods, General stores, and People. The sidebar has a single **Reports → All reports** entry.

- **Directory**: `modules/reports/lib/report-directory.ts` lists every report once (`reportEntries`) with its group,
  address (`/reports/<slug>`) and views. A report that has a summary and a detailed form is one entry with
  **Summary | Detail** tabs (`?view=summary|detail`). A test fails if a catalog report is missing or listed twice.
- **Access**: every report has its own backend key (`modules/reports/lib/report-keys.ts`, for example
  `CanViewApprovedManufacturerListReport`). A Summary | Detail report has one key per view. The hub, the sidebar
  entry and each report page show only what the user's keys allow, and each view is checked (`viewRequirement`)
  before anything loads. The old group keys (`CanViewWarehouseReport`, `CanViewProcurementReport`, …) no longer open
  hub reports; on the server they still guard the register reports outside the hub. Filter lookups (departments,
  materials, products, suppliers and the like) open for any one report key. Roles keep their reports through the
  backend grant migration `GrantPerReportViewKeys`, which gives each role the keys of the reports its group key covered.
- **Old addresses**: the former department pages (`/reports/warehouse-report`, `/reports/qc-qa-reports/...`,
  `/hr/human-resources-report/...`, including `?report=<key>`) redirect to the matching report or group
  (`LegacyReportRedirect`).
- **Pins**: a person can pin reports to the top of the hub. Pins are a convenience stored on that computer only.

## KPI reports

`/reports/global-kpis`, `/reports/financial-kpis` and `/reports/ehs-kpis` share one view (`components/kpi-report.tsx`), because the server sends
all three in one shape. Each KPI is a card with its value, the earlier value, the figures it was worked out from and, when opened, its formula and
standard. A missing figure is shown as N/A with the reason, never as zero. Warnings come first, and KPIs that Oryx holds no records for are
listed at the end. Screen, print, Excel and CSV use the same snapshot; the spreadsheet keeps values as numbers with their unit beside them.
"Better" and "worse" only compare with the earlier period: there are no targets.

The definitions are in the backend's `docs/kpi-reports.md`. Each report has its own key. Finance also needs membership of the company, and
the Global report shows finance and safety only with their keys too.

## Product profitability

`/reports/product-profitability` (`CanViewProductProfitabilityReport`, and membership of the finance company) shows what each product earned in whole
months beside an earlier period: sales less the actual cost, why the profit changed, what the cost is made of and, when a product is opened, its price
and cost per unit and its customers. The totals are those of **Batch profit** in the finance ledger, and the last table compares them with the
ledger accounts. A margin without sales is N/A, never zero. The period fields are shared with the KPI reports (`lib/report-period.ts`). Print is in
landscape; Excel and CSV have a sheet each for products, customers and the ledger. The definitions are in the backend's `docs/product-profitability.md`.

## Expiry risk

`/reports/expiry-risk` (`CanViewExpiryRiskReport`, granted to nobody by default) shows released stock that has expired or expires within
3, 6 or 12 months, its landed cost in US dollars, and how much will probably be left at the present rate of use. The server works out every
figure; the formulas and limits are in the backend's `docs/expiry-risk-report.md` and are written on the report itself.

- One request (`GET report/expiry-risk`) returns the figures and the choices for the filters. Screen, print, Excel and CSV use that same snapshot.
- Expiry dates are month and year. A cost is shown per the unit of the quantity beside it, such as per kg.
- A missing cost, estimate or date is said in words and counted, never shown as zero. In the spreadsheet the cell stays empty, with the reason in a column.
- Only money is added up, because quantities are in many units. The total on the screen adds the server's groups.
- A person sees their own department unless they also hold `CanViewExpiryAcrossDepartments`.

## Production batch reports

Four reports under Production and batch records. Each has its own key, granted to nobody by default. The server works out every figure; the
formulas are in the backend's document of the same name and are written on the report itself.

| Address | Permission | Backend document |
| --- | --- | --- |
| `/reports/batch-yield` | `CanViewBatchYieldReport` | `batch-yield-report.md` |
| `/reports/planned-output` | `CanViewPlannedOutputReport` | `planned-output-report.md` |
| `/reports/packaging-use` | `CanViewPackagingUseReport` | `packaging-use-report.md` |
| `/reports/batch-time` | `CanViewBatchTimeReport` | `batch-time-report.md` |

- One request returns the figures and the choices for the filters. Screen, print, Excel and CSV use that same snapshot.
- Each column is defined once, in `lib/batch-yield.ts` and the like (`figureSheet`). In the spreadsheet every figure has its own column; the
  screen and paper stack related figures and leave out those marked `sheetOnly`.
- A figure that is not known reads "N/A", with the reason under Remarks. It is never zero.
- Production users see their own department and get no choice of another.

## Approved manufacturer list

`/reports/approved-manufacturer-list` is built from the supplier–manufacturer–material mappings
(`GET report/supplier-materials`, guarded by `CanViewApprovedManufacturerListReport` or either supplier mapping report key). It shows one row per material, manufacturer
and supplier, ordered by item code, with approval and validity as month and year. The date of approval is when the
supplier's status was changed to Approved (recorded on the supplier); a supplier that is not approved shows none. Status is Valid, Expiring (within
six months), Expired, or No validity date.

The print is the controlled copy: landscape, "Page X of Y", the document reference / revision / supersedes line
(entered above the table, remembered on that computer), and the signature block:

- **Prepared by**: the person printing, with the signature saved in signature settings and the date generated.
  With no saved signature the line is blank.
- **Checked by / Approved by**: blank lines for a hand signature. They will fill in automatically only when a
  configurable checker step (like approval workflows) exists and the person has confirmed in the system.

Landscape prints across the app now carry page numbers (`@page oryx-landscape` in `shared/theme/document.css`).

## BMR issued

`/reports/bmr-issued` has two views, each with its own key:

- **By date** (`CanViewBmrIssuedReport`): BMRs issued in a date range, for one production department or all.
- **By product** (`CanViewBmrIssuedByProductReport`): every BMR issued for one product so far, or within issue dates
  when both are chosen (`GET report/bmr-issued/by-product`). Production users see only their own department's products.

## Production reports

Three reports read one month of batches (`GET report/production-monthly`, any one of their keys), for schedules that
start in the chosen month:

- **Production monthly report** (`CanViewProductionMonthlyReport`): each batch on its own row with quantity expected,
  quantity transferred to the warehouse (its finished goods transfer notes), QA retained samples, total yield and
  quantity per shipper (from final packing).
- **Production schedule summary** (`CanViewProductionScheduleSummaryReport`): by market, product and packing style:
  expected yield per batch, total batches (half batches count half), total expected yield and actual yield so far.
- **Batch value report** (`CanViewProductionBatchValueReport`): packing style, the unit price in force when the
  schedule started, and expected and actual quantity. No value column: the price unit can differ from the yield unit.

Expected yield is the packing style's expected yield for the batch size. A batch without final packing shows blank
packed figures, not zero.

**Stock issued** (`CanViewStockIssuedReport`, `GET report/stock-issued`): every material batch issued to a production
batch against a stock requisition (the bin card lines, with AR number), and extra packing issues. Filters: department,
product, batch number and optional issue dates.

## Monthly finished goods report

The finished goods department's month, one page per production department (`GET report/finished-goods-transfers-by-department`, `CanViewFinishedGoodsTransferByDepartmentReport`). Choose a month, and a department for that department's page alone. Quantities are packs, also shown as shippers and loose packs.

- **Received:** packs accepted into stock, in the month the store received them. Each customer has its own columns, and Warehouse is what was still in the finished goods stock at the end of the month.
- **Earlier products in stock or loaded in the month:** stock received before the month. Packs is what the store held when the month started.
- The Warehouse column of a page adds up to the department's finished goods stock at the end of the month. It is worked back from today's stock.
- **Repackaged shippers received again:** kept apart, because their batch is already listed.
- Goods count as gone when they are loaded. A withdrawn loading puts them back in the warehouse.
- **Corrections** appears only when stock was adjusted or damaged while loading: packs + corrections = loaded + warehouse.
- Every customer loaded in the last twelve months has columns, so the pages of one month match.
- A page has only the sections its department needs. Transfers whose packing style does not say how many units fill a pack are left out and counted in a warning.

When every department is shown, each has its own tab with its own Export and Print buttons, and its file carries the department's name. The buttons at the top export or print all of them together, one Excel sheet per department. Sheets become tabs when all of them set `ownReport`.

Sheets with `columnGroups` show every column under shared headings on screen, in print and in Excel (`shared/reports/grouped-report-table.tsx`).

## Specifications

`/reports/specifications` has Product, Raw material and Packaging material tabs, each shown with that kind's existing
print key (`CanExportProductSpecification`, `CanExportRawMaterialSpecification`,
`CanExportPackagingMaterialSpecification`). Choose a specification to preview and print it as on its own page. Reading
the specification also needs that kind's view key.

## Customer invoices

What one customer was invoiced (`GET report/customer-invoices`, `CanViewCustomerInvoicesReport`): date on the invoice, narration (always SALES), invoice number, amount and department.

- **Yearly**: choose the customer and the year. Invoices are grouped by month, with a total for each month and for the year.
- **Monthly**: choose the customer and the month. The same figures for that month alone, so both views use one key.
- An invoice counts once the customer's purchase order has been matched. Earlier invoices made from a proforma count unless they were voided.
- An invoice covering two departments has a row for each, with that department's amount.
- Amounts stay in their own currency. When there is more than one, each has its own column and total.
