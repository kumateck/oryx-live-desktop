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
export const closeAccess = page(k.viewClose);
export const factsAccess = page(k.viewFacts);
export const rulesAccess = page(k.viewRules);
export const loansAccess = page(k.viewLoans);
export const creditsAccess = page(k.viewCredits);
export const guaranteesAccess = page(k.viewGuarantees);
export const facilitiesAccess = page(k.viewFacilities);
export const fundingPaymentsAccess = page(k.viewFundingPayments);
export const fundingDueAccess = page(k.viewFundingDue);
export const fundingProofAccess = page(k.viewFundingProof);
export const covenantsAccess = page(k.viewCovenants);
export const fundingSettingsAccess = page(k.viewFundingSettings);
