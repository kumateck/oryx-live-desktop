# Finance ledger

The books of each company: accounts, exchange rates, entries and the financial statements. It is a **preview, not official books**, and every page says so. The backend keeps it switched off until `FinanceLedger__Enabled=true`; until then each page shows the server's message that it is not switched on. The server rules are in `oryx-backend/docs/finance-ledger.md`.

| Page | Route | Needs, beside `CanViewFinanceCompanies` |
| --- | --- | --- |
| Ledger companies | `/finance-ledger` | – |
| Company setup | `/finance-ledger/setup` | – |
| Ledger accounts | `/finance-ledger/accounts` | `CanViewFinanceAccounts` |
| Exchange rates | `/finance-ledger/rates` | `CanViewFinanceRates` |
| Ledger entries | `/finance-ledger/entries` and `/:id` | `CanViewFinanceEntries` |
| New entry | `/finance-ledger/entries/new` | `CanCreateFinanceEntry`, `CanViewFinanceAccounts` |
| Open items | `/finance-ledger/open-items` | `CanViewFinanceReceivableItems` for customers, `CanViewFinancePayableItems` for suppliers and claims |
| Customers and suppliers | `/finance-ledger/parties` | `CanViewFinanceParties` |
| Payments and holds | `/finance-ledger/payments` and `/:id` | `CanViewFinancePaymentRuns` for payments, `CanViewFinancePaymentHolds` for holds |
| New payments | `/finance-ledger/payments/new` | `CanCreateFinancePaymentRun`, `CanViewFinanceBankAccounts` |
| Money received | `/finance-ledger/receipts` | `CanViewFinanceReceipts` for posted, `CanViewWaitingFinanceReceipts` for waiting |
| Bank transfers | `/finance-ledger/bank-transfers` | `CanViewFinanceBankTransfers` for posted, `CanViewWaitingFinanceBankTransfers` for waiting |
| Bank reconciliation | `/finance-ledger/reconciliation` | `CanViewFinanceBankReconciliation`, `CanViewFinanceBankAccounts` |
| Cash position | `/finance-ledger/cash` | `CanViewFinanceCashPosition` |
| Bank accounts | `/finance-ledger/bank-accounts` | `CanViewFinanceBankAccounts` |
| Supplier bank details | `/finance-ledger/bank-details` | `CanViewFinancePartyBankDetails` |
| Payment files | `/finance-ledger/payment-files` | `CanViewFinancePaymentFileSetups`, `CanViewFinanceBankAccounts` |
| Payment settings | `/finance-ledger/payment-settings` | `CanViewFinancePaymentSettings` |
| Stock value | `/finance-ledger/stock-value` and `/:id` | `CanViewFinanceStockValue` |
| Daily work | `/finance-ledger/daily-work` | `CanViewFinanceDailyWork`; `CanViewFinanceBatchHours` for the hours of batches |
| Trace goods | `/finance-ledger/trace` and `/:id` | `CanViewFinanceTrace` |
| Recall value | `/finance-ledger/recall-value` and `/:id` | `CanViewFinanceRecallValue` |
| Batch profit | `/finance-ledger/batch-profit` | `CanViewFinanceBatchProfit` |
| Production rates | `/finance-ledger/production-rates` | `CanViewFinanceProductionRates` |
| Supplier rebates | `/finance-ledger/rebates` and `/:id` | `CanViewFinanceRebates` |
| Month close | `/finance-ledger/close` | `CanViewFinanceClose` |
| Tax | `/finance-ledger/tax` | `CanViewFinanceTaxReports` |
| Tax codes | `/finance-ledger/tax-codes` | `CanViewFinanceTaxCodes` |
| Tax returns | `/finance-ledger/tax-returns` | `CanViewFinanceTaxReturns` |
| Tax details of names | `/finance-ledger/tax-details` | `CanViewFinanceTaxParties` |
| Income tax | `/finance-ledger/income-tax`, `/new` and `/:id` | `CanViewFinanceIncomeTax`; a new one also `CanViewFinanceTaxCodes` and `CanCreateFinanceIncomeTax` |
| My expenses | `/finance-ledger/my-expenses` and `/:id` | `CanViewOwnFinanceExpenses` |
| Expense claims | `/finance-ledger/expense-claims` and `/:id` | `CanViewFinanceExpenseClaims` |
| New claim | `/finance-ledger/expense-claims/new` | `CanCreateFinanceExpenseClaim`, `CanViewFinanceExpenseSetup` |
| Edit one's own draft | `/finance-ledger/my-expenses/:id/edit` | `CanEditFinanceExpenseClaim`, `CanViewOwnFinanceExpenses`, `CanViewFinanceExpenseSetup` |
| Advances to staff | `/finance-ledger/staff-advances`, `/:id` and `/finance-ledger/staff-advance-returns/:id` | `CanViewFinanceStaffAdvances` |
| Petty cash | `/finance-ledger/petty-cash` and `/finance-ledger/petty-cash-documents/:id` | `CanViewFinancePettyCash` |
| Petty cash payment | `/finance-ledger/petty-cash/voucher` | `CanCreateFinancePettyCashVoucher`, `CanViewFinancePettyCash`, `CanViewFinanceExpenseSetup` |
| Service bills | `/finance-ledger/service-bills` and `/:id` | `CanViewFinanceServiceBills` |
| New service bill | `/finance-ledger/service-bills/new` | `CanCreateFinanceServiceBill`, `CanViewFinanceExpenseSetup` |
| Costs paid ahead | `/finance-ledger/prepaid-costs` and `/finance-ledger/prepaid-ends/:id` | `CanViewFinancePrepaidCosts` |
| Projects | `/finance-ledger/projects`, `/:id` and `/finance-ledger/project-decisions/:id` | `CanViewFinanceProjects` |
| Expense balances | `/finance-ledger/expense-balances` | `CanViewFinanceExpenseBalances` |
| Expense setup | `/finance-ledger/expense-setup` | `CanViewFinanceExpenseSetup` |
| Assets | `/finance-ledger/assets` and `/:id` | `CanViewFinanceAssets` |
| New asset, asset from before ORYX | `/finance-ledger/assets/new`, `/assets/take-on` | `CanViewFinanceAssets` with `CanCreateFinanceAsset` or `CanTakeOnFinanceAsset` |
| Asset classes | `/finance-ledger/asset-classes` | `CanViewFinanceAssetClasses` |
| Rules of one class | `/finance-ledger/asset-classes/:id` | `CanViewFinanceAssetClasses` |
| Depreciation | `/finance-ledger/depreciation` | `CanViewFinanceDepreciation` |
| Asset tax book | `/finance-ledger/asset-tax-book` | `CanViewFinanceAssetTaxBook` |
| Asset counts | `/finance-ledger/asset-counts` and `/:id` | `CanViewFinanceAssetCounts` |
| Asset reports | `/finance-ledger/asset-reports` | `CanViewFinanceAssetReport` |
| Leases | `/finance-ledger/leases`, `/new` and `/:id` | `CanViewFinanceLeases`, a new one also `CanCreateFinanceLease` |
| Lease interest | `/finance-ledger/lease-interest` | `CanViewFinanceLeaseInterest` |
| Lease report | `/finance-ledger/lease-report` | `CanViewFinanceLeaseReport` |
| Lease rules | `/finance-ledger/lease-rules` | `CanViewFinanceLeaseRules` |
| Credit limits | `/finance-ledger/credit-limits` | `CanViewFinanceCredit` |
| Credit rule | `/finance-ledger/credit-rule` | `CanViewFinanceCreditRule` |
| Collections | `/finance-ledger/collections` and `/:id` | `CanViewFinanceCollections` |
| Customer statements | `/finance-ledger/customer-statements` | `CanViewFinanceCustomerStatement` and `CanViewFinanceParties` |
| Disputes | `/finance-ledger/disputes` | `CanViewFinanceDisputes` |
| Expected losses | `/finance-ledger/credit-losses` | `CanViewFinanceExpectedLosses` |
| Write-offs | `/finance-ledger/write-offs` | `CanViewFinanceWriteOffs` |
| Payroll entries | `/finance-ledger/payroll` and `/:id` | `CanViewFinancePayroll` |
| Payroll debts | `/finance-ledger/payroll-debts` | `CanViewFinancePayrollDebts` |
| Leave and end of service | `/finance-ledger/staff-provisions` | `CanViewFinanceStaffProvisions` |
| Labour cost | `/finance-ledger/labour-cost` | `CanViewFinanceLabourCost` |
| Payroll setup | `/finance-ledger/payroll-setup` | `CanViewFinancePayrollMapping` |
| Group dealings | `/finance-ledger/group-dealings` and `/:id` | `CanViewFinanceGroupDealings` |
| New dealing | `/finance-ledger/group-dealings/new` | `CanCreateFinanceGroupDealing`, `CanViewFinanceGroupDealings` |
| Goods from the group | `/finance-ledger/group-goods` | `CanViewFinanceGroupGoods` |
| Group companies | `/finance-ledger/groups` | `CanViewFinanceGroups` only |
| Combined statements | `/finance-ledger/group-statements` and `/:id` | `CanViewFinanceGroups` and `CanViewFinanceGroupStatements` only |
| Group balances | `/finance-ledger/group-balances` | `CanViewFinanceGroups` and `CanViewFinanceGroupBalances` only |
| Group entries | `/finance-ledger/group-entries` | `CanViewFinanceGroups` and `CanViewFinanceGroupEntries` only |
| New group entry | `/finance-ledger/group-entries/new` | also `CanCreateFinanceGroupEntry` and `CanViewFinanceGroupAccounts` |
| Group rates | `/finance-ledger/group-rates` | `CanViewFinanceGroups` and `CanViewFinanceGroupRates` only |
| Group accounts | `/finance-ledger/group-accounts` | `CanViewFinanceGroups` and `CanViewFinanceGroupAccounts` only |
| Loans | `/finance-ledger/loans` and `/:id` | `CanViewFinanceLoans` |
| Trade credit | `/finance-ledger/trade-credits` and `/:id` | `CanViewFinanceTradeCredits` |
| Guarantees | `/finance-ledger/guarantees` and `/:id` | `CanViewFinanceGuarantees` |
| Bank facilities | `/finance-ledger/facilities` | `CanViewFinanceFacilities` |
| Bank payments to approve | `/finance-ledger/funding-payments` | `CanViewFinanceFundingPayments` |
| Due to banks | `/finance-ledger/funding-due` | `CanViewFinanceFundingDue` |
| Promises to banks | `/finance-ledger/covenants` | `CanViewFinanceCovenants` |
| Loans against the ledger | `/finance-ledger/funding-proof` | `CanViewFinanceFundingProof` |
| Loan and trade credit settings | `/finance-ledger/funding-settings` | `CanViewFinanceFundingSettings` |
| Waiting facts | `/finance-ledger/waiting` | `CanViewFinanceWaitingEvents` |
| Posting rules | `/finance-ledger/rules` | `CanViewFinancePostingRules` |
| Financial statements | `/finance-ledger/statements` | `CanViewFinanceStatements` |
| Lines of an account | `/finance-ledger/accounts/:id/movements` | `CanViewFinanceEntries` |

