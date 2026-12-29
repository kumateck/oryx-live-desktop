Employee listing (2026-12-29) adds an optional `employeeType` query parameter to `GET /api/v1/employee`. Deploy the server first so it filters before paging. The contract fingerprint is `331fcfc158c75dfae332e14d4303d64c6aeb40935d78cc1117fc9639d317129b`. Removing the parameter restores `d5e18991a4688017b267d71f701a2dfc9e368bf19f8330eca8d4be966fbc0f30`.

EHS incidents and observations in steps (2026-12-27) add four paths under `/api/v1/ehs` (recording an incident or an observation in full, and the costs of an incident), the other sites of both, cost types and currencies in the choices, and costs on a printed sheet. Import with `bun scripts/import-ehs.ts EXPORT.json`. The contract fingerprint is `d5e18991a4688017b267d71f701a2dfc9e368bf19f8330eca8d4be966fbc0f30`; taking them away restores `f91b031f396aab1f3b6820fe76dc2ffbae420bd42d35c710f4c51a78271644b0`. Deploy the backend and its `AddEhsIncidentSteps` migration first.

A specification's own acceptance limits and the certificate's verdicts (2026-12-26) add `/api/v1/material-specifications/{id}/acceptance-limits` and `/api/v1/product-specifications/{id}/acceptance-limits` (read and change), ten schemas, `ownLimits` on both specification details, and `acceptance` and `acceptanceNow` on a test response. Import with `bun scripts/import-specification-limits.ts EXPORT.json`. The contract fingerprint is `f91b031f396aab1f3b6820fe76dc2ffbae420bd42d35c710f4c51a78271644b0`; taking it away restores `4f9f9351b4124d98747bfc04b0abd852f8b19997e62132a6732933fef9dfe2fb`. Deploy the backend and its `AddSpecificationAcceptanceLimits` and `GrantSpecificationAcceptanceLimitKeys` migrations first.

Acceptance limits of a template's tests (2026-12-26) add `/api/v1/form/{formId}/limits` (read and change) and ten schemas. Import with `bun scripts/import-template-limits.ts EXPORT.json`. The contract fingerprint is `4f9f9351b4124d98747bfc04b0abd852f8b19997e62132a6732933fef9dfe2fb`; taking it away restores `2767532cb084cf5cf9af49dd37e1b0c5b593e20693a1252715091ef1cfa39c4d`. Deploy the backend and its `AddTemplateAcceptanceLimits` and `GrantTemplateLimitKeys` migrations first.

Tests required for release (2026-12-26) add `/api/v1/product/{productId}/release-tests` (read and change), five schemas, and `startedBy` and `completedBy` on a step's records. Import with `bun scripts/import-product-release-tests.ts EXPORT.json`. The contract fingerprint is `2767532cb084cf5cf9af49dd37e1b0c5b593e20693a1252715091ef1cfa39c4d`; taking it away restores `553615ae7b445929911a83a22067d25d4fa7002be8ec4f4b428fafdb1d590369`. Deploy the backend and its `AddProductionStepPeopleAndReleaseTests` migration first.

The production batch reports (2026-12-26) add four paths under `/api/v1/report/production` (batch yield, planned output, packaging use and batch time) and 24 schemas. Import with `bun scripts/import-production-reports.ts EXPORT.json`. The contract fingerprint is `553615ae7b445929911a83a22067d25d4fa7002be8ec4f4b428fafdb1d590369`; taking them away restores `021c41bcd23442402dcbab87b4785c20fbb053b1215a9a551cd04cfdb2d6427c`. No migration.

EHS printing (2026-12-26) adds four paths under `/api/v1/ehs` (one for each kind of record) and five schemas. Import with `bun scripts/import-ehs.ts EXPORT.json`. Together with the KPI reports the contract fingerprint is `021c41bcd23442402dcbab87b4785c20fbb053b1215a9a551cd04cfdb2d6427c`; taking them away restores `7beb592b4f18da4f703c2369128888d2ae3861754df06f9e9df2e26d375c0df2`. No migration.

KPI reports and product profitability (2026-12-25) add four paths under `/api/v1/report/kpi-reports` (choices, financial, EHS and global) and nine schemas; product profitability adds two paths under `/api/v1/report/product-profitability` and seven schemas; the hours worked add three paths under `/api/v1/ehs/hours` and six schemas; an injured person gains contractor, outcome and days, and the EHS rules gain the hours that injury rates are given for. Import with `bun scripts/import-ehs.ts EXPORT.json`, then `bun scripts/import-kpi-reports.ts EXPORT.json`. Together with raw material reconciliation and the expiry risk report the contract fingerprint is `7beb592b4f18da4f703c2369128888d2ae3861754df06f9e9df2e26d375c0df2`; taking them away restores `8cccb6e6f1073087bf70c90bdf099fcfb8454fec2059c24c687721f74a6554ff`. The server needs its migration `AddKpiReports`.

Raw material reconciliation (2026-12-25) adds three paths under `/api/v1/production-schedule` (recording, confirming and sending back), seven schemas, `rawMaterialReconciliations` and `rawMaterialsToReconcile` on a step's records and the procedure action 8. Import with `bun scripts/import-raw-material-reconciliation.ts EXPORT.json`. Together with the expiry risk report the contract fingerprint is `8cccb6e6f1073087bf70c90bdf099fcfb8454fec2059c24c687721f74a6554ff`; taking it away restores `2995156d68fe7e70b2ba86bdb7615b6f0fb331a398878b39627148eb8f936648`. The server needs its migration `AddRawMaterialReconciliations`.

The expiry risk report (2026-12-25) adds one path, `/api/v1/report/expiry-risk`, and nine schemas. Import with `bun scripts/import-expiry-risk.ts EXPORT.json`. The contract fingerprint is `2995156d68fe7e70b2ba86bdb7615b6f0fb331a398878b39627148eb8f936648`; taking them away restores `1ec10db837d2fcf08b5ef70f6c1ad293c6fe616b7858f4af67ea58a7dca37f98`. A branch that also changes the contract has to regenerate the fingerprint after both are joined.

EHS safety certificates (2026-12-25) add 5 paths under `/api/v1/ehs` (certificates, their choices and people, withdrawing, and own certificates), 5 schemas, three schemas of staff training they use, and the owner `TrainingRecord` of a file. Import with `bun scripts/import-ehs.ts EXPORT.json`. Together with goods from the group the contract fingerprint is `1ec10db837d2fcf08b5ef70f6c1ad293c6fe616b7858f4af67ea58a7dca37f98`; taking all of EHS away restores `9dffb1df915971c6b5fd49b691604415a3a81b18d774aca0b0c9ee97751e30eb`. HR's own training addresses stay written by hand in `shared/training/training-api.ts`. The server needs its migration `AddEhsCertificates`.

Goods from the group (2026-12-25) add four paths under `/api/v1/finance-ledger/companies/{companyId}/group-goods` (the batches bought from the group, the received batches that could be them, linking and undoing a link) and seven schemas. Import with `bun scripts/import-finance-ledger.ts EXPORT.json`. Together with EHS audits, regulations and licences the contract fingerprint is `3f0e7a65e0acccbe73f0940eced42176641b979b4a75767786f5c79d0ec56596`; taking them away restores `a6292c4ce01bc0e074b07c5082eff3bc4044de8041ae4647a7030410d588b8a4`. Deploy the backend and its `AddFinanceGroupGoods` migration first.

EHS regulations and licences (2026-12-25) add 18 paths under `/api/v1/ehs` (regulations with their checks, licences and permits with their terms, and the actions of both), 20 schemas, two EHS lists, two EHS rules, the regulation or licence behind an action, three owners of a file and two kinds of alert (211 and 212). Import with `bun scripts/import-ehs.ts EXPORT.json`. The contract fingerprint is `a6292c4ce01bc0e074b07c5082eff3bc4044de8041ae4647a7030410d588b8a4`; taking all of EHS away restores `9dffb1df915971c6b5fd49b691604415a3a81b18d774aca0b0c9ee97751e30eb`. The server needs its migration `AddEhsCompliance`.

EHS audits (2026-12-25) add 17 paths under `/api/v1/ehs` (audits with their closing, own audits, and the findings and actions of an audit), 12 schemas, the version of an answered question, what a checklist is used for, the rule about auditors, the kind of the record behind an action and three kinds of alert (208 to 210). Import with `bun scripts/import-ehs.ts EXPORT.json`. The contract fingerprint is `df58d6bcfaf8e282abbd1a12f413d4256dab0ee2c093cff10c6ddbcd6efc9979`; taking all of EHS away restores `9dffb1df915971c6b5fd49b691604415a3a81b18d774aca0b0c9ee97751e30eb`. The server needs its migration `AddEhsAudits`.

EHS checklists and inspections (2026-12-25) add 20 paths under `/api/v1/ehs` (checklists, inspections with their closing, own inspections, and the findings and actions of an inspection), 16 schemas, the inspections in the overview and three kinds of alert (205 to 207). Import with `bun scripts/import-ehs.ts EXPORT.json`. Together with daily work and credit the contract fingerprint is `edfae4468a16609b9d56d2bf6eaa1050ad8b4622f323b2cd243a144fb5d7a560`; taking all of EHS away restores `9dffb1df915971c6b5fd49b691604415a3a81b18d774aca0b0c9ee97751e30eb`. Adding a file that answers a question is written by hand in `report-api.ts`. One migration.

EHS closing and overview (2026-12-25) add 12 paths under `/api/v1/ehs` (ask to close, close, return, open again and cancel for incidents and for observations, and the overview with its records), four schemas and seven fields on a report. Import with `bun scripts/import-ehs.ts EXPORT.json`. The contract fingerprint is `efbad124ce435c87a84803aacc3704a701dbf43500047ff3e898a1693056fd27`; taking all of EHS away restores `5e747adb23c1e1462611d585a34d2597c2ab77dfea02576b222a514eb0cae7fd`. No migration.

EHS findings and actions (2026-12-25) add 15 paths under `/api/v1/ehs` (findings, actions, own actions and comments), 13 schemas and five kinds of alert (200 to 204). Import with `bun scripts/import-ehs.ts EXPORT.json`. The contract fingerprint is `306627f8e2b804314bb0fe620d95d80d9c579ba01b05da3f7c3bb6bc036a7e68`; taking all of EHS away restores `5e747adb23c1e1462611d585a34d2597c2ab77dfea02576b222a514eb0cae7fd`. Adding a file to a record or a comment and opening one are written by hand in `report-api.ts`.

EHS incidents and observations (2026-12-25) add 21 paths under `/api/v1/ehs` (reports with their people and history, own reports, and the choices for the forms) and 21 schemas. Import with `bun scripts/import-ehs.ts EXPORT.json`. The contract fingerprint is `9d37563af3738205a2ceb10850df0faa4a191677c515ab3f63b52d38ad570b35`.

EHS set-up (2026-12-25) adds six paths under `/api/v1/ehs` (the lists, the rules and the files) and seven schemas. Import with `bun scripts/import-ehs.ts EXPORT.json`. The contract fingerprint is `f5fa987d20e002a39b971aa496b4f387a7b12abdc9d05a20cd3b90f5228d9954`; taking it away restores `5e747adb23c1e1462611d585a34d2597c2ab77dfea02576b222a514eb0cae7fd`.

