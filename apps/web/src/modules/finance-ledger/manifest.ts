import type { ModuleManifest } from "../contract";
import { accountsAccess, closeAccess, companiesAccess, entriesAccess, factsAccess, incomeTaxAccess, movementsAccess, newEntryAccess, newIncomeTaxAccess, openItemsAccess, partiesAccess, productionRatesAccess, ratesAccess, rulesAccess, settingsAccess, statementsAccess, stockValueAccess, taxAccess, taxCodesAccess, taxDetailsAccess, taxReturnsAccess } from "./lib/access";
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
    { pattern: "/finance-ledger/close", access: closeAccess },
    { pattern: "/finance-ledger/settings", access: settingsAccess },
    { pattern: "/finance-ledger/tax", access: taxAccess },
    { pattern: "/finance-ledger/tax-codes", access: taxCodesAccess },
    { pattern: "/finance-ledger/tax-returns", access: taxReturnsAccess },
    { pattern: "/finance-ledger/tax-details", access: taxDetailsAccess },
    { pattern: "/finance-ledger/income-tax", access: incomeTaxAccess },
    { pattern: "/finance-ledger/income-tax/new", access: newIncomeTaxAccess },
    { pattern: "/finance-ledger/income-tax/:id", access: incomeTaxAccess },
    { pattern: "/finance-ledger/waiting", access: factsAccess },
    { pattern: "/finance-ledger/rules", access: rulesAccess },
    { pattern: "/finance-ledger/accounts/:id/movements", access: movementsAccess },
    { pattern: "/finance-ledger/statements", access: statementsAccess },
  ],
} satisfies ModuleManifest<"finance-ledger", "/finance-ledger">;