Every page reads the list of companies the person may open, which is why each also needs `CanViewFinanceCompanies`. Each action has its own key (`lib/ledger.ts`), checked again right before it is sent.

- `?company=` in the address names the company. A link to a company the person cannot open says so instead of showing another company's books. Without it, the last company opened in this window is used.
- The preparer of an entry or a rate is not offered Approve. The server refuses it as well.
- The entry form shows totals when every line is in the ledger currency. Lines in other currencies are converted by the server at the approved rate, and it refuses an entry that does not balance or has no recent rate.
- The entry and reversal forms send one request number per form, so sending again after a lost answer does not make a second entry.
- Ledger dates are calendar days. Show them with `ledgerDate`, never as a moment in time.

## Group companies

- `?group=` names the group, as `?company=` names a company. Pages of a group read the groups of the person and need no company. Belonging to a group opens no company.
- The server leaves out what the reader may not open. A column, a member or a problem without `companyId` belongs to such companies; never guess its name. The accounts behind a figure (`details`) are only those of companies the reader may open, and lead to the lines of the account in that company, behind its own key and access.
- **Group dealings** is a page of a company. The steps offered follow the side, the person and the state (`dealingSteps`); every request sends the version seen, so nobody decides about something that changed meanwhile. The one that owes chooses the cost account of a cost paid for it, and the other company never sees which.
- **Goods from the group** lists the batches bought by dealings and links the batches the store received to them (`CanLinkFinanceGroupGoods`). The server says which received batches cannot be linked and which need a note. A wrong link is undone with a reason (`CanUndoFinanceGroupGoodsLink`) and stays in the list.
- The form for a payment or a set-off lists the open dealings with the other company in the chosen currency and direction. Goods are prepared by the seller from its own batches.
- **Combined statements** show a column for each company, the adjustments, and the group. The group column stays in view when many companies make the table wider than the page. **Adjustments** lists every line. A version is saved only when nothing stands in the way, and another person publishes it.
- The Excel copy has both statements and all adjustments, so each figure can be added up again.

