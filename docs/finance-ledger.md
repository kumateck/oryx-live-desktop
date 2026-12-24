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
| Month close | `/finance-ledger/close` | `CanViewFinanceClose` |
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

## Month close

`?period=` names the month; without it the page shows the one to close next. The server works out every task (its name, what it found and its state), so a new check of another part shows here without a change.

- **To sign** needs a result and what proves it (`CanSignFinanceCloseTask`). The form sends back the mark of the figures shown (`seen`), and the server refuses when they changed meanwhile. A signature that no longer fits the books shows "Sign again".
- **Put right first** cannot be signed. The task links to the page where it is put right, for people who may open that page.
- Close month (`CanCloseFinancePeriod`) is offered once every task is ready, and not to a person who signed one. Only the last closed month offers "Open again" (`CanRequestFinancePeriodReopening`); another person approves (`CanApproveFinancePeriodReopening`) or rejects it (`CanRejectFinancePeriodReopening`).
- **Other currencies at the closing rate** shows each open balance, its rate and the difference, and posts it (`CanPostFinanceRevaluation`). It is taken back on the next day.
- **Year end:** open the next year (`CanOpenFinanceYear`), then prepare the entry that moves the profit to retained earnings (`CanPrepareFinanceYearTransfer`). That is offered once every month of the year is closed and the next year is open.
- Numbers of uses and kinds of fact that come after the first ones are listed by the server's number (`laterRoles`, `laterTypes`), because each part of the ledger brings its own.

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

## Stock value and batch cost

The stock value page shows what goods are worth on any day (`asOf`), place by place, and the batches behind it (`place=quarantine`, `materials`, `production`, `finished`). The header search finds a batch or an item.

- **Proof.** Beside the value of the batches stands the balance of the ledger accounts. If they ever differ, the page says so in red. Entries by hand and older entries have a column of their own, **without a batch**.
- **Value** is what the books say, by the company's cost method. **Actual cost** is what this batch itself cost. With the cost of each batch as the method, the two are the same.
- A batch opens its cost: what it cost, where that cost is now (the two tables have the same total), what it was made from, what it was used in, and its history. A batch in production has no cost per unit yet.
- An entry that moved goods lists its batches. The link to a batch needs `CanViewFinanceStockValue`.
- **Production rates** say what an hour of labour or overhead costs a batch: the cost of a month divided by the hours of a normal month. One person enters a rate (`CanCreateFinanceProductionRate`), another approves (`CanApproveFinanceProductionRate`) or rejects it (`CanRejectFinanceProductionRate`).
- The cost method is in the company settings until the first goods move. After that the field is gone and the setup page says why.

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
