import type { AccessRule } from "@/shared/auth/access";
import { ledgerKeys as k } from "./ledger";

// Every page first reads the companies the person may open, so each also needs that view key beside its own.
const page = (...permissions: string[]): AccessRule => ({ kind: "all", permissions: [k.viewCompanies, ...permissions] });
export const companiesAccess = page();
export const accountsAccess = page(k.viewAccounts);
export const ratesAccess = page(k.viewRates);
export const entriesAccess = page(k.viewEntries);
/** Preparing an entry means choosing accounts, so the form also reads the account list. */
export const newEntryAccess = page(k.viewAccounts, k.createEntry);
export const statementsAccess = page(k.viewStatements);
/** The lines behind a figure are entries, so they need the entries key, not the statements key. */
export const movementsAccess = page(k.viewEntries);
/** Customers and suppliers are two tabs with a key each, so either one opens the page; each tab checks its own. */
export const openItemsAccess: AccessRule = { kind: "all", permissions: [k.viewCompanies], anyPermissions: [k.viewReceivables, k.viewPayables] };
export const partiesAccess = page(k.viewParties);
export const stockValueAccess = page(k.viewStockValue);
export const productionRatesAccess = page(k.viewProductionRates);
export const factsAccess = page(k.viewFacts);
export const rulesAccess = page(k.viewRules);
export const ownExpensesAccess = page(k.viewOwnExpenses);
export const claimsAccess = page(k.viewClaims);
/** The forms with costs choose types, currencies and projects, which come from the expense setup. */
export const newClaimAccess = page(k.viewExpenseSetup, k.createClaim);
/** Only the person who made a claim can change it, so the form reads it from their own expenses. */
export const editClaimAccess = page(k.viewExpenseSetup, k.viewOwnExpenses, k.editClaim);
export const advancesAccess = page(k.viewAdvances);
export const newAdvanceAccess: AccessRule = { kind: "all", permissions: [k.viewExpenseSetup, k.createAdvance] };
export const pettyCashAccess = page(k.viewPettyCash);
export const newVoucherAccess = page(k.viewPettyCash, k.viewExpenseSetup, k.createVoucher);
export const billsAccess = page(k.viewBills);
export const newBillAccess = page(k.viewExpenseSetup, k.createBill);
export const prepaidAccess = page(k.viewPrepaid);
export const projectsAccess = page(k.viewProjects);
/** Choosing the account of an asset reads the accounts of the expense setup. */
export const newTreatmentAccess: AccessRule = { kind: "all", permissions: [k.viewExpenseSetup, k.createTreatment] };
export const expenseSetupAccess = page(k.viewExpenseSetup);
export const expenseBalancesAccess = page(k.viewExpenseBalances);