## Month close

`?period=` names the month; without it the page shows the one to close next. The server works out every task (its name, what it found and its state), so a new check of another part shows here without a change.

- **To sign** needs a result and what proves it (`CanSignFinanceCloseTask`). The form sends back the mark of the figures shown (`seen`), and the server refuses when they changed meanwhile. A signature that no longer fits the books shows "Sign again".
- **Put right first** cannot be signed. The task links to the page where it is put right, for people who may open that page.
- Close month (`CanCloseFinancePeriod`) is offered once every task is ready, and not to a person who signed one. Only the last closed month offers "Open again" (`CanRequestFinancePeriodReopening`); another person approves (`CanApproveFinancePeriodReopening`) or rejects it (`CanRejectFinancePeriodReopening`).
- **Other currencies at the closing rate** shows each open balance, its rate and the difference, and posts it (`CanPostFinanceRevaluation`). It is taken back on the next day.
- **Year end:** open the next year (`CanOpenFinanceYear`), then prepare the entry that moves the profit to retained earnings (`CanPrepareFinanceYearTransfer`). That is offered once every month of the year is closed and the next year is open.
- Numbers of uses and kinds of fact that come after the first ones are listed by the server's number (`laterRoles`, `laterTypes`), because each part of the ledger brings its own.

## Finance settings

`/finance-ledger/settings` (`CanViewFinanceSettings`) shows how a company works. The server describes every setting: its group, name, what it does, the values it takes, the value in use and the usual one. A new setting of another part shows here without a change.

- **Settings** offers a change (`CanChangeFinanceSettings`) with a reason. While a change waits, that setting offers no other.
- **Close tasks** are tasks of the company itself on the month close, each with an optional person who signs it. Stopping one leaves closed months as they were.
- **Changes** is the history. Another person approves (`CanApproveFinanceSettings`) or rejects (`CanRejectFinanceSettings`); the person who asked can only withdraw.
- Lists send `ownMayApprove` with entries, rates, posting rules, production rates and requests to open a month. `needsAnother` uses it to offer Approve to the person who prepared the document when the company allows that. Bank payments and bank details of suppliers have no such switch.

## Tax

