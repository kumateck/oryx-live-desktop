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
| Stock value | `/finance-ledger/stock-value` and `/:id` | `CanViewFinanceStockValue` |
| Production rates | `/finance-ledger/production-rates` | `CanViewFinanceProductionRates` |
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

## Open items

One page shows what customers owe, what suppliers and other creditors are owed, and claims on suppliers, on any day (`?view=customers`, `suppliers`, `claims`, `asOf`, `party`, `settled=yes`). Either key opens the page. Each tab has its own, and nothing of a tab the person may not open is asked from the server.

- **Proof.** Above the ageing stands each ledger account with its balance on the same day. If the items ever differ from it, the page says so in red. The server works out both; the page adds nothing up.
- Amounts below zero stand in brackets: money and credits that are not matched yet. They have their own column and are never taken off a late bill silently.
- A name opens its items, as they stood on that day. An item offers matching (`CanAllocateFinancePayment`), what it was matched with, and its entry.
- **Matching** starts from one item and shows the other side of the same name and account, as open now. Amounts are in the currency of each document. In one currency the first item takes the sum of the others; between currencies the person says how much of it this is. The page asks the server for the exchange difference first (`/matches/preview`) and sends the match only after the person has seen it. Changed amounts get a new request number; the same request sent again after a lost answer does not match twice.
- **Undo** (`CanReverseFinanceAllocation`) needs a day and a reason. The days before it do not change.
- **New entry** asks for the customer or supplier, document and due date on lines whose account holds open items (`control`). Choosing a name needs `CanViewFinanceParties`.
- Names come by themselves with the facts ORYX posts. The customers and suppliers page adds one for entries by hand (`CanCreateFinanceParty`) and changes a name or its payment days (`CanEditFinanceParty`).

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
- The numbers in `lib/facts.ts` (kinds of fact) and `accountRoles` follow the server's order.
