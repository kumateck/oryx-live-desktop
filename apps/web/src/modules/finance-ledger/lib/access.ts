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
export const costCentresAccess = page(k.viewCostCentres);
export const budgetsAccess = page(k.viewBudgets);
/** Finance sees every figure and a manager their own cost centres; either key opens the page and the server answers for that key. */
export const comparisonAccess: AccessRule = { kind: "all", permissions: [k.viewCompanies], anyPermissions: [k.viewBudgets, k.viewOwnBudget] };
export const traceAccess = page(k.viewTrace);
export const dailyWorkAccess: AccessRule = { kind: "all", permissions: [k.viewCompanies], anyPermissions: [k.viewDaily, k.viewBatchHours] };
export const recallAccess = page(k.viewRecall);
export const batchProfitAccess = page(k.viewBatchProfit);
export const productionRatesAccess = page(k.viewProductionRates);
export const closeAccess = page(k.viewClose);
export const settingsAccess = page(k.viewSettings);
export const taxAccess = page(k.viewTax);
/** A document needs its tax code, its supplier or customer, and its account. */
export const newTaxDocumentAccess = page(k.viewTax, k.viewTaxCodes, k.viewAccounts, k.viewParties, k.createTaxDocument);
export const taxCodesAccess = page(k.viewTaxCodes);
export const taxReturnsAccess = page(k.viewTaxReturns);
export const taxDetailsAccess = page(k.viewTaxParties);
export const incomeTaxAccess = page(k.viewIncomeTax);
export const newIncomeTaxAccess = page(k.viewIncomeTax, k.viewTaxCodes, k.createIncomeTax);
export const bankAccountsAccess = page(k.viewBankAccounts);
export const bankDetailsAccess = page(k.viewBankDetails);
/** Payments and holds are two tabs with a key each, so either one opens the page; each tab checks its own. */
export const paymentsAccess: AccessRule = { kind: "all", permissions: [k.viewCompanies], anyPermissions: [k.viewPayments, k.viewHolds] };
export const paymentRunAccess = page(k.viewPayments);
/** Preparing payments and agreeing with the bank both start from the list of bank accounts. */
export const newPaymentsAccess = page(k.viewBankAccounts, k.createPayments);
/** What is posted and what waits for a second person are two views with a key each, so either one opens the page. */
export const receiptsAccess: AccessRule = { kind: "all", permissions: [k.viewCompanies], anyPermissions: [k.viewReceipts, k.viewWaitingReceipts] };
export const transfersAccess: AccessRule = { kind: "all", permissions: [k.viewCompanies], anyPermissions: [k.viewTransfers, k.viewWaitingTransfers] };
export const paymentSettingsAccess = page(k.viewPaymentSettings);
export const paymentFilesAccess = page(k.viewBankAccounts, k.viewFileSetups);
export const reconciliationAccess = page(k.viewBankAccounts, k.viewBank);
export const cashAccess = page(k.viewCash);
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
export const rebatesAccess = page(k.viewRebates);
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
export const payrollAccess = page(k.viewPayroll);
export const payrollDebtsAccess = page(k.viewPayrollDebts);
export const payrollSetupAccess = page(k.viewPayrollSetup);
export const provisionsAccess = page(k.viewProvisions);
export const labourCostAccess = page(k.viewLabourCost);
export const dealingsAccess = page(k.viewDealings);
export const groupGoodsAccess = page(k.viewGroupGoods);
/** The form chooses among the other companies, the batches and the open dealings, which are read with the view key. */
export const newDealingAccess = page(k.viewDealings, k.createDealing);
// Pages of a group read the groups of the person, not the companies. Belonging to a group opens no company.
const groupPage = (...permissions: string[]): AccessRule => ({ kind: "all", permissions: [k.viewGroups, ...permissions] });
export const groupsAccess = groupPage();
export const groupRatesAccess = groupPage(k.viewGroupRates);
export const groupAccountsAccess = groupPage(k.viewGroupAccounts);
export const groupBalancesAccess = groupPage(k.viewGroupBalances);
export const groupEntriesAccess = groupPage(k.viewGroupEntries);
/** An entry chooses among the group accounts. */
export const newGroupEntryAccess = groupPage(k.viewGroupAccounts, k.viewGroupEntries, k.createGroupEntry);
export const groupStatementsAccess = groupPage(k.viewGroupStatements);
export const loansAccess = page(k.viewLoans);
export const creditsAccess = page(k.viewCredits);
export const guaranteesAccess = page(k.viewGuarantees);
export const facilitiesAccess = page(k.viewFacilities);
export const fundingPaymentsAccess = page(k.viewFundingPayments);
export const fundingDueAccess = page(k.viewFundingDue);
export const fundingProofAccess = page(k.viewFundingProof);
export const covenantsAccess = page(k.viewCovenants);
export const fundingSettingsAccess = page(k.viewFundingSettings);
export const creditAccess = page(k.viewCredit);
export const creditRuleAccess = page(k.viewCreditRule);
export const collectionsAccess = page(k.viewCollections);
/** The page searches the customer among the names of the books. */
export const customerStatementAccess = page(k.viewParties, k.viewCustomerStatement);
export const disputesAccess = page(k.viewDisputes);
export const creditLossesAccess = page(k.viewLosses);
export const writeOffsAccess = page(k.viewWriteOffs);