Rates are never in this repository. They are tax codes: versions with dates, a source and an approval by another person, or drafts from a country pack. ORYX sends nothing to a tax office and moves no money; a person files and pays, and records both here. Every tax page needs the tax currency of the company, and says that no tax adviser has checked the rates.

- **Tax codes:** a new version (`CanCreateFinanceTaxCode`) replaces an older one from its first day. `codesOn` offers the newest approved version for a day; the server decides again. A part without a rate is only for an import, where the tax office assesses the amount.
- **Tax** has a report and a list of documents (`?view=`, `from`, `to`, `list`). The report compares each tax account with its documents. An amount booked by hand shows under "Without a code".
- **New document** first asks the server to work out the tax (`tax/quote`) and shows it. Any change after that asks again before the document can be sent. The page adds nothing up itself.
- **Proofs:** a tax invoice or a customer's certificate is recorded with `CanEditFinanceTaxEvidence`; the number of a supplier's certificate is given by the server with `CanIssueFinanceTaxCertificate`. A purchase tax without a number is not claimed.
- **Tax returns** shows due days, returns and payments. Preparing one shows its figures first, and dates the settling entry on the last day of the month. An approved return locks its month for that tax. Filing and paying are recorded with `CanRecordFinanceTaxFiling` and `CanCreateFinanceTaxPayment`.
- **Income tax:** an estimate posts nothing and sets the instalments; the calculation of a year is posted when another person approves it. The form starts from the last calculation. "Accounts for tax" says which accounts tax leaves out, and an account with amounts and no decision stops the approval.

## Expenses

Claims, advances, petty cash, service bills, prepaid costs and project decisions are one kind of record on the server. The desktop reads them through **books** (`lib/expense-books.ts`): each book has its own address and key, and `DocumentsTable` and `DocumentPage` show every one of them.

- **Steps** come from `documentSteps`: what the state of a document allows this person, before their keys. Each kind has its own keys to prepare, approve and reject (`kindInfo`). The server checks everything again.
- **Warnings** (a receipt used twice, a limit, an old cost, a budget) stand on the document. Approving in spite of them needs `CanApproveFinanceExpenseException` and a reason, and sends back the warnings that were shown, so a new one is never approved unseen.
- **One form** (`CostFormPage`) serves claims, petty cash payments and service bills. Only a claim is a draft first. Receipts are sent before the document and remembered, so trying again does not send them twice. A line needs a receipt or a reason, except a travel allowance, whose amount the server works out.
- **Receipts are private.** `api/expense-receipts-api.ts` reads them with the person's own sign-in; there is no link to share.
- A count of a petty cash box is always of today. The form does not repeat what the box should hold.
- **Expense setup** holds what each company decides: types and their accounts, travel allowances by place and staff level and whether they are taxed as pay, and the rules. An empty limit always means no limit, and the page says so.
- **Rules** are one form (`RulesForm`): receipts, oldest cost, longest trip, the limit and times of advances, the exchange rate of costs paid from an advance, the latest due day of a bill, the longest spreading, the account for cash differences, the smallest project asset, and the limits of each type and box. Saving sends a whole new set of rules from a day on (`CanEditFinanceExpenseSettings`). Another person approves (`CanApproveFinanceExpenseSettings`) or rejects (`CanRejectFinanceExpenseSettings`) it; until then the form is closed. **Changes of the rules** lists who asked, who decided, and the old and new values.
- A project that already ran says what was **spent before these books**. It counts against the budget and is not booked again.
- Paying a claim is not here. It belongs to payments.
- Numbers of uses, facts and checks that come after the first ones are listed by the server's number (`laterRoles`, `laterTypes`, `laterSteps`), because each part of the ledger brings its own.

## Loans, trade credit and guarantees

Three registers share one set of components. `registers` in `lib/funding.ts` holds what sets them apart: words, keys and kinds. `hooks/use-funding.ts` sends each step to the address of its register.

- **A record** is prepared by one person and approved by another. The next steps offered (`nextSteps`) follow its status; the server decides in the end. New terms follow the same way, and those of a credit or guarantee count only from the day the bank confirms them.
- **Record** holds what a bank's advice tells: money drawn, a repayment, a fee, a deposit, papers, a called guarantee. Money drawn, a returned deposit and interest are posted at once. Everything that leaves the company waits on the bank payments page, where another person posts it (`CanApproveFinanceFundingPayment`). Until then it is not in the figures, and the record says so.
- **Interest** is worked out by the server and shown beside the bank's figure. When the two, or the exchange rate, differ by more than the company allows, the server refuses and the form asks the person to confirm it. A day already posted is never posted again; the month end of all loans can run twice.
- **Papers** are accepted by another person than the one who entered them. Papers that differ from the credit need `CanAcceptFinanceTradeDocumentDifferences` and a reason. They are paid from the deposit, a trade loan or the bank account.
- **A changed purchase order** behind a credit is shown in red with what changed. The old terms count until new ones are agreed.
- **Facilities** show the limit, what is used, what is set aside for approved records, and what is left. A new limit needs another person.
- **Promises to banks** compare a figure of the posted entries with the limit of an agreement. A test is confirmed with a note, and stays on record.
- **Loans against the ledger** puts the records beside the balance of each account on any day, and says in red when they differ.
- Days ahead, and how far the bank's interest and rate may differ, are settings of the company with a second person and a history.

