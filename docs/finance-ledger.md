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
| Production rates | `/finance-ledger/production-rates` | `CanViewFinanceProductionRates` |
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