The four parts of the ledger below (supplier rebates to budgets) come in one release. Import with `bun scripts/import-finance-ledger.ts EXPORT.json`. The contract fingerprint is `5e747adb23c1e1462611d585a34d2597c2ab77dfea02576b222a514eb0cae7fd`; taking them away one by one, in that order, restores `c0fcda28cc1545536c592f95fb0eb908d1eae9a58b51b34bfd4f482df1719a46`. Deploy the backend and its `AddFinanceFundingRebatesBudgetsAndGroups` migration first.

Finance supplier rebates (2026-12-24) add 20 paths under `/api/v1/finance-ledger` (agreements with their purchases, late rebates, the comparison with the ledger, choices for the form, approving, rejecting and ending, recording a rebate, claims, credit notes and differences), 33 schemas, two uses of an account, four kinds of fact, one part of a cost and one readiness check.

Finance loans and trade credit (2026-12-24) add 73 paths under `/api/v1/finance-ledger` (loans, trade credits with their papers, guarantees, bank facilities, bank payments to approve, what is due, promises to banks, the comparison with the ledger and settings), 64 schemas, ten uses of an account, nine kinds of fact and two readiness checks.

Group companies (2026-12-24) add 35 paths under `/api/v1/finance-ledger` (`groups` and `companies/{companyId}/group-dealings`), 57 schemas, five account uses, nine kinds of fact and two readiness checks.

Finance cost centres and budgets (2026-12-24) add 31 paths under `/api/v1/finance-ledger` (cost centres, budgets with their versions, lines, sheet and decisions, moves, forecasts, the comparison with the ledger, budget rules and held money), 37 schemas, `costCentreId` on an entry line, an expense line and a bank cost, `needsCostCentre` on an account, three choices for the lines of an account and one readiness check (30).

The two parts of the ledger below (credit and collections, daily work) come in one release. Import with `bun scripts/import-finance-ledger.ts EXPORT.json`. The contract fingerprint is `9dffb1df915971c6b5fd49b691604415a3a81b18d774aca0b0c9ee97751e30eb`; taking them away in that order restores `5e747adb23c1e1462611d585a34d2597c2ab77dfea02576b222a514eb0cae7fd`. Deploy the backend and its `AddFinanceDailyWorkAndCredit` migration first.

Finance credit, collections and customer losses (2026-12-25) add 42 paths under `/api/v1/finance-ledger` (credit limits, the credit rule, releases, what finance says about one delivery, collections with notes, promises, reminders and customer statements, disputes, loss rates, expected losses, write-offs and what is paid after all), 58 schemas, three kinds of fact (140 to 142), three uses of an account (100 to 102) and two readiness checks (44, 45).

Finance daily work (2026-12-25) adds 14 paths under `/api/v1/finance-ledger` (areas of daily work and their switches, daily records and settling them, the nightly check and bringing a record in, payments to confirm with the bank accounts, and hours of batches with approve and reject), 23 schemas and four kinds of fact (20 to 23).

The seven parts of the ledger below (trace to settings) come in one release. Import with `bun scripts/import-finance-ledger.ts EXPORT.json`. The contract fingerprint is `c0fcda28cc1545536c592f95fb0eb908d1eae9a58b51b34bfd4f482df1719a46`; taking them away one by one restores `7dfbcd39ef0c1a4b7820dd611d8d0298bbb0f89c21ac38c3f28ddee247c99202`. Deploy the backend and its `AddFinanceTaxBankAndOperations` migration before this site.

Finance trace (2026-12-24) adds six paths under `/api/v1/finance-ledger` (where a trace starts, a trace, the batches and value of a recall, batch profit and its rows), all read-only, and 20 schemas.

Finance payroll (2026-12-24) adds 21 paths under `/api/v1/finance-ledger` (payrolls as totals, bringing in an ORYX run, uploading a sheet with its template, payroll setup with the smallest group, leave and end of service, payroll debts, and labour cost), 30 schemas, four kinds of fact (110 to 113), ten uses of an account (80 to 89), two readiness checks (38, 39) and two areas of open items (80, 81). Uploading a sheet is written by hand in `payroll-sheets-api.ts`.

Finance assets and leases (2026-12-24) add 64 paths under `/api/v1/finance-ledger` (asset classes and their rules, assets and what changes them, months of depreciation, the tax book, counts, reports, leases and what changes them, months of interest, and the rules for leases), 84 schemas, ten uses of an account, nine kinds of fact and two readiness checks.

Finance expenses (2026-12-24) add 70 paths under `/api/v1/finance-ledger` (own expenses, claims, receipts, staff advances and money given back, petty cash, service bills, prepaid costs, projects, travel allowances, types, settings and balances), 41 schemas, ten kinds of fact (100 to 109), five uses of an account (75 to 79), two readiness checks (36, 37) and one area of open items. Uploading and opening a receipt are written by hand in `expense-receipts-api.ts`.

Finance payments and bank (2026-12-24) add 55 paths under `/api/v1/finance-ledger` (what a company chooses about payments, the payment file of each bank account, receipts and transfers that wait for a second person, bank accounts, supplier bank details, choosing bills, holds, payment runs with their file and results, money received, transfers, statements, matching, agreeing with the bank and the cash position), their schemas, eight kinds of fact (60 to 67), four uses of an account (45 to 48) and two readiness checks (28 and 29).

Finance tax (2026-12-24) adds 24 paths under `/api/v1/finance-ledger` (tax codes with approve and reject, the tax of one line, tax documents, the report, its lines and their proofs, tax details of names, returns with preview, approve, reject and filing, payments, due days, income tax, and how tax treats each account), 49 schemas, ten uses of an account, one kind of fact and two readiness checks.

Finance settings (2026-12-24) add four paths and one read under `/api/v1/finance-ledger/companies/{companyId}/settings` (what a company decides for itself, asking for a change, its own close tasks, approve and reject), nine schemas, `signerId` on a close task and `ownMayApprove` on entries, rates, posting rules, production rates and reopenings.

Finance month close (2026-12-24) adds nine paths under `/api/v1/finance-ledger` (the months, one month with its tasks, signing, closing, asking for, approving and rejecting a reopening, revaluation, and opening a year and moving its profit), 14 schemas, five uses of an account and one kind of fact.

Finance stock value (2026-12-24) adds seven paths under `/api/v1/finance-ledger` (stock value, its batches, the cost and history of a batch, and production rates with approve and reject), 16 schemas, `stock` on an entry, the stock cost method on a company and its settings request, `rulesUpdated` on a pack preview, two kinds of fact and one readiness check. Import with `bun scripts/import-finance-ledger.ts EXPORT.json`. The contract fingerprint is `7dfbcd39ef0c1a4b7820dd611d8d0298bbb0f89c21ac38c3f28ddee247c99202`; removing them restores `523a7f12d76dc416dc7212061bc01f3bb131a04647d7b7a39b60bdc0fe10c10b`. Deploy the backend and its `AddFinanceStockValue` migration before this site.

Finance open items (2026-12-24) add eleven paths under `/api/v1/finance-ledger` (ageing, items and matches of customers and of suppliers, matching with a preview, undoing a match, and customers and suppliers), 17 schemas, `control` on an account, the name, document and due date on an entry line and its request, and one kind of fact. Import with `bun scripts/import-finance-ledger.ts EXPORT.json`. The contract fingerprint is `523a7f12d76dc416dc7212061bc01f3bb131a04647d7b7a39b60bdc0fe10c10b`; removing them restores `0c11f4c7f2367c6de785ee2cbfde3217daa3415d3984edcf6592996965bb41a5`. Deploy the backend and its `AddFinanceOpenItems` migration before this site.

Finance statements (2026-12-24) add four paths under `/api/v1/finance-ledger` (profit and loss, balance sheet, export and the lines of an account), eight schemas, `group` on an account, its create and edit requests and a pack account, `grouped` on a pack preview and one readiness check. Import with `bun scripts/import-finance-ledger.ts EXPORT.json`. The contract fingerprint is `0c11f4c7f2367c6de785ee2cbfde3217daa3415d3984edcf6592996965bb41a5`; removing them restores `440358a5d02ae7785a002c9d45adee2dc01c183f7cc498f6906c471f5ca1cb37`. Deploy the backend and its `AddFinanceStatementGroups` migration before this site.

Finance facts and posting rules (2026-12-24) add nine paths under `/api/v1/finance-ledger` (facts with retry and dismiss, kinds of fact, posting rules with approve and reject, the sample story and the reset of a practice company), eleven schemas, `rules` on a pack, `rulesAdded` on a pack preview, `source` on an entry and two readiness checks. Import with `bun scripts/import-finance-ledger.ts EXPORT.json`. The contract fingerprint is `440358a5d02ae7785a002c9d45adee2dc01c183f7cc498f6906c471f5ca1cb37`; removing them restores `f536c23e4d331ca152603694b87e29ac11b5b1e4cd59b6efd38a574600eda65b`. Deploy the backend and its `AddFinanceEvents` migration before this site.