## Open items

One page shows what customers owe, what suppliers and other creditors are owed, and claims on suppliers, on any day (`?view=customers`, `suppliers`, `claims`, `asOf`, `party`, `settled=yes`). Either key opens the page. Each tab has its own, and nothing of a tab the person may not open is asked from the server.

- **Proof.** Above the ageing stands each ledger account with its balance on the same day. If the items ever differ from it, the page says so in red. The server works out both; the page adds nothing up.
- Amounts below zero stand in brackets: money and credits that are not matched yet. They have their own column and are never taken off a late bill silently.
- A name opens its items, as they stood on that day. An item offers matching (`CanAllocateFinancePayment`), what it was matched with, and its entry.
- **Matching** starts from one item and shows the other side of the same name and account, as open now. Amounts are in the currency of each document. In one currency the first item takes the sum of the others; between currencies the person says how much of it this is. The page asks the server for the exchange difference first (`/matches/preview`) and sends the match only after the person has seen it. Changed amounts get a new request number; the same request sent again after a lost answer does not match twice.
- **Undo** (`CanReverseFinanceAllocation`) needs a day and a reason. The days before it do not change.
- **New entry** asks for the customer or supplier, document and due date on lines whose account holds open items (`control`). Choosing a name needs `CanViewFinanceParties`.
- Names come by themselves with the facts ORYX posts. The customers and suppliers page adds one for entries by hand (`CanCreateFinanceParty`) and changes a name or its payment days (`CanEditFinanceParty`).

## Payments and the bank

ORYX prepares payment files and keeps records. **It never connects to a bank.** The hooks are in `api/bank-api.ts`, the schemas in `lib/bank.ts` and `lib/payments.ts`.

- **Account numbers** are masked by the server. The menu of a bank account or of supplier details asks for the whole number (`CanViewFinanceBankNumbers`) only when a person opens it.
- **Supplier bank details:** approving asks whom was called and when, and shows the server's warnings, such as a number that another supplier also has. New details can be paid only after some days (a payment setting); the list says from when.
- **New payments** lists the bills due by a day. What speaks against paying one is beside it: a hold, money not matched yet, claims, or missing bank details. A blocked bill cannot be ticked. Ticks and amounts stay while the list is paged or searched. A hold on one bill is in its menu; a hold on a whole supplier is under **On hold**.
- **One payment run:** another person approves it, with payments left out if needed. Then someone makes the bank file or records the cheque numbers, gives it to the bank, and records what the bank did. Buttons act on the ticked payments, or on all that can take that step when none is ticked. **Check a file** compares a file with the one ORYX made.
- Several payments can be recorded as paid together only in the currency of the bank account. A payment in another currency is recorded alone, from its menu, with the amount that left the account. The server refuses one far from the approved rate.
- **Payment settings** hold what a company chooses: the waiting days of new bank details and how long they are pointed out, the difference from the approved rate that is refused, how far apart the days of a match may be, the weeks of the cash position, how often to agree with the bank, whether money received and transfers need a second person, and whether who approved payments may also record them as paid. One person asks (`CanEditFinancePaymentSettings`), another approves (`CanApproveFinancePaymentSettings`) or rejects (`CanRejectFinancePaymentSettings`). Limits stay on each bank account.
- **Payment files** hold the file each bank reads: CSV with its columns, headings, separator, dates and heading line, or ISO 20022 with its version. The columns stand in the order they are ticked. The server writes an example of every set-up, which the second person sees before approving. The schemas are in `lib/payment-setup.ts`; offer there only what the server writes. With a set-up in use nobody chooses a format when making a file.
- **Money received** and **transfers** post at once, unless the company asks for a second person. Then they wait under **For a second person** (`?view=waiting`), and the answer of the server says so (`waits`). A return gives a day and a reason; it is always the whole amount.
- **Bank reconciliation** has four views (`?view=matches`, `statements`, `agree`; `account=` names the bank account):
  - **To match:** each bank line with what it could be and why. ORYX suggests and a person decides. The button for all the sure ones covers the page shown. A line can also be found in the books by hand (the ticked entries must add up to it), posted as a charge or interest, recorded as money from a customer, or explained.
  - **Statements** come from CSV, MT940 or CAMT.053 files. The page first shows what the server read. After any change to the file or the columns it must be read again before it can be imported.
  - **Agree with the bank:** the report of any day from the balance in the books to the balance at the bank. One person sends it for approval and another approves. Only the newest agreed day can be opened again.
- **Cash position** shows each account and the weeks ahead by currency (13 unless the payment settings say otherwise), from open bills and invoices. Wages, loans and tax are not in it.

## Stock value and batch cost

The stock value page shows what goods are worth on any day (`asOf`), place by place, and the batches behind it (`place=quarantine`, `materials`, `production`, `finished`). The header search finds a batch or an item.

