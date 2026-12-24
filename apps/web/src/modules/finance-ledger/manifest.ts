import type { ModuleManifest } from "../contract";
import { accountsAccess, companiesAccess, entriesAccess, factsAccess, labourCostAccess, movementsAccess, newEntryAccess, openItemsAccess, partiesAccess, payrollAccess, payrollDebtsAccess, payrollSetupAccess, productionRatesAccess, provisionsAccess, ratesAccess, rulesAccess, statementsAccess, stockValueAccess } from "./lib/access";
// The books of each company: accounts, exchange rates, entries, open items, stock value and the financial statements. A preview until official books exist.
export const manifest = {
  id: "finance-ledger", label: "Finance ledger", root: "/finance-ledger", order: 12,
  access: companiesAccess, routes: [
    { pattern: "/finance-ledger", access: companiesAccess },
    { pattern: "/finance-ledger/setup", access: companiesAccess },
    { pattern: "/finance-ledger/accounts", access: accountsAccess },
    { pattern: "/finance-ledger/rates", access: ratesAccess },
    { pattern: "/finance-ledger/entries", access: entriesAccess },
    { pattern: "/finance-ledger/entries/new", access: newEntryAccess },
    { pattern: "/finance-ledger/entries/:id", access: entriesAccess },
    { pattern: "/finance-ledger/open-items", access: openItemsAccess },
    { pattern: "/finance-ledger/parties", access: partiesAccess },
    { pattern: "/finance-ledger/stock-value", access: stockValueAccess },
    { pattern: "/finance-ledger/stock-value/:id", access: stockValueAccess },
    { pattern: "/finance-ledger/production-rates", access: productionRatesAccess },
    { pattern: "/finance-ledger/waiting", access: factsAccess },
    { pattern: "/finance-ledger/rules", access: rulesAccess },
    { pattern: "/finance-ledger/accounts/:id/movements", access: movementsAccess },
    { pattern: "/finance-ledger/statements", access: statementsAccess },
    { pattern: "/finance-ledger/payroll", access: payrollAccess },
    { pattern: "/finance-ledger/payroll/:id", access: payrollAccess },
    { pattern: "/finance-ledger/payroll-debts", access: payrollDebtsAccess },
    { pattern: "/finance-ledger/payroll-setup", access: payrollSetupAccess },
    { pattern: "/finance-ledger/staff-provisions", access: provisionsAccess },
    { pattern: "/finance-ledger/labour-cost", access: labourCostAccess },
  ],
} satisfies ModuleManifest<"finance-ledger", "/finance-ledger">;