Finance company setup (2026-12-24) adds five paths under `/api/v1/finance-ledger` (packs, a company's settings, pack preview, pack apply and readiness), eleven schemas, nine fields on `FinanceCompanyDto` and two on `CreateFinanceCompanyRequest`. Import with `bun scripts/import-finance-ledger.ts EXPORT.json`, which now replaces the ledger's own schemas. The contract fingerprint is `f536c23e4d331ca152603694b87e29ac11b5b1e4cd59b6efd38a574600eda65b`; removing them restores `88601c82f4c3a1e160e6c447e145ffa53cef56f19dee3ab427b0af69d76ea1dd`.

The finance ledger preview (2026-12-24) adds the sixteen `/api/v1/finance-ledger` paths (18 keys, listed in [finance-ledger.md](finance-ledger.md)) and their `DOMAIN.Entities.FinanceLedger` schemas, generated into their own `finance-ledger` domain. Import with `bun scripts/import-finance-ledger.ts EXPORT.json`, then regenerate and check. The contract fingerprint is `88601c82f4c3a1e160e6c447e145ffa53cef56f19dee3ab427b0af69d76ea1dd`; removing them restores `7e5dd26276c4c758d5fc933325d599a12b9980b02cb51618b6be152dc410af87`.

Returns, rework and customer transfers (2026-12-23) add the thirteen `/api/v1/finished-goods-exceptions` and three `/api/v1/customer-stock-transfers` paths, `PUT /api/v1/finished-goods-repackaging/{id}/complete`, their schemas, two repackaging sources, `exceptionCode`, `customerName`, `rework`, `repackedQuantity`, `completedAt` and `completionNotes` on a repackaging record, and `customerTransfers` on a recall. The keys are listed in the backend's `docs/returns-and-customer-transfers.md`. Import with `bun scripts/import-finished-goods-exceptions.ts EXPORT.json`, then regenerate and check. The contract fingerprint is `7e5dd26276c4c758d5fc933325d599a12b9980b02cb51618b6be152dc410af87`; removing them restores `d4da96264e99a6143cce3ddfb4b339f2ee0400d21472696fb8e7e00ceb2be01f`. Deploy the backend and its `AddFinishedGoodsExceptions` and `GrantFinishedGoodsExceptionKeys` migrations before this site.

Procurement Save only (2026-12-23) adds five `POST …/without-email` operations beside the ones that email a supplier, vendor or service provider: quotation request, proforma request, approved purchase order, store vendor quotation request and service proforma request. They reuse the existing bodies, so no schema is added. Import with `bun scripts/import-procurement-save-only.ts EXPORT.json`, then regenerate and check. The contract fingerprint is `d4da96264e99a6143cce3ddfb4b339f2ee0400d21472696fb8e7e00ceb2be01f`; removing them restores `15271933e1b3545caeb72ff838e04abfaf1665f5a7cef75f7322be75c83b91cd`. Deploy the backend before this site.

Product Costing Schedule (2026-12-22) adds `GET /api/v1/costing/product-costing-schedule` (`CanViewProductCostingSchedule`) with its four schemas. Import with `bun scripts/import-product-costing-schedule.ts EXPORT.json`, then regenerate and check. The contract fingerprint is `15271933e1b3545caeb72ff838e04abfaf1665f5a7cef75f7322be75c83b91cd`; removing them restores `3a05f26008e6795201c590ff68ed302c0700e41c79662e9e9c71d49cf96c33de`. Deploy the backend and its `GrantProductCostingScheduleKey` migration before this site.

Material Cost Schedule (2026-12-22) adds `GET /api/v1/costing/material-cost-schedule` (`CanViewMaterialCostSchedule`) with its three schemas, the `Local` value of `ConsignmentMode` and `local` on an invoice waiting to be costed. Import with `bun scripts/import-material-cost-schedule.ts EXPORT.json`, then regenerate and check. The contract fingerprint is `3a05f26008e6795201c590ff68ed302c0700e41c79662e9e9c71d49cf96c33de`; removing them restores `1981fd8ed35217c307b4ca56825f83a189403d0a5e771754b78a4dd42c20a2af`. Deploy the backend and its `GrantMaterialCostScheduleKey` migration before this site.

Credit notes (2026-12-22) add the six `/api/v1/costing/credit-notes` paths (`CanViewCreditNotes`, `CanCreateCreditNote`, `CanApproveCreditNote`, `CanRejectCreditNote`, `CanCancelCreditNote`) and their schemas. Import with `bun scripts/import-credit-notes.ts EXPORT.json`, then regenerate and check. The contract fingerprint is `1981fd8ed35217c307b4ca56825f83a189403d0a5e771754b78a4dd42c20a2af`; removing them restores `0d6406ad60ee339747f0e480fca4c96087bc1c8e9e9ce8680179dc42825a9766`. Deploy the backend and its `AddCreditNotes` and `GrantCreditNoteKeys` migrations before this site.

Landed costs (2026-12-22) add the eight `/api/v1/costing/landed-costs`, `material-batch-costs` and `free-zones-rates` paths (`CanViewLandedCosts`, `CanPostLandedCost`, `CanPostLandedCostTopUp`, `CanCancelLandedCost`, `CanViewMaterialBatchCosts`, `CanSetFreeZonesRate`), their `DOMAIN.Entities.Costing` schemas, and optional `addedAt` and `isTopUp` on billing sheet charges. Import with `bun scripts/import-landed-costs.ts EXPORT.json`, then regenerate and check. The contract fingerprint is `0d6406ad60ee339747f0e480fca4c96087bc1c8e9e9ce8680179dc42825a9766`; removing them restores `772240efd1cf65bee403569c36337b4b190ae59acf9bb8343983ae9fe7f40e3d`. Apply the backend migrations `AddLandedCosts` and `GrantLandedCostKeys` before activating this release.

The receiving product's ATRs in a procedure copy (2026-12-22) add `GET /api/v1/product/{productId}/procedure-atr-matches` and `POST /api/v1/product/{productId}/procedure-atr-requests` (any key that adds, edits or deletes the product's procedure), their three `DOMAIN.Entities.Routes` schemas and notification kind 37. Import with `bun scripts/import-procedure-atrs.ts EXPORT.json`, then regenerate and check. The contract fingerprint is `772240efd1cf65bee403569c36337b4b190ae59acf9bb8343983ae9fe7f40e3d`; removing them restores `5acd6af5954bd63846a97cfcfb7a78fb729e8c9fbf4945ac88f35c1154dcef12`. No migration. Deploy the backend first: it refuses a copied procedure that still holds another product's ATR. See [products](products-migration.md#procedure).

The signers on printed documents and the customer invoice report (2026-12-22) add an optional `signers` list to twelve reads and `GET report/customer-invoices` (`CanViewCustomerInvoicesReport`). Import with `bun scripts/import-printed-document-signers.ts EXPORT.json`. The contract fingerprint is `5acd6af5954bd63846a97cfcfb7a78fb729e8c9fbf4945ac88f35c1154dcef12`; removing them restores `e35f84bc7a8149f0ded5122cf6dc5b64030bac33d590355c836bc70d24eb6b30`. Deploy the backend and its `GrantCustomerInvoicesReportKey` migration first.

The PFI and invoice details (2026-12-22) add optional fields to the customer order reads: `packsPerShipper` on each product, `paymentTerms`, `pfiSigners` and `invoiceSigners` on the detail, `signers` on its packing lists, `customerEmail` on the summary, and `signature` on R&D signatures, with the `DocumentSignerDto` and `DocumentSignerRole` schemas. No paths or permissions change. Import with `bun scripts/import-commercial-document-signers.ts EXPORT.json`, then regenerate and check. Digest `e35f84bc7a8149f0ded5122cf6dc5b64030bac33d590355c836bc70d24eb6b30`; removing only these additions restores `c3eee5b00efb1d7a9cb2b0a0235a660b04f3f6761153bc0b5cc356f700343237`. Deploy the backend first.

The finished goods dashboard (2026-12-22) adds `GET /api/v1/report/finished-goods-dashboard` (`CanViewFgtnDashboard`) and `GET /api/v1/report/finished-goods-transfers-by-department` (`CanViewFinishedGoodsTransferByDepartmentReport`) with their ten schemas, and an optional `batchId` on `GET /api/v1/warehouse/bincardinformation/{productId}/product` (`CanViewApprovedProducts`). Import with `bun scripts/import-finished-goods-dashboard.ts EXPORT.json`, then regenerate and check. Digest `c3eee5b00efb1d7a9cb2b0a0235a660b04f3f6761153bc0b5cc356f700343237`; removing only these additions restores `ffd6aadaad3cb29db70ac2d021c2c8b116fe3473eb39ea489a8df29c1a3913c4`. Deploy the backend first.

The batch filter (2026-12-21) adds `batchManufacturingRecordId` to `GET /api/v1/qa/analytical-tests`, so a finished worksheet can find the bulk test of its batch. Digest `ffd6aadaad3cb29db70ac2d021c2c8b116fe3473eb39ea489a8df29c1a3913c4`; removing the parameter restores `088aaa372145593c331d78175cfd4f16cb0ba55a30265d4e0d7d6abc4142fa57`.

Repackaging and document approval (2026-12-21) add `GET /api/v1/finished-goods-repackaging` and `/{id}` (`CanViewFinishedGoodsRepackaging`), `PUT /api/v1/production-schedule/finished-goods-transfer-note/{id}/return` (`CanReturnFgtn`), `POST /api/v1/commercial-transactions/{id}/recost`, the `productDepartmentId` and `returned` filters on the transfer note read, `departmentId` on the recall list, eleven schemas, two transaction statuses, and optional fields on transfer notes, receipts, packing lists, extra packing requests, loading and commercial transactions. Two parts are replaced: `send-pfi` takes `SendCommercialTransactionPfiRequest`, and `ApproveTransferNoteRequest` takes `noLabel` in place of `quarantined` and `rejected`. Import with `bun scripts/import-repackaging.ts EXPORT.json`, then regenerate and check. Digest `088aaa372145593c331d78175cfd4f16cb0ba55a30265d4e0d7d6abc4142fa57`; reversing only these changes restores `2ebb09c6…2581`. Deploy the backend with `AddFinishedGoodsRepackagingAndDocumentApproval` first. See [finished goods](finished-goods.md) and [costing](costing.md).