- **Proof.** Beside the value of the batches stands the balance of the ledger accounts. If they ever differ, the page says so in red. Entries by hand and older entries have a column of their own, **without a batch**.
- **Value** is what the books say, by the company's cost method. **Actual cost** is what this batch itself cost. With the cost of each batch as the method, the two are the same.
- A batch opens its cost: what it cost, where that cost is now (the two tables have the same total), what it was made from, what it was used in, and its history. A batch in production has no cost per unit yet.
- An entry that moved goods lists its batches. The link to a batch needs `CanViewFinanceStockValue`.
- **Production rates** say what an hour of labour or overhead costs a batch: the cost of a month divided by the hours of a normal month. One person enters a rate (`CanCreateFinanceProductionRate`), another approves (`CanApproveFinanceProductionRate`) or rejects it (`CanRejectFinanceProductionRate`).
- The cost method is in the company settings until the first goods move. After that the field is gone and the setup page says why.

## Assets and leases

- Everything that changes an amount is a **request**. Another person approves it, and approving posts in the same step. If the ledger refuses, the reason shows and the request still waits. Each kind of request, approving and rejecting have their own key. The preparer is not offered Approve.
- `lib/assets.ts` and `lib/leases.ts` name the server's numbers and say which requests fit an asset or a lease (`stepsFor`, `leaseStepsFor`). While a request waits, no other is offered, except payments of a lease.
- **New asset.** Each kind of cost has its own field, with training and other costs that the standard keeps out of an asset beside them. It is owed to a supplier, paid, or already in the ledger: then the entry is chosen (`CanViewFinanceEntries`). An asset can have parts, each with a life of its own. A class proposes the life; the person can change it. The rules of a class, and which leases may stay off the balance sheet, are the company's own. They count from a day on once another person approves them, and each page shows every change with the old and the new value.
- **Asset page.** What it is worth, how it is depreciated, each entry that touched it, the plan by month and its requests.
- **Depreciation and lease interest** are one page with two kinds (`lib/month-runs.ts`). The server says which month is next and works out the amounts before anything is sent. Assets depreciated by what they make ask for that number first.
- **Asset reports** put the register beside the ledger. Entries by hand on the same accounts stand in their own column, and any difference shows in red.
- **Tax book** shows the notes of the tax rules and says when no adviser has checked them. It posts nothing.
- **Counts.** The person who started or counted is not offered Approve. Approving moves assets that were found elsewhere. A missing asset stays until its removal is asked for.
- **Leases.** Payments are entered as rows of equal amounts; `paymentList` turns them into days. The debt and the plan are worked out by the server before the lease is sent. A changed contract starts on the first day of a month.
- No form needs a key for a choice it can do without: classes, equipment and entries are only read by people who may view them.

## Payroll entries

Payrolls stand in the books as totals. No answer of the server holds a name, a staff number or the pay of one person, and no page asks for one.

- **Bring in ORYX payroll** (`CanImportFinancePayrollRun`) offers the runs HR approved that are in no books yet, by their period only: no amount shows before the server has joined small groups.
- **Upload totals** (`CanUploadFinancePayrollSheet`) sends the filled template. The server lists what is wrong by row and saves nothing; the page then clears the file, because a file that was changed on
  disk after it was chosen cannot be sent again. **Upload a correction** on an approved payroll sends only the differences, in the same currency.
- Another person approves (`CanApproveFinancePayroll`) or rejects (`CanRejectFinancePayroll`). The one who brought it in is not offered Approve. The page looks again every three seconds until ORYX has posted it.
- **Payroll debts** use the ageing, items and matching of the open items page with their own tabs and one key (`payrollViews` in `lib/open-items.ts`). Matching and undoing need the same keys as there.
- **Payroll setup** says where the cost of a department goes, what a pay item is and which debt it makes (`CanEditFinancePayrollMapping`). A work centre is offered only for the labour account. The fewest people a
  figure may stand for changes only through a second person (`CanEditFinancePayrollPrivacy`, `CanApproveFinancePayrollPrivacy`, `CanRejectFinancePayrollPrivacy`) and keeps its history.
- **Leave and end of service**: the whole amount owed on a day, entered by one person (`CanCreateFinanceStaffProvision`) and approved or rejected by another (`CanApproveFinanceStaffProvision`, `CanRejectFinanceStaffProvision`).
- **Labour cost** shows whole months only (`?from=2026-01&to=2026-03`). It is information and changes nothing.

## Cost centres and budgets

Pages: `/finance-ledger/cost-centres`, `budgets`, `budgets/:id`, `budget-comparison` and `budget-rules`. The hooks are in `api/budget-api.ts`, the schemas and pure functions in `lib/budgets.ts`.

- **Cost centres** are optional. A new entry, a cost of an expense form and a bank charge ask for one only when the company has open ones (`useCostCentres`, or the choices of the expense form). An account can ask for one (**Edit account**); the entry form then refuses a line without it.
- **Budgets** lists every version of a year (`?year=`): the first budget, revisions, moves and forecasts. **New** starts a draft (`CanCreateFinanceBudget`, `CanCreateFinanceForecast`) or asks to move budget (`CanCreateFinanceBudgetTransfer`).
- **One version** shows its lines; a revision shows each line beside the version it follows, and the lines it no longer has. Only a draft changes. Budgets, forecasts and moves have addresses and keys of their own; `budgetStepKeys` says which.
- **Load sheet** reads the file on this side (`lib/budget-file.ts`) and sends every row as words. The server names each bad row and loads nothing until all are right. **Download sheet** gives the same layout, so a budget can be taken out, changed and loaded.
- **Budget and actual** keeps its year, months, cost centre and view in the address. A person with only `CanViewFinanceOwnBudget` gets the cost centres they manage, from an address of its own. An account opens its months, and a posted month opens its entries
  (`CanViewFinanceEntries`); the link leaves out the entry that moves the profit of a year, so the lines add up to the figure.
