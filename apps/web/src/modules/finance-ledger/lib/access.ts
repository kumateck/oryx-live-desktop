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
/** The form for an asset reads its choices with the view key. */
export const assetsAccess = page(k.viewAssets);
export const newAssetAccess = page(k.viewAssets, k.buyAsset);
export const takeOnAssetAccess = page(k.viewAssets, k.takeOnAsset);
export const assetClassesAccess = page(k.viewAssetClasses);
export const assetReportsAccess = page(k.viewAssetReport);
export const depreciationAccess = page(k.viewDepreciation);
export const taxBookAccess = page(k.viewTaxBook);
export const countsAccess = page(k.viewCounts);
export const leasesAccess = page(k.viewLeases);
export const newLeaseAccess = page(k.viewLeases, k.createLease);
export const leaseInterestAccess = page(k.viewLeaseInterest);
export const leaseReportAccess = page(k.viewLeaseReport);
export const leaseRulesAccess = page(k.viewLeaseRules);
export const factsAccess = page(k.viewFacts);
export const rulesAccess = page(k.viewRules);