Customer packing lists and shipping (2026-12-20) add `GET /api/v1/production-orders/allocate/requests` (`CanGeneratePackingList`; `packingListId` counts an edited list's own packs back in), the thirteen `/api/v1/shipping` operations (ready for loading, loading supervisors, loading records, waybills, dispatch, POD and batch substitutions) with their 29 schemas, `customerId` and `departmentId` on the packing list read, the department, request, date, notes and submit fields on `AllocateProductionOrderRequest`, the department, request, date, notes, submitted, total packs and transaction code on `AllocateProductionOrderDto`, and the packing list edit operation's new description. Import with `bun scripts/import-fg-packing-and-shipping.ts EXPORT.json`, then regenerate and check. Digest `2ebb09c6e5ada722fdb3cdeebaaf14a403a0388dc6e5dc280ba66f9b138b2581`; removing only these additions restores `9ff2e3fa…3c7d`. Deploy the backend with `AddCustomerPackingListDraftsAndDepartments` and `AddFinishedGoodsShipping` first. See [finished goods warehouse](finished-goods-warehouse.md).

Price-list return at approval (2026-12-19) adds `POST /api/v1/costing/price-lists/{id}/return` (`CanReturnCostingPriceListApproval`) with its `ReturnCostingPriceListRequest`, and `canReturnFromApproval` on `CostingPriceListDetailDto`. Import with `bun scripts/import-price-list-approval-return.ts EXPORT.json`, then regenerate and check. Digest `5b5c9822fa8fd8790c5a74c8d1c542a6aac8b41b6ba11d3492ceae6570690c46`; removing only these additions restores `8a6e9f58…bb6f`. Apply the backend migration `GrantReturnCostingPriceListApproval` first. See [costing](costing.md).

FGTN receipt (2026-12-20) adds `PUT /api/v1/production-schedule/finished-goods-transfer-note/{id}/receipt` (Adjust, `CanAdjustFgtnReceipt`), its `AdjustTransferNoteReceiptRequest` and `FinishedGoodsReceiptAdjustmentDto`. It also adds optional fields: the physical count, quarantined, damaged and rejected packs, receiver, department and adjustments on `FinishedGoodsTransferNoteDto`; `quarantinedAtReceipt` on `ApprovedProductStockDto`; and the count and dispositions on `ApproveTransferNoteRequest`. Import with `bun scripts/import-fgtn-receipt.ts EXPORT.json`, then regenerate and check. Digest `9ff2e3fabbf5c93a7e68f5c93c515b6d700d05772b6926a926086356633e3c7d`; removing only these additions restores `07e05d21…834b`. Deploy the backend with `AddFinishedGoodsReceiptDispositions` first. See [finished goods warehouse](finished-goods-warehouse.md).

CRM quotations (2026-12-20) add seven `/api/v1/crm` paths: `quotations` (list, create), `quotations/{id}` (get, edit, delete), `quotations/{id}/copy`, `quotations/{id}/hold`, `quotations/{id}/release`, `production-orders` (company-wide, CRM) and `production-orders/my-department` (Production Planning). They also add the eleven `DOMAIN.Entities.Customers.Crm…` schemas and their page. Import with `bun scripts/import-crm-quotations.ts EXPORT.json`, then regenerate and check. Digest `07e05d2187c2d9c8796df7d9cb6a8bf2261c205002310df4ba78d7b991a5834b`; removing only these additions restores `7f8ecb8e…7a91`. Deploy the backend with `CrmQuotationsAndProductionOrders` first. See [CRM](crm.md).

Commercial documents (2026-12-20) add seven operations on `/api/v1/commercial-transactions`: `{id}/pfi`, `{id}/invoice`, `{id}/send-pfi`, `{id}/customer-po`, `{id}/approve`, `{id}/reject` and `customer-orders`. They also add four request schemas, the statuses Documented to Approved, optional PFI, invoice, PO, approval and attachment fields on the transaction DTOs, `lineId` on `CommercialLineDto`, and `approvedByName` on the price-list summary and detail. Import with `bun scripts/import-commercial-documents.ts EXPORT.json`, then regenerate and check. Digest `7f8ecb8e63bd71a858beb547209799e669813ade0092bf1e66fdb8a890a27a91`; removing only these additions restores `33d472b5…04ae`. Deploy the backend with `AddCommercialTransactionCustomerOrders` first. See [costing](costing.md).

Commercial transactions (2026-12-20) add seven operations on six `/api/v1/commercial-transactions` paths (pending customers, pending packing lists, preview, create, list, detail, cancel), their sixteen `DOMAIN.Entities.CommercialTransactions` schemas and the optional `code` (PL Ref) on `AllocateProductionOrderDto`. Import with `bun scripts/import-commercial-transactions.ts EXPORT.json`, then regenerate and check. Digest `33d472b5910fbe38fd3fb1af46df744a032682e91c6f3d86232a02a10c2a04ae`; removing only these additions restores `3338cb5c…1be6`. Deploy the backend with `AddCommercialTransactions` first. See [costing](costing.md).

Consolidated Price List Master (2026-12-20) adds optional `departmentId` on `GET /api/v1/costing/price-lists/products`, optional `departmentId` and `division` on `GET /api/v1/costing/price-lists/{id}/lines`, department and division on `CostingPackingOptionDto` and `CostingPriceListLineDto`, and `hasDivisionHistory` and `openDivisionRevisionId` on `CostingPriceListPageDto`. Division on revisions is now null for the master; the schema is unchanged. Import with `bun scripts/import-consolidated-price-list.ts EXPORT.json`, then regenerate and check. Digest `3338cb5c1c7d58ba0dcbe193c9ac8a2a966cf092e3e3893f74d00d76c7261be6`; removing only these additions restores `5b5c9822…0c46`. Deploy the backend with `AddConsolidatedPriceListMaster` first. See [costing](costing.md).

COA formula revisions (2026-12-18) add no paths: the `CoaPendingFormulaRevisionDto` schema, and `outputsRevision` and `pendingRevision` on `CoaReportingFieldDto`. Import with `bun scripts/import-coa-formula-revisions.ts EXPORT.json`, then regenerate and check. Digest `8a6e9f58b19afcdce50e8d7b3ccac453957e94231ed43e496655177f4d75bb6f`; removing only these additions restores `c5eed9a4…0d8f`. No migration.

COA output choices (2026-12-17) add no paths: the `CoaOutputChoiceDto`, `CoaOutputChoiceRequest`, `CoaOutputOptionDto` and `CoaUnitConversion` schemas, `outputs`, `outputsError` and `outputChoice` on `CoaReportingFieldDto`, `outputs` on `SaveCoaReportingRequest`, and `coaOutputChoice` on `FormResponseDto`. Import with `bun scripts/import-coa-output-choices.ts EXPORT.json`, then regenerate and check. Digest `c5eed9a4e470f7fa6339e13501d6a153c9254e243e9586ae4aa4e66890930d8f`; removing only these additions restores `a8ca0d17…5bab`. Deploy the backend with `AddSpecificationCoaOutputs` first. See [COA reported tests](coa-reported-tests.md#formula-outputs-on-the-certificate).

Packing investigations add four typed production operations under `/api/v1/production-schedule/packing-deviations` and two schemas. Pending certificates add three worksheet return operations under `/api/v1/pending-certificates`. Import the metadata export with `bun scripts/import-packing-deviations.ts EXPORT.json`, run `bun run api:generate` and `bun run api:check`. The contract digest is `a8ca0d17444eed9d131b502a79f6ea170a33354f210f2dda712972bed0ac5bab`; removing only these additions restores `caefdeca…93c2`. Apply the [packing migrations and QA permissions](final-packing-yield.md) before enabling this version.

Packing list revisions (2026-12-15) add `POST /api/v1/finished-goods/allocations/{id}/revise`
(`CanReviseFinishedGoodsPackingList`) and optional cancellation and revision fields on `AllocateProductionOrderDto`.
Import with `bun scripts/import-packing-list-revisions.ts EXPORT.json`, then regenerate and check. Digest
`b8274c40713cc0f88dc1b39f1bfc1d4a4340530e2acaba460807e4eb8ad018b3`; removing only these additions restores
`6d453c49…37c7`. The backend migration `AddPackingListRevisions` adds columns only. See [finished goods](finished-goods.md).

Department production orders (2026-12-15) add the five `/api/v1/department-production-orders` operations (sources,
preview and generate under `ConvertCustomerQuotation`; list and detail under `CanViewOrder`) with their
`DepartmentProductionOrder*` and `DepartmentOrder*` schemas, and `POST /api/v1/production-schedule/batch-plan`
(`CanCreateProductSchedule`) with its three `ScheduleBatchPlan` schemas. Import with
`bun scripts/import-fg-customer-orders.ts EXPORT.json`, then regenerate and check. Digest `6d453c49aa75a733027affd614d0568beab2cc7f5e008030d47038489d6b37c7`; removing only these
additions restores `372e4adb…9367`. The backend migration `AddDepartmentProductionOrders` adds two tables.

The requester approval read adds `GET /api/v1/approval/requests/{modelType}/{modelId}/routing` and its response schema.
The typed contract digest is `caefdeca776ebf9a3c5afd00689b9b9e538e384321bab8b2b95b2b66261293c2`.
Removing the operation and schema restores `3a04b775cfecf54fc1b5cd92eb3a174a71d0a7b76067b1ad8a4c8fb019677f7a`.

Approval routing adds notification kind 36 for private in-app confirmations of the current approver. The typed contract digest is
`3a04b775cfecf54fc1b5cd92eb3a174a71d0a7b76067b1ad8a4c8fb019677f7a`. Removing that kind restores
`2b527c3bf1f89b3b63847274386b2fbf246a0499b8fce5d0d64daed6db8a2149`.

Costing adds typed operations to delete a price-list revision and prepare a
correction under its existing revision number. The detail response includes
optional links to the parent revision and any open correction. The typed
contract fingerprint is `fb0ce784ad19821d25c1a5eea1ee13c18c64f95f28bc5b4513548cac7e30af3d`.
Apply the backend's `AddCostingPriceListCorrections` migration before activating
this feature.

Product test formula selection adds the optional `chemicalArdId` and
`worksheetFormulaDefinitions` properties to `AnalyticalTestRequestDto`.
Regenerate with `bun run api:generate` and verify with `bun run api:check`.
Reviewed fingerprint `9e35c3c31fa9ac0728d4e93cff4552045ee14c3baebbd04194ebaf6adb63c39c`. Apply the companion backend's
`CaptureProductTestFormulaSelections` migration before desktop rollout.

Stock lot AR numbers (2026-12-01) add free and reserved lots to the production
schedule material-stock rows, lot references to the incoming stock pipeline, and
`arNumber` to upcoming issue lots, requisition substitute previews, stock
adjustment detail lines and stock discrepancy records. The existing stock-by-batch
search parameter filters by batch or AR number. Import
these properties and the shared lot schema with
`bun scripts/import-stock-lot-ar-numbers.ts EXPORT.json`, then regenerate and check.
The typed digest is
`96452611445a5f74d20601a2c42b452addad79b93be595331daf91a5bfb9df46`.
Removing the adjustment and discrepancy properties reproduces `17968747…af94`.
Removing the new properties and lot schema reproduces `8b9bf25c…e111e`.

Packing style history adds two typed product history reads and the edit reason
and expected revision on packing style saves. Import the metadata-only backend
export with `bun scripts/import-packing-style-history.ts EXPORT.json`, then
regenerate and check. Apply the companion backend migrations before activating
this desktop release. The reviewed source digest is
`8b9bf25c37b848ce87b91867518a1361c6b6b2c5043d2e5fcf6f0ab1576e111e`. Removing these additions reproduces
`4e8382b95b2b1e63c874b8e43cfb107969bddbd7fa5074d276fbe9bb38b3e116`.

Material sampling id (2026-11-27) adds only the optional `id` on `MaterialSamplingDto`, which names the material test when the GRN test page opens formula repair. Import with `bun scripts/import-material-sampling-id.ts EXPORT.json`, then regenerate and check. Digest `2b5e639f83a018ec5f37af5b3142cd804eb1cbd9a657bd129dbe24ab69fe1e4b`; removing only this field restores `0e720b0d…a2ad142`. Deploy the backend with kumateck/oryx-backend#2001 first.
Material COA reported tests (2026-11-27) add only GET/PUT `/api/v1/material-specifications/{id}/coa-reporting/{analysisType}` (tag `MaterialSpecification`, analytical domain); its schemas are the product path's. Import with `bun scripts/import-material-coa-reported-tests.ts EXPORT.json`, then regenerate and check. Digest `26bbe4f6f2ab2f33a50693297e280f8eeab0c969abe1199be90811133e4b5f15`; removing only this path restores `0e720b0d…a2ad142`. Deploy the backend with `AddMaterialCoaReportedTests` and `GrantMaterialCoaReportedTestKeys` first.

COA reported tests (2026-11-27) add GET/PUT `/api/v1/product-specifications/{id}/coa-reporting/{analysisType}` (tag `ProductSpecification`, analytical domain), four owned `DOMAIN.Entities.Forms` schemas, optional `reportOnCoa` on `FormFieldDto` and the template field create/update requests, and optional `coaHiddenFieldIds` on `ResponseDetailDto`. Import with `bun scripts/import-coa-reported-tests.ts EXPORT.json`, then regenerate and check. Digest `0e720b0d14b7eaad942d0b6498811849e8048e96a5175861c9f578db4a2ad142`; removing only these additions restores `d4e3613c…5abe`. Deploy the backend with `AddCoaReportedTests` and `GrantProductCoaReportedTestKeys` first.

Combined QC release (2026-11-27): structured STP revisions with STP test links, the specification microbial template and microbial testing, imported in that order. Combined digest `d4e3613c13eac5db34e18c33c544e858c842696227c5fef0ff708f149e415abe`; removing only the microbial testing additions gives `a4c38356…af05`; removing all three restores `8c11b59e…6961`.

STP Word export, print and specification links (2026-11-27) add `GET /api/v1/stp-revisions/{id}/docx` and `/print`, the optional `approvedFileSha256` on the revision, and four `/api/v1/stp-test-links` operations (tag `StpTestLink`, analytical domain) with their four schemas. The Word file is downloaded through a handwritten blob mutation. Import with `bun scripts/import-stp-files-and-links.ts EXPORT.json`. This and the STP revisions contract below were never released apart: the combined digest `8ce338f56b5559b27540ecb697c6978780203289e7a88309ce75d1fa94d413cc` replaces `0d823c6d…b46d` in the release policy, and removing every STP path and schema restores `8c11b59e…6961`. Deploy the backend with `AddStpRevisions` and `AddStpRevisionFilesAndTestLinks` first.

Structured STP revisions (2026-11-27) add eight `/api/v1/stp-revisions` paths (eleven operations, analytical domain, tag `StpRevision`) and the 26 `DOMAIN.Entities.StpRevisions.*` schemas. The multipart import is called through a handwritten `injectEndpoints` mutation (`shared/stp-content/stp-revision-api.ts`); the generated one would send the file as JSON. Import with `bun scripts/import-stp-revisions.ts EXPORT.json`, then generate and check. Digest `0d823c6de406b80209239ed39df9e0d3cf88d60f034e9ef9a06e0fe8f632b46d`; removing only these additions restores `8c11b59e…6961`. Deploy the backend and its `AddStpRevisions` migration first. See [STP revisions](stp-revisions.md).
Microbial testing (2026-11-27) adds QuestionType 15–20 (Organism, Dilution, Incubation, ColonyCount, CfuCalculation, GrowthObservation), GET/PUT `/api/v1/material-specifications/{id}/microbial-limits` and `/api/v1/product-specifications/{id}/microbial-limits`, and six owned `DOMAIN.Entities.Forms` limit schemas. Import with `bun scripts/import-microbial-testing.ts EXPORT.json`, then regenerate and check. Reviewed digest `e56fcfcf76c7d93317c89e5254074a651a280ffcff854889981a950054f0a541`; removing only these additions restores `2a51d78c…512c`. Deploy the backend with `AddSpecificationMicrobialLimits` and `GrantSpecificationMicrobialLimitKeys` first. See [specification microbial template](specification-microbial-template.md).

Specification microbial template (2026-11-27) adds only the optional `microbialFormId` on the material and product specification create/update requests, and `microbialFormId` / `microbialForm` on their DTOs and entity schemas. Import with `bun scripts/import-specification-microbial-template.ts EXPORT.json`, then regenerate and check. Reviewed digest `2a51d78c12af56469a8ac8f2a0fba067db4f30041e7e577f520ba4114a58512c`; removing only these fields restores `8c11b59e…6961`. Deploy the backend and its `AddSpecificationMicrobialTemplate` migration first. See [specification microbial template](specification-microbial-template.md).

Pending certificate edits and requests add typed product, raw material and packaging actions with versioned certificate fields. Import with `bun scripts/import-pending-certificate-changes.ts EXPORT.json`, then regenerate and check. The reviewed combined digest is `f98896c0e66ab885fdcaf8049301dad3bb0476ed46f26e85566e97474ba0b643`. Deploy both companion backend workflows and their migrations before activating this desktop release.

Vendor-list drafts add typed save and submit operations, draft versions and options for unmapped suppliers and manufacturers. Import with `bun scripts/import-vendor-list-drafts.ts EXPORT.json`, then regenerate and check. Reviewed fingerprint `c52621b3f8d8ebc6c969be4afd1cbe0719e95a9712d0beea3283166b7a473757`. Apply the companion backend migrations before activating the UI.

Combined frontend contract: `a9df0b96e20cea76d95d5e1f35b1bf01db171111c879c35ea17dff1ecc141f86` adds the two density DELETE endpoints to the reviewed queue/pending-COA contract. Removing only those endpoints restores `ac2f9bb8…4d49`.

Density clearing adds only two kind-specific material density DELETE endpoints. Import with `bun scripts/import-clear-density.ts EXPORT.json`. Digest `c0e8c054c821a04e2e8fba72260a09bbaac721eebe81999654944c72c2655f67` preserves predecessor `0ea14c2c…4382`. Deploy the backend audit migration first; see [density clearing](material-density-clearing.md).

Combined queue/pending-COA review: source digest `ac2f9bb848dbf7bfac8288eed035c43d3c15f1a7a35d699818b33169e48d4d49` preserves both independently reviewed contracts. Removing queue additions restores `0ea14c2c…4382`; removing pending-COA additions restores `c0869629…65b3`.

Warehouse queue visibility (2026-11-24) adds raw/packaging stock-issue queue GETs, the owned queue DTO and optional COA subject/status fields. Import with `bun scripts/import-warehouse-visibility.ts EXPORT.json`. Reviewed digest `c086962947f8bd43225d8a487f07ffd7c0afc150b4b65964e408fc39410465b3`; removing these additions reproduces `6fd6d54f…0150`. See [queue visibility](warehouse-queue-visibility.md).

Product assay COA reporting (2026-11-24) adds GET/PUT `/api/v1/product-specifications/{id}/assay-reporting`, six owned DTO schemas and optional `coaReportedResults` / `coaReportingError` on FormResponseDto. Import with `bun scripts/import-assay-reporting.ts EXPORT.json`, then regenerate and check. Reviewed source digest `6fd6d54f02a89cf876f59bdb801e585884b0d6b3c02e65e1bf7d0122f0290150`; removing only these additions restores `1d528fdc…091a8`. Deploy the companion schema/grant migrations first. See [product assay COA reporting](product-assay-coa-reporting.md).

Issued register (2026-11-20) adds the optional `departmentId`, `productId`, `issuedFrom` and `issuedTo` queries on `GET issued-bmrs`, and `GET issued-bmrs/register` (key `CanPrintIssuedBmrRecords`) with `IssuedBmrRegister` and `IssuedBmrProductTotal`. Import with `bun scripts/import-issued-register.ts EXPORT.json`. Reviewed digest `6fb1587bcddbb7f4765ec5903a49a185a15794d6a0dbf2bbb7d1f1c7d183b520`; removing these additions reproduces `a49aa7b1…860e`.

Substitute reasons (2026-11-20) add the optional `substituteUnavailableReason` to `ProductionScheduleProcurementDto`, `ProductionScheduleProcurementPackageDto` and `ForecastMaterialDto`. Import with `bun scripts/import-substitute-reasons.ts EXPORT.json`. Reviewed digest `a49aa7b16b9748debe24ac90081168a61c465fce5087be12c18bdf8b5034860e`; removing it reproduces `c38ebab2…d79b`.

Approved vendor list (2026-11-19) adds nine typed operations under `/api/v1/approved-vendor-list` (procurement domain): list, read, print, options, mappings, eligibility, create, revise and correct. It also adds the `DOMAIN.Entities.ApprovedVendorLists.*` schemas and the `DOMAIN.Entities.Reviews.DocumentReviewStatus` enum. Import with `bun scripts/import-approved-vendor-list.ts EXPORT.json`, then generate and check. Typed digest `c38ebab2b55ea78797f4e8b971fe86e98b0253b0473f256ceba80fef5e34d79b`; removing only these additions reproduces `08c2823c…a69ad231`. Deploy the backend and its `AddApprovedVendorLists` and `GrantApprovedVendorEligibility` migrations first. See [approved vendor list](approved-vendor-list.md).

Cross-store units and substitutes (2026-11-19) add the optional `uomId` query and `uoM` row field on `material/{id}/stock/across-warehouses`, optional `isSubstitute` / `substituteFor` on `ForecastMaterialDto`, and the optional `StartProductionRequest` body (`materialChoices`) on `production-schedule/activity/start/{id}` with its two schemas. Import with `bun scripts/import-stock-units-substitutes.ts EXPORT.json`. Reviewed digest `08c2823c661cab08eb9f3106b2e859eec2799b52a4bec5a55c46a4c1a69ad231`; removing only these additions reproduces `131197bf…0281`. Deploy the backend (with `GrantPrintProductCertificateOfAnalysis`) first.

Transfer rejection reasons (2026-11-19) add the reject PUT's required `{ reason }` body and its request DTO, optional `supplierQuantity`, `supplierUoM`, `rejectionReason`, `rejectedAt` and `rejectedBy` on `DepartmentStockTransferDto`, and the optional `uomId` query on department-stock. Import with `bun scripts/import-transfer-rejection.ts EXPORT.json` (export with `dotnet run --project API -- --export-openapi FILE` in the backend), then generate/check. Reviewed digest `131197bfcb2cebd380f15e839d01f8326f7c403c175e234de342e67a176a0281`; removing only these additions reproduces `5125e67f…19bc1`. Deploy the backend and `AddStockTransferRejectionReason` first.

Production material request follow-ups add only two typed rejection POST operations and two optional shelf display fields. Import with `bun scripts/import-production-material-followups.ts EXPORT.json`, then generate/check. Reviewed digest `ba3863c627fb90398277863658833e9876b26678c7f1c8c7a4527cdde854c12a`. Deploy the companion backend migration before activation. See [request follow-ups](production-material-request-followups.md). Merged on top of operation departments and test corrections (2026-11-19): combined digest `5125e67ffa628c1514db817e9006369e43e105c9ddf2efca7daa58a531f19bc1`; removing only these follow-ups reproduces `dfc02620…198b`.

The combined correction/density/reservation contract now has digest `aa0c7ce5baebd3ef474598cf8ebf10520dc44f08aa7eb9f19b22e2c137ace5af`; removing only correction paths and DTOs reproduces the merged density/reservation digest `e9f0e683…dcaa`. Both prior additive reviews remain checked.

Pre-COA correction return (2026-11-18) adds three variant paths (GET history / POST return) and three owned DTOs in the forms domain. Import with `bun scripts/import-test-corrections.ts EXPORT.json`, then generate/check. Reviewed digest `5ce396f4d012f7917141faab404d23f5bbc97f7e70a3aba1f690e0f5ea5d8e15`; removing only these additions reproduces the reserved-stock digest `492bb17c…1d4`. Apply `AddTestCorrectionReturns` and assign the new variant return/history permissions before use. See [test corrections](test-correction-return.md).

Unstart reservation release (2026-11-18) adds four material-scoped operations in the materials domain and four owned DTO schemas. Import with `bun scripts/import-unstart-reservations.ts EXPORT.json`, then generate/check. Reviewed source digest `492bb17cb7c98b859259ae356d670a091c1045483600bdf2e4137e79751bc1d4`; deploy the companion backend migration first. See [reserved stock and Unstart release](reserved-stock-and-unstart-release.md).

Template repair and QC/packaging follow-ups (2026-11-18) add four `/api/v1/template-repairs` operations and three variant-specific `/api/v1/test-field-reassignments` operations to the forms domain. Additive fields expose product test date/actor, the response's final approver/time, and independent packaging substitute quantities. Import only these with `bun scripts/import-template-repairs.ts EXPORT.json`, then regenerate/check. Reviewed typed digest `372d3b48c762718b8989a817286410bd1a76b4846e69f024696f3ea9ce8b6e00`; stripping exactly these additions reproduces `7a00169a…20d6`. Apply `AddTemplateRepairs` and `AddPackagingSubstituteQuantities` and deploy the companion backend before activation. New repair permissions are explicitly assigned, with no automatic grants. See [repair and QC follow-ups](template-repair-and-qc-follow-ups.md).

Specification printing adds three read operations under `/api/v1/specification-print`
for raw material, packaging material, and product specifications. The print preview
uses the recorded specification revisions and requires the corresponding export
permission. Deploy the backend and its `GrantSpecificationPrintPermissions` data
migration before the frontend. The typed contract digest is
`b25205abc57a22c778b7d1d54adde27e529a30a149a9d2c2c287a53e6af7d755`.

QC worksheet progress (2026-11-12) adds the optional nullable UUID fields
`worksheetResponseId` and `worksheetFormId` to the existing material batch
worksheet details response. These identify the worksheet for the current sample.
The reviewed typed contract has digest `607760d98226801bff574edf1f8009307a230d2237f85a9126c8043e3af5511f`.
Removing only those two fields reproduces `7fbbda4c84600f4344f97f286f092d2635854986928fac39f61bf9376e75a2cc`.
The legacy release policy retains its prior fingerprints and includes this source contract.

Draft migration material linking (2026-11-09) adds typed GET/POST at
`/api/v1/stock-migrations/{id}/material-links/{kind}` and three owned
`DOMAIN.Entities.Materials.StockMigrations.*MaterialLink*` DTOs. Import only these
from the companion backend metadata export using
`bun scripts/import-migration-material-links.ts EXPORT.json`, then regenerate and
run `bun run api:check`. Typed digest
`bca17eb640a0223896ecc0fe8cee0e29d33ebd2d76221c369bda34b54e6a9b58`;
removing only these additions reproduces `4cd376b6…64c`. The contract regression
retains prior approved contracts. Deploy the backend first; no database migration
is needed. See [draft linking](migration-material-links.md).

White Placebo preparation (2026-11-06) adds seven typed operations across six
`/api/v1/white-placebo` paths in the materials domain, their owned
`DOMAIN.Entities.Materials.WhitePlacebo.*` schemas, optional `isWhitePlacebo` on
Material/MaterialDto/MaterialWithWarehouseStockDto and optional
`whitePlaceboPreparationId` on RequisitionDto. Import only those with
`bun scripts/import-white-placebo.ts EXPORT.json`, then regenerate/check. Typed
digest `5211b900a46aff5d1ece7c3e4f73c8ef9ae3127969ffb0945bfca034d3aefe35`;
removing exactly those additions reproduces `7598763c…6414`. The companion
`AddWhitePlaceboPreparation` migration must precede activation. See
[White Placebo preparation](white-placebo.md).

The 2026-11-05 merged forecast, migration batch-number correction and manual
top-up contracts have typed digest
`ba9b4556768dbaf418600e907610ec613e52b3e6a89aadc2bd675c367f503f75`.
The contract regression removes exactly those three documented additions to
reproduce the approved reservation-repair baseline `fa46de38…d238`, then checks
the earlier baselines and rejection cases. The legacy release policy retains
each individual approval and adds this combined import. This source review does
not deploy the backend or apply migrations.

Production material forecast (2026-11-05) adds one typed read,
`GET /api/v1/report/production-material-forecast?year=&month=`, in the reports
domain, guarded by `CanViewProductionScheduleMaterialForecast`. Import only it and
its `DOMAIN.Entities.Reports.ProductionMaterialForecast*` schemas using
`bun scripts/import-production-material-forecast.ts EXPORT.json`, then
regenerate/check. Reviewed digest
`f36fcd3ae72f006f627a654bdb9020a697fbc5977577308ad5cef9570daf810f`; removing
exactly that path and its schemas gives the reservation-repair digest
`fa46de38…d238`. See [production material forecast](production-material-forecast.md).

Batch reservation repair (2026-11-05) adds typed preview/apply operations under
`/api/v1/production-schedule/{batchId}/reservation-repair` in the production domain.
Import only its paths and owned schemas using
`bun scripts/import-reservation-repair.ts EXPORT.json`, then regenerate/check.
The companion `AddReservationRepairs` migration must precede UI activation. See
[batch reservation repair](batch-reservation-repair.md).

Formula repair (2026-11-05) adds five typed operations under
`/api/v1/formula-repairs`, owned by the forms domain, plus
`formulaConfigurationHash` on form fields and draft saves, repair state on form
responses, `effectiveForm` on response details and an optional `responseId` on
`GET /api/v1/form/{formId}`. Import only those with
`bun scripts/import-formula-repairs.ts EXPORT.json`, then regenerate/check. The
companion `AddLegacyFormulaRepairs` migration must precede activation. See
[formula repair](question-formula-repair-proposal.md).

# API contracts and generated hooks

Upcoming batch issues (2026-11-18) adds typed `GET /api/v1/upcoming-batch-issues` and `GET
/api/v1/upcoming-batch-issues/{productionScheduleProductId}/alternative-batches` (production
domain, `CanViewUpcomingBatchIssues`) with the three `UpcomingBatch*` schemas, and an optional
`productionScheduleProductId` on `CreateSwapRequest`. Typed digest `0feb3b56925a1248f279fbce9668b02ffb18c50d06249be0f0fd1468de812bb5`; removing exactly these
reproduces `7a00169a…20d6`. Deploy backend #1874 and #1885 (migration
`AddSwapRequestProductionBatch`) first.

Material retest on the material test (2026-11-18): `RecordMaterialRetestSample` gains a
required `arNumber`; `MaterialRetestDetailDto` gains read-only `arNumber`, `materialSamplingId`,
`batchStatus`, `materialName` and `materialCode`; `MaterialRetestStatus` adds `7` Assigned, `8`
TestTaken and `9` Checked. Typed digest `7a00169a25431d5dd0424332097da09b423ef4271a12908bfeedb4e3694220d6`; removing exactly these reproduces `dca46e49…1f6f`.
Deploy backend #1882 and its `AddMaterialRetestSampling` migration first.

IT approval transfer (2026-11-17) adds typed `GET /api/v1/approval/users-on-record`
(approvals domain, `CanTransferAnyApprovalRights`): everyone named on an approval workflow or
request, for IT to hand over a leaver's approvals. Typed digest
`dca46e49d205cc65b0572d43a710dcc6c6e0ac79e0de1412e5de1d5bacf61f6f`; removing exactly this path
reproduces `2cc7b3a5…5cf5`. Deploy backend #1876 first; no migration.

Packaging issue quantity (2026-11-17) adds typed `PUT
/api/v1/requisition/{requisitionId}/items/{itemId}/issued-quantity` (warehouse domain) with
its request schema `AdjustIssuedQuantityRequest`, and four optional fields on
`RequisitionItemDto`: `issuedQuantity`, `issueAdjustmentReason`, `issueAdjustedBy` and
`issueAdjustedAt`. Typed digest
`2cc7b3a5a969853d122ab625816f1440a33be0d8a62a74574b845a438d9c5cf5`; removing exactly these
reproduces `e4bf7bc3…a42a`. Apply `AddPackagingIssuedQuantity` and deploy the backend first.

Requisition issued filter (2026-11-17) adds one optional boolean query parameter, `issued`, to
`GET /api/v1/requisition/department`: `true` lists issued (completed) requisitions, `false` those
still awaiting issue (neither completed nor rejected). Typed digest
`e4bf7bc3756169634fc42cc65d9de3e0c0c00fb245ccf90c8b8f8a381bf6a42a`; removing exactly this
parameter reproduces `f2960caf…c6f9`. Deploy the backend first.

Specification revision reason (2026-11-16) makes `revisionReason` required on
`UpdateMaterialSpecificationRequest` and `UpdateProductSpecificationRequest` (every edit is a
revision and states why) and adds it, optional, to both specification DTOs, with `reason` and
`effectiveDate` on `SpecificationPrintRevision` (the revision history keeps one row per revision
number, its latest). Typed digest
`f2960caf053dd6bb3c943cc82c774328f21f6ae8409528741ba119a631dfc6f9`; removing exactly these
fields reproduces `6c84e6f9…9806`. Apply `AddSpecificationRevisionReason` and deploy the
backend first.

BOM substitute quantities (2026-11-14) add typed `GET`/`POST`
`/api/v1/requisition/{requisitionId}/material-options` (warehouse domain), five owned
schemas, and optional substitute quantity fields on BOM substitute DTOs/requests plus
`substituteFor` on `RequisitionItemDto`. Import only these with
`bun scripts/import-bom-substitute-quantities.ts EXPORT.json`, then regenerate/check.
Typed digest `6c84e6f93d57882923dc0cc61a6e7df1649371ab08a8b34ccd287150105b9806`;
removing exactly these additions reproduces `3e3337d5…3b33`. Apply
`AddBomSubstituteQuantities` and `GrantChooseRawMaterialRequisitionSubstitute` and deploy
the backend first. See [BOM substitute quantities](bom-substitute-quantities.md).

Migrated batch details add the typed `PUT /api/v1/material/batch/{batchId}/migration-details`
operation and optional GRN fields on `MaterialBatchDto` and `MaterialStockReportRow`.
Import the metadata with `bun scripts/import-migration-batch-details.ts EXPORT.json`.
The reviewed contract digest is `474090995ed29dc1fccf7f204706e9127181e120b1ee0014fb6e6e852f5d2d23`.
Apply `AddMigrationBatchDetailsCorrections` and deploy the backend before the desktop.

Product batch stems add the optional `batchStem` field to the product create
request and product list DTO, inherited by update and detail contracts. Import the
metadata with `bun scripts/import-product-batch-stem.ts EXPORT.json`. The reviewed
digest including migrated batch details is
`7fbbda4c84600f4344f97f286f092d2635854986928fac39f61bf9376e75a2cc`.
Apply `AddProductBatchStem` and deploy the backend before the desktop.

BOM density conversion adds the optional `useDensityConversion` boolean to
`CreateBoMItemsRequest` and `BillOfMaterialItemDto`. Its typed contract digest
is `4eabf615f3d9c244ca4086698d4a4845a96c64edeb1e69bf649863f76494f726`; the
customer deployment release policy approves this additive contract. The
matching backend defaults old BOM rows to conversion off and requires its
database migration before the desktop flow is enabled.

Migration batch-number corrections (2026-11-05) add optional `batchNumber` and
`expectedBatchNumber` to `DOMAIN.Entities.Materials.Batch.UpdateMigrationRetestDate`
(backend kumateck/oryx-backend#1719). Reviewed typed digest
`1bf73fd1eefb5e2ff029b420277ad7efaf02364c66b2fdc4e65560a66b99d09a`; removing exactly
these two fields reproduces `fa46de385e587bca0821ff164522fedda3dca60d5e0b044336bd7093fe87d238`.

Formula repair and migration AR corrections (2026-11-05) are reviewed together as
typed digest `d31b1bc59265cc6a98c995e9c3b3249dc8f73d948701228e1573cf31d01e888f`.
Removing exactly their declared additions (the five `/api/v1/formula-repairs`
paths and schemas, the optional `responseId` on `GET /api/v1/form/{formId}`,
the formula-configuration/repair fields on form DTOs, and `arNumber`/
`expectedArNumber` on `UpdateMigrationRetestDate`) reproduces the bulk-repair
digest `bfaa319fb93979896947892ba9f3e665f1cbdff24700647b6a126c60a3a90f47`; every
prior approval remains. Apply `AddMigrationArCorrections` and
`AddLegacyFormulaRepairs` and deploy the matching backend before activation.

Bulk product-within-schedule repairs (2026-11-04) add typed GET/POST at
`/api/v1/production-schedule/{scheduleId}/product/{productId}/repair/{kind}`.
`ProductionScheduleBulkRepair` belongs to the production transport domain. Use
`bun scripts/import-schedule-repairs.ts EXPORT.json`, then regenerate/check;
pre-existing operations and schemas are preserved. The companion bulk audit
migration is required before activation. The source review for companion backend
PR #1702 adds typed digest `bfaa319fb93979896947892ba9f3e665f1cbdff24700647b6a126c60a3a90f47`
while preserving every prior approval. No customer deployment or migration is
performed. See [bulk repairs](bulk-schedule-repairs.md).

Expiry stock departments (2026-11-04) add only optional
`MaterialBatchDto.stockDepartments`, referencing the existing collection-item
schema. Import it from a built metadata-only backend export with
`bun scripts/import-expiry-departments.ts EXPORT.json`, then regenerate/check.
The matching backend binds report reads to the authenticated account's current
department; no client department selector or new permission key is introduced.
The reviewed additive digest is
`35c00c063402f8cf1248db7ca3a9093ce997e66858311b4864de7890a50d3dad`;
all prior reviewed digests remain accepted. See [expiry report departments](expiry-report-departments.md).

Production unstart repair (2026-11-03) adds typed preview/apply at
`/api/v1/production-schedule/activity/{activityId}/unstart`, owned by the
production transport domain. Import only these paths and
`DOMAIN.Entities.Products.Production.ProductionUnstart*` schemas with
`bun scripts/import-production-unstart.ts EXPORT.json`, then regenerate/check.
It requires the matching backend and prepared unstart migration before UI
activation; no deployed release fingerprint is approved. See
[unstart production](production-unstart-repair.md).

Post-issue material repairs (2026-11-03) add typed preview/apply operations at
`/api/v1/production-schedule/{batchId}/issued-material-repair/{kind}`, owned by
the production transport domain, and optional `ApprovedQuantity` on requisition
item reads. The scoped metadata import is
`bun scripts/import-issued-material-repair.ts EXPORT.json`; regenerate through
the existing generator. The companion audit migration must precede activation.
See [post-issue repairs](post-issue-material-repairs.md). Existing operations,
approval payloads and deployed release fingerprints remain unchanged.
The production-step status operation additionally documents 409 for a stale
consumption snapshot; its request and success response are unchanged.
QA product editing adds optional `productId` context to the material-department
list and material-unit read. Only those two parameters are imported from the
metadata-only companion export; no operation, response schema or security changes.
The materials client is regenerated. See [QA products](qa-products.md).

Issued-BMR records (2026-11-03) add five typed operations under
`/api/v1/issued-bmrs`: list, history, batch-number correction, date-revision request
and revision review, tagged ProductionSchedule. Nine owned schemas are imported
from the metadata-only backend export. Existing operations, security and schemas
remain unchanged. The reviewed additive fingerprint is
`72b0d96542fd4728f86f4dc0f80986021abed7569010420a0734296e12bb219f`;
prior reviewed fingerprints are retained. See [issued BMR records](issued-bmr-records.md).

## Combined report and repair contract review (2026-11-03)

The legacy host-Nginx release policy now records the exact combined import digest
`a485b5e6830f1102c312ad08b9ddd4a9992ce64109018a5b59961294b47496fe`.
This addresses the testing release's installer-fixture failure after desktop
PRs #68 and #69 were combined. The contract regression retains its comparison of
all prior operations, schemas and security, allowing only the documented issued-BMR
query, four material-repair operations, their response/request schemas and optional
content revisions in addition to previously reviewed features. It also verifies
the real release-check command and rejection of altered current authentication,
permission and response contracts. Earlier approved fingerprints remain valid;
unreviewed fingerprints remain blocked.

This review covers the checked-in contract without White Placebo. The matching
backend report and repair APIs are in backend PRs #1681 and #1680. Material repairs
still require migration `20261102182519_AddProductionMaterialRepairs` before use.
No customer backend, database, shell baseline or deployment protocol is changed
by recording this source-contract review.

Migration stock top-ups (2026-11-03) add `POST /api/v1/stock-migrations/top-ups`
and multipart `POST /api/v1/stock-migrations/top-ups/upload`, plus mode/reason,
posted-batch IDs, comparison added quantities and correctable receipt references
in the owned stock-migration DTOs. Import only the stock-migration paths/schemas
from the companion metadata export and regenerate the materials domain. Keep
unrelated contract declarations and customer release fingerprints unchanged.
unrelated contract declarations and retain prior customer release fingerprints.
The migration-only integration review below records its additional exact digest.
The matching backend and top-up schema migration must precede activation. See
[migration stock top-ups](migration-stock-top-ups.md).

QA issued-BMR reporting (2026-11-02) adds only
`GET /api/v1/report/bmr-issued` (`GetIssuedBmrReport`) and the
`IssuedBmrReportDto` / `IssuedBmrReportRowDto` schemas from the companion backend's
built, metadata-only OpenAPI export. The generator owns the reports client and
cache tags. The compatibility regression explicitly allows this additive query
and its two schemas while preserving prior operations and security. Required
date-only `startDate`/`endDate` are inclusive UTC issue dates; `departmentId` is
optional. The matching backend must precede frontend activation; the customer
release fingerprint remains subject to coordinated compatibility review.

The desktop keeps one RTK Query API in `apps/web/src/shared/api/base-api.ts`. Domain outputs inject endpoints into it. Route chunks import only their domain output, keeping the shell and login path free of the full ERP endpoint graph.

## Reproduce the contract

Run from `oryx-live-desktop`:

```bash
bun run api:export
bun run api:generate
bun run api:check
```

The desktop uses the same backend as Oryx Next. Additive features such as purchase-unit synchronization require their companion backend migration/API before frontend rollout. `api:export` downloads the OpenAPI document the backend already publishes at `/swagger/v1/swagger.json` and saves it as `contracts/openapi/backend.v1.json`. By default it reads `http://localhost:5299` (the backend started locally; no database is needed to serve the document); set `ORYX_OPENAPI_URL` to use another running instance. The backend declares its `Module` and `SubModule` audit headers without a type, so the export records them as strings; nothing else is altered.

`api:generate` writes one file per domain to `apps/web/src/shared/api/generated/`. These are transport code and must never be edited by hand. `scripts/api-domains.ts` assigns every backend controller tag to exactly one domain; generation fails when the contract contains a tag that no domain owns, so a new controller cannot be missed. An operation is generated once, into the domain of its first tag.

Generation is strict per operation, not per domain. `scripts/api-contract.ts` reads the contract and skips any operation that would produce `any` or `unknown`: a 2xx response other than 204 with no declared body type, or a request, parameter, or response schema that reaches an untyped property. Skipped operations are listed with their reason in the generated `docs/api-untyped-operations.md`, which is the backend typing backlog. A 204 response becomes `void` automatically. ASP.NET ProblemDetails extensions are arbitrary JSON, represented by a recursive `JsonValue` type. Any `any` or `unknown` that still reaches the output fails generation. `api:check` regenerates everything, compares it with the committed files and the backlog, and leaves the working tree unchanged.

The current contract has 1,402 operations: 1,163 have hooks across 20 domains and 239 are skipped. To get a missing hook, declare the type on the controller (`[ProducesResponseType(StatusCodes.Status200OK, Type = typeof(...))]`), then run `api:export` and `api:generate`.

For an offline export from the companion backend source, run `dotnet API.dll --export-openapi /absolute/path/backend.json` from its build directory, then `ORYX_OPENAPI_FILE=/absolute/path/backend.json bun run api:export`. The metadata-only export exits before database seeding, listeners and hosted services start. Review the source contract and update the customer-server compatibility fingerprint alongside a coordinated backend/UI release; generation alone is not compatibility approval.

Sign-in and session restore call the existing auth endpoints directly and validate the replies with Zod, which keeps Redux out of the login bundle. Authenticated routes mount the RTK Query store; it is rebuilt when the signed-in user changes, so one account never receives another account's cached records. Requests carry the bearer token; a 401 renews the token once and repeats the request before the session is treated as expired. See `docs/session-and-access.md`.

## Use a domain in a module

1. Check `docs/api-untyped-operations.md`. If an operation the module needs is listed, its response type has to be declared on the backend before a strict hook exists; until then, define that one endpoint by hand in the module's `api/` file with a Zod-validated response. After a backend update, run `bun run api:export` and `bun run api:generate` and review the changed paths.
2. A new backend controller tag must be added to a domain in `scripts/api-domains.ts`. Add a new domain only when no existing one fits; keep a domain to what one area of the ERP loads together.
3. Put cache tags and invalidation in the module's handwritten `api/` file with `enhanceEndpoints`. Register module-owned tags through its `addTagTypes` option (as in configuration collections); use `base-api.ts` for tags shared across modules. Do not edit generated output or invalidate every ERP query after one mutation.
4. Import hooks only from that `api/` file, inside lazy module routes, so the shell and login path never load a domain's endpoints. Validate critical nullable transport fields before rendering or mutating.
5. Run `bun run check` and the web build.

The first identity slice is Roles. Its mutation headers identify `Access Management / Manage Roles` for audit, matching Oryx Next.

## Cache tags

A save must refresh what it changed, wherever it is shown, and nothing else. `bun run api:generate` tags every generated endpoint from its URL (`scripts/api-cache-tags.ts`), so no endpoint is ever left untagged and new backend operations are covered as soon as they are generated.

| Endpoint | Tags |
| --- | --- |
| Query without a path parameter (a list), e.g. `GET /warehouse/grns` | provides `warehouse/grn:LIST` and `warehouse:LIST` |
| Query with a path parameter (a record or something of it), e.g. `GET /procurement/shipment-document/{id}/material-distribution` | provides `procurement/shipment-document:{id}` |
| Mutation, e.g. `PUT /warehouse/grn/{id}` | invalidates `warehouse/grn:LIST`, `warehouse:LIST`, and `warehouse/grn:{id}` when the path names a record; nothing when the save failed |

A resource is the first two literal path segments, singular (`grns` and `grn` are one resource); its family is the first. The tag types are generated into `generated/cache-tag-types.ts`. Generation fails if an endpoint's URL cannot be read.

Two rules keep this precise:

- **Modules add tags; they never replace them.** In `enhanceEndpoints`, use the function form with `addTags` (`shared/api/add-tags.ts`): `name: (definition) => { definition.providesTags = addTags(definition.providesTags, [...]); }`. The object form `name: { providesTags: … }` would drop the generated tags, and a test (`tests/api-cache-tags.test.ts`) fails on it.
- **Effects a URL cannot show are declared once**, in `shared/api/cache-effects.ts`: deciding an approval refreshes the document decided (by model type and id), and assigning, sampling or starting a test refreshes its batch, its goods receipt note and the test-request lists. Add a row there when a save changes a record under another URL.

Changes made elsewhere (another user, another window, Oryx Next) cannot be seen by tags. A page reads its data again when it opens on data older than 30 seconds, when the window regains focus, and after a reconnect (`shared/api/base-api.ts`). Live updates of other people's changes are proposed in `docs/proposals/entity-changed-events.md`.

The finance costing operations (`/api/v1/costing/...`, tag `Costing`, sales domain) and the typed customer pricing-agreement operations were added on 2026-10-31 from the companion backend offline export, with the product and report schemas that gained a currency property. Only those paths and schemas were merged; the export's other differences were left for their own review. The contract review test lists each allowance, and the customer-server release fingerprint must be approved against the deployed backend's export at release. See [costing](costing.md).

The opening-stock migration operations (`/api/v1/stock-migrations`, tag `StockMigration`, materials domain) were added on 2026-10-30 from the companion backend offline export. Only those paths and their `StockMigration*` schemas were merged into the contract; the export's other differences were left for their own review. The upload is multipart and is declared by hand in the Upload Center module.

The admin user password operation (`POST /api/v1/auth/admin/user-password`, tag `Auth`) was added on 2026-10-31 from the companion backend offline export, with its `AdminResetUserPasswordRequest` schema only. See [Change user password](user-passwords.md).

Purchase-unit additions are staged in the versioned contract from the companion
backend controller/DTO declarations; generated clients pass through the normal
generator. Re-export from the upgraded backend during release verification. See
[supplier purchase units](supplier-purchase-units.md).

## Raw Swagger versus typed import fingerprint

The export's documented `Module`/`SubModule` string-schema adjustment changes the canonical digest even when the backend API contract is otherwise identical. The [2026-10-27 customer review](customer-backend-contract-review-2026-10-27.md) verifies that raw digest `c89615ea1e0050bbb0ed5f61f9308ee87e5398e79b3972b00e4dee33587abdc1` differs from the pinned typed import only by these 2,716 declarations. Both exact digests are explicitly approved. Deployment continues to hash the raw document without normalization; a different digest still requires contract review.

Historical report parameters and report-only vendor lookup were reviewed as additive changes on 2026-10-27. The dated customer export review test preserves the original proof independently and checks every pre-existing operation/schema/security declaration against the current import after removing only the documented optional read parameters and 409 responses. See [reports](reports.md).

The combined production-readiness operation was added on 2026-10-28 from the companion backend offline export. It adds one reports-domain query and nine response schemas; the contract regression proves every pre-existing operation/schema/security declaration remains unchanged. The legacy host-Nginx policy retains previous approvals and adds the reviewed raw and typed digests. Frontend activation requires this companion endpoint; see [reports](reports.md).

Production material repair was imported on 2026-11-02 from a built, metadata-only
companion backend export. Only the BOM/packaging preview/apply paths, their four
DTO schemas and optional `contentRevision` properties on `ApprovalEntity`,
`ApprovalRequestBody` and `RequisitionDto` were merged. Stable operation IDs are
`PreviewProductionBomRepair`, `ApplyProductionBomRepair`,
`PreviewProductionPackagingRepair` and `ApplyProductionPackagingRepair`.
The customer contract regression explicitly allows only those additions;
`bun run api:generate` regenerates the production, approvals and warehouse clients,
and `bun run api:check` verifies reproducibility. Backend migration
`20261102182519_AddProductionMaterialRepairs` and the matching API must precede UI
activation. No deployment fingerprint was approved by this import. See
[production configuration repairs](production-configuration-repair-study.md).

Raw-material retest extension changes (2026-11-03) add the migration-retest-date
write, its request schema, optional expiry-list search, and additive effective
validity fields on batch/reservation DTOs. They require the coordinated companion
backend; no deployed fingerprint is approved by this source-only review. See
[material retest extensions](material-retest-extensions.md).

## Migration-only integration review (2026-11-03)

The local development integration excludes White Placebo and preserves the latest
production-material repairs and packaging reads. The additive regression verifies
all earlier operations, schemas and security after removing only the declared
migration additions. The legacy host-Nginx allowlist retains earlier approvals
and adds the exact reviewed typed import
`1b39795d5f488711aad8274fc59896e599860a7ea5a827783d60969a73bddee3`.
This is a source compatibility review, not evidence of a customer upgrade:
apply both stock-top-up and retest-audit migrations and deploy the matching backend
before activating the UI. No database migration, role grant or deployment occurs
when these local Git commits are merged. Pushes remain manual.

## PR #85 merge contract review (2026-11-04)

The additive merge retains QA product scope, pre-issue production repairs and issued
BMR corrections from development, plus post-issue repairs and production unstart.
All prior-operation/schema/security comparisons and rejection tests still apply.
The exact merged typed digest is `d26ad659839ddc4ec2e1fb26aadeaac692c19e27c7e075a7cc2fe56b8d4ff4ed`; previous approvals remain.
No customer deployment or database migration is performed.

## Department stock-count reporting (2026-11-04)

`bun scripts/import-expiry-departments.ts /path/to/backend-export.json` imports
only the additive expiry `stockDepartments` field, the stock-report GET, and its
owned DTO schemas. Run `bun run api:generate` and `bun run api:check`. The exact
reviewed digest is `f38dceee6e53dc16783197bce0ceb9d36b902f2d1d0b5185a77a1698adec5e9f`;
whole-document comparisons retain the existing endpoint, schema and security
contracts after removing only declared additions. Deploy the backend before UI
activation. No database migration or customer deployment is performed by this import.
See [stock reporting](expiry-report-departments.md).
Migration reference corrections (2026-11-04) extend only
`DOMAIN.Entities.Materials.Batch.UpdateMigrationRetestDate` with optional
`arNumber` and `expectedArNumber`. Import this request schema from the built
companion metadata export, then regenerate and check the materials client.
An omitted AR preserves the current reference; an empty string clears it. This
requires the companion `AddMigrationArCorrections` audit migration. No customer
release fingerprint is approved by this source change.

## PR #297 merge contract review (2026-11-18)

The combined source contract retains template repair, question reassignment, QC
provenance and packaging substitute quantities together with development's
upcoming batch issue reads and swap batch reference. Its reviewed digest is
`3bf7e9598e05b34f624541f573204aad101320f66b0ace2a56342ea067a33f0b`.
Both predecessor approvals remain; removing only the named additions reproduces
their reviewed contracts. Regenerate the clients with `bun run api:generate`.

## Unstart leftover repair (2026-11-18)

`bun scripts/import-unstart-leftovers.ts /path/to/backend-export.json` imports only
the raw/packaging preview and repair paths and their owned DTOs. Regenerate with
`bun run api:generate`. The reviewed additive digest is
`8740d29923b194db052c53a97aff5fcdf863b619e8317a3b5c1c95bb7b433f4b`;
removing only these additions reproduces the PR #297 merged contract. Existing
approved fingerprints remain. Deploy the backend audit migration first.

## Operation departments (2026-11-18)

`bun scripts/import-operation-departments.ts /path/to/backend-export.json` imports only
`PUT /api/v1/collection/operations/{operationId}/department/{departmentId}`
(`CanLinkOperationDepartment`) and `DELETE /api/v1/collection/operations/{operationId}/department`
(`CanUnlinkOperationDepartment`), plus the optional `linkedDepartmentId`/`linkedDepartmentName` on
`SHARED.CollectionItemDto` and `departmentId`/`departmentName` on `DOMAIN.Entities.Base.OperationDto`.
Regenerate with `bun run api:generate`. Typed digest
`dfc02620ae1fddd96dfe39228840ce8089f17d177ebe701aa0086518ce14198b`; removing only these
additions reproduces `aa0c7ce5…ace5af`. Deploy the backend and its `GrantOperationDepartmentLinkKeys`
data migration first. An operation links to one production department; it must be unlinked
before it is linked elsewhere.

## Product material lookup context (2026-11-21)

The existing `GET /api/v1/material/department` and
`GET /api/v1/material/{materialId}/uom` accept optional `context=qa` for QA
product pages; Production uses the default context. QA requests also carry
`productId`, and the backend loads that product's active production department.
Each context checks its own BOM or packing-material view key for the material
kind. Edit permissions remain separate and are checked when saving.

The picker already returns the department material link with its `UoM`. Reuse
that unit when selecting a material; never use the purchase unit or a saved BOM
unit as linkage authority. Existing rows without verified link data use the
existing unit lookup. No endpoint or permission key is added, and no role grants
or database migration are needed. Deploy the matching backend and desktop
changes together. The typed source contract digest is
`3592428f01ea4a0e0e1d39c7419ff46a1728e2f473a83cf3ac20c695824110fa`.
Removing only the two optional context parameters reproduces the preceding
contract exactly. The local compatibility policy records this reviewed contract;
this change does not deploy either application or change live role grants.

Versioned costing (2026-11-21) adds seven paths under `/api/v1/costing/price-lists`, fifteen owned schemas, optional division filtering on the legacy price lookup, and optional saved price/packing provenance on allocation and invoice inputs/outputs. Only these changes were merged from the companion backend export. Removing these additions reproduces the reviewed `3592428f01ea4a0e0e1d39c7419ff46a1728e2f473a83cf3ac20c695824110fa` contract. The resulting contract is `7fb7cdc24ac0e27cd44afd20a18568c91d900620568b0104673f6511f279088e`. See [costing](costing.md) for workflow, permissions and migration ordering.

## Finished-goods integration review (21 November 2026)

Combined the finished-goods, costing and material context additions with current
`development`, retaining every existing issued-register, vendor-list, stock,
QC repair and operation-department contract review. Removing only this work's
additions reproduces the approved `6fb1587bcddbb7f4765ec5903a49a185a15794d6a0dbf2bbb7d1f1c7d183b520`
contract. The merged material-context predecessor is
`014f1ea1bd6abb85ec092620319d7e3f9655e2d9717355b0a381be07a5a15bd7`;
adding costing gives `86104d8759092ceec330de43d3aded8420dda15a869d600c8c71a47d28fbf119`.
The full contract is `4de3b27dd44baafb881ae47d3cfd4489fb3023fb0db7a3090764eadd83539083`.
All clients and the untyped-operation report were regenerated from that source.
The shared review-status schema remains owned by both the existing vendor-list
contract and costing and is retained when testing the costing predecessor.

Pending COA review adds only `ResponseDetailDto.coaReportingToken` and the optional `If-Match` approval header. Import with `bun scripts/import-pending-coa-review.ts EXPORT.json`. Removing those two additions restores reviewed predecessor `6fd6d54f02a89cf876f59bdb801e585884b0d6b3c02e65e1bf7d0122f0290150`; the reviewed source digest is `0ea14c2cec5f976c94d1d8c924404e9c4df677ab1896aa09bd26a4f705674382`.

### Department production board order (2026-11-25)

`import-production-board-order.ts` imports only GET/PUT `/api/v1/production-board-order/{departmentId}` and its three owned DTO schemas from a backend metadata export. The Settings domain generates the typed hooks. The reviewed digest is `e04782935e2e834dfc13cb161ae45c02bbaf01dcde09144df5a631509e8d2edd`; stripping this addition restores the material-stock-trace digest `ed5a4dba5d3d9e8ff51a650289ef4ec833d8b457a9f859be7fd205af072faa93`. See [production-board-order.md](production-board-order.md).
## Vendor print reports

Reports → Suppliers and manufacturers has printable supplier and manufacturer directories
and the current Approved Vendor List. The vendor list uses the same signed annexure
as the print action on the approved revision.

Import the three metadata paths and two directory row schemas with
`bun scripts/import-vendor-directory-reports.ts EXPORT.json`, then regenerate and check.
The additive contract fingerprint is
`6611b88e07e1af32d788cbfefd1c971ff1f1c78dec670e848a69d0d54e0b3380`.
Deploy the backend and its `GrantVendorDirectoryReportPermissions` migration before
activating the desktop changes.

## Expired material disposal

The material disposal register uses separate raw and packaging request, list,
approve, reject and completion operations at `/api/v1/material-disposals`.
The additive contract fingerprint is
`f9a363fe820a348ea313b435ae82d41007d3999de9a241339a31152ca4f8660d`.
Removing the disposal paths and schemas recovers the stock AR contract.
Deploy the companion backend and the disposal migration before enabling the page.

## Rejected approvals

`bun scripts/import-approval-rejections.ts EXPORT.json` imports the missing approval document read at `/api/v1/approval/required-documents`, and the rejection and resubmit operations at
`/api/v1/approval/rejection/{modelType}/{modelId}` and `/api/v1/approval/resubmit/{modelType}/{modelId}`, their schemas,
the optional `approvalRejectedAt` on the records already in the contract, the optional `parentId` of a waiting approval,
and notification types 22 to 32.
The additive contract fingerprint is
`f748300fd086b1bdc0ac26b9d9078a0baae8df457de777115d0ff500cdbed3ea`.
Removing them restores the costing revision contract, `fb0ce784ad19821d25c1a5eea1ee13c18c64f95f28bc5b4513548cac7e30af3d`.
Deploy the backend and its `MarkRejectedApprovals` and `CentralizeRemainingApprovals` migrations first.

## R&D rebuild

`bun scripts/import-rnd.ts EXPORT.json` replaces every `/api/v1/rnd/` operation and every R&D schema with the backend's and
removes `/api/v1/requisition/issue-trial-requisition/{requisitionId}`: trials now ask the store for lots themselves.
This is not additive. The replaced parts are kept in `contracts/openapi/reviewed/before-rnd-rebuild.json.gz`, so a test can
rebuild the approval rejection contract, `f748300fd086b1bdc0ac26b9d9078a0baae8df457de777115d0ff500cdbed3ea`, and show that
nothing else changed. The contract fingerprint is
`372e4adbef852d909bd54d1c543c89966b8c1d14f14f258164db07ff20309367`.
Deploy the backend and its `RebuildRnd` migration before activating the desktop changes: the pages do not work with an older backend.