- **Budget rules** says what happens over budget, from a day, and lists the money held for requests and orders with what could not be checked. No purchase screen asks the check yet, and allowing a stop (`CanApproveFinanceOverBudget`) therefore has no button.

## Credit, collections and customer losses

The server works out every total, late day, hold and loss. The pages add nothing up. ORYX sends nothing to a customer: it prepares texts and statements, and a person prints, copies and sends them.

- **Credit limits** (`?view=customers`, `limits`, `releases`, `deliveries`) shows what each customer owes in all against its limit, what that is made of and why it is on hold. A limit and a release are asked for by one person and decided by another; the asker is offered Approve on a release only when the server says the company allows it (`ownMayApprove`). A customer that finance has not met yet has no `partyId`, so it can only get a limit.
- **Credit rule** says in plain words what counts, when a customer is on hold and what happens when goods leave (`ruleRows` in `lib/credit.ts`). The usual rule does nothing when goods leave.
- **When a waybill is dispatched** the confirm dialog shows what finance says (`DeliveryCreditNotice`, exported in `public.ts`) to people with `CanViewFinanceDeliveryCredit`. It names no amount. Without the key, or when finance does not answer, it shows nothing and the dispatch goes on; only the server stops a delivery. There is no screen here for the older dispatch of a whole packing list, so there the server's answer is all a person sees.
- **Collections** (`?view=customers`, `reminders`, `levels`) lists who to follow up. The page of one customer holds the notes, promises and reminders. Preparing a reminder shows the text first and says that nothing was sent; **Record as sent** is a step of its own.
- **Customer statements** keeps the company, customer and days in the address. Print and Excel both ask the server's export address first (`CanExportFinanceCustomerStatement`), which keeps a record of who took it out.
- **Disputes** are opened from an invoice under Open items, as write-offs are. The version a person saw goes with a change, so a change by someone else is refused.
- **Expected losses** works a month end out before it is sent. When a day or an assessment changed after that, the first press works it out again and shows it; only the second sends what is on the screen.
- **Write-offs** also holds what customers paid after all. An approved one waits for ORYX to post it, and the page looks again every three seconds until then.
- The uses of an account (100 to 102), kinds of fact (140 to 142) and checks (44, 45) are looked up by number.

## Trace, recall value and batch profit

Three pages that only read. Every figure comes from the server; the pages add nothing up except the number of invoices.

- **Trace goods** starts from a customer invoice or a batch (`?view=invoices`, `batches`). `/trace/:id` takes a batch or an entry and shows, on one page, who bought the goods, the production batches, the materials, the supplier's documents and every entry. A batch page and the batches of an entry link to it.
- The supplier's invoice appears when it names the batches. If none does, the page says so. An invoice for more goods than these shows their part, or that the bill does not say.
- **Shared** marks an invoice that does not say what each batch was sold for. ORYX shared its amount.
- **Recall value** (`/recall-value/:id`, `asOf`) shows what a batch, and every batch it was used in, is worth in stock and in production, what was sold, and what customers still owe on those invoices. It starts no recall.
- **Batch profit** (`from`, `to`, `view=batch` or `product`) is sales less the actual cost of the goods sold. Goods rejected or lost stand beside it. Below the totals are the ledger accounts; if they ever differ, the page says so in red.
- Links between the pages follow the keys: an entry needs `CanViewFinanceEntries`, a trace `CanViewFinanceTrace`, a recall value `CanViewFinanceRecallValue`. Without the key the number stays as text.

## Supplier rebates

What suppliers promised to give back when enough is bought. A rebate lowers the cost of the goods it was earned on; it is not income. The list shows the agreements on a day (`asOf`, `view=waiting`, `approved`, `rejected`) and what is **late** (`view=late`): earned but not claimed in time, or claimed but not credited in time.

- **Proof.** Above the list stand the two ledger accounts, rebates to claim and claims open. If the agreements ever differ from them, the page says so in red.
- **New agreement** (`CanCreateFinanceRebateAgreement`) names the supplier, days, items, what the steps count (quantity or value), what a step gives (a percentage or an amount for each unit) and whether a step counts for all purchases or only for the part above it. With a growth target each step is a percentage above earlier purchases, which the form can look up. Only suppliers and items with goods received in the ledger are offered. Its terms never change: another person approves it (`CanApproveFinanceRebateAgreement`) or rejects it (`CanRejectFinanceRebateAgreement`), and it can be ended early (`CanEndFinanceRebateAgreement`).
- An agreement opens its progress on a day: what counts, what it earned, the next step with a forecast, and behind it the claims, the recorded rebate and the purchases (`part=claims`, `recorded`, `purchases`). The server works out every figure. Goods waiting for quality and rejected goods are shown, but do not count.
- **Record rebate** (`CanCreateFinanceRebateAccrual`) shows first what would change. Counting on a step that is not reached needs the expected total and a reason. Another person approves (`CanApproveFinanceRebateAccrual`) or rejects it (`CanRejectFinanceRebateAccrual`); then the recorded rebate shows which goods took it.
- **Claim** (`CanCreateFinanceRebateClaim`) takes what is earned, recorded and not claimed. A claim takes credit notes (`CanCreateFinanceRebateCredit`) and differences (`CanCreateFinanceRebateDifference`), which another person approves (`CanApproveFinanceRebateDifference`) or rejects (`CanRejectFinanceRebateDifference`).
- One change waits at a time. Until it is decided, recording, claiming, ending and settling a difference are off; credit notes can still be recorded.
- Each form that makes a record sends one request number, so sending again after a lost answer does not make a second one.

## Daily work

One page with five views (`?view=records`, `payments`, `check`, `hours`; without it, what is connected). The daily screens themselves do not change and know nothing of it.

- **What is connected** lists the areas of daily work. Connecting (`CanSwitchFinanceDailyWork`) takes a first day, today or later; disconnecting needs a reason. An area another company uses offers nothing.
- **Records** opens on those that need a person. Each says what became of it, with its entries. A person can have it read again, close it without an entry, or write off goods that did not arrive (`CanSettleFinanceDailyFact`).
- **Payments to confirm** (`CanConfirmFinancePaymentPaid`, the key of payment runs) asks for the day the money moved, the bank account when the company has one, and the amount on the account when that keeps another currency. The person who recorded a payment is not offered it.
- **Nightly check** shows what the last comparison found. A missing record can be brought in (`CanRecordMissingFinanceFact`), and the comparison started by hand (`CanRunFinanceDailyCheck`).
- **Hours of batches** are entered against a work centre with an approved rate (`CanCreateFinanceBatchHours`) and decided by another person (`CanApproveFinanceBatchHours`, `CanRejectFinanceBatchHours`).
- The numbers in `lib/daily.ts` follow the server's order. The month close links its task "Daily records are in the books" to this page.

## Financial statements

One page shows the profit and loss, the balance sheet or the trial balance (`?view=profit-and-loss`, `balance-sheet`, `trial-balance`).

- The address holds the company, view, dates and comparison (`from`, `to`, `compare`, `compareFrom`, `compareTo`). What it leaves out is filled in and written back, so a copied link opens the same statement on a later day. The balance sheet and trial balance use `to` only.
- The profit and loss opens from the start of the financial year to today, or to the last day of the books. `compare=previous` means the period just before of equal length: whole calendar months step back by months, other periods by days. For a balance sheet it is the end of the previous month.
- The server sends the rows in order and calculates every total. The page adds nothing up. Amounts below zero stand in brackets.
- **Places.** Each account has a place in the statements, chosen on the accounts page from those that fit its type (`groupOptions` in `lib/ledger.ts`, in the server's order). A place can be changed, not taken away. Accounts without one are marked in the list, shown as not placed in the statements, and named by the readiness check. A closed account can still move to another place, but its name stays and it offers no other action. A setup pack gives a place to accounts that have none, closed ones too.
- **Lines behind a figure.** An account opens its lines for people with `CanViewFinanceEntries`: opening balance, each line with the balance after it and its source, and closing balance. From a balance sheet or trial balance the lines begin at the start of the financial year. The address keeps the statement's choices, which is how "Back to the statement" returns to it.
- **Export** needs `CanExportFinanceStatements`, checked again right before the request to `/statements/export`. The notice "Preview, not official books", company, dates, currency, person and time are on both sheets of the file.

## Company setup

- A new practice company starts from a country pack and a kind of business, or from none, and opens its setup page.
- The readiness list comes from the server. `lib/setup.ts` names each check, in the server's order, and the step that settles it. A step is offered only to people who hold the keys of what it opens.
- Settings and packs need `CanEditFinanceCompanySettings`. A pack shows the accounts and posting rules it adds, the accounts it gives a place in the statements and the ones it leaves before anything is sent; the request carries the versions the person saw, so a change by someone else is refused.
- The choices that cannot change (currency, financial year, kind) are listed beside the settings.
- The Practice part fills an empty practice company with the sample story (`CanLoadFinanceSampleData`) or empties it again (`CanResetFinancePracticeCompany`). Reset asks first, because it cannot be undone.

## Facts and posting rules

- ORYX posts facts in the background. The facts page opens on those still waiting, each with the server's reason, and looks again every three seconds while a fact has not been tried yet.
- **Set aside** needs a reason and keeps the fact on record; **Bring back** makes it wait again.
- An entry ORYX wrote names its fact and rule version instead of an approver.
- A decided rule never changes. **Prepare next version** starts from the rule shown. Its preparer is not offered Approve.
- The numbers in `lib/facts.ts` (kinds of fact) and `accountRoles` follow the server's order. Those of payroll have numbers of their own (uses 80 to 89, facts 110 to 113, checks 38 and 39) and are looked up by number, never by position.
