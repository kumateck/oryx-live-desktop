import { z } from "zod";
import { formatDate } from "@/shared/format/dates";

export const ledgerKeys = {
  viewCompanies: "CanViewFinanceCompanies", createCompany: "CanCreateFinanceCompany", editSettings: "CanEditFinanceCompanySettings", assignPeople: "CanAssignFinanceCompanyAccess",
  viewAccounts: "CanViewFinanceAccounts", createAccount: "CanCreateFinanceAccount", editAccount: "CanEditFinanceAccount", editRoles: "CanEditFinanceAccountRoles", closeAccount: "CanCloseFinanceAccount",
  viewRates: "CanViewFinanceRates", createRate: "CanCreateFinanceRate", approveRate: "CanApproveFinanceRate", rejectRate: "CanRejectFinanceRate",
  viewEntries: "CanViewFinanceEntries", createEntry: "CanCreateFinanceEntry", approveEntry: "CanApproveFinanceEntry", rejectEntry: "CanRejectFinanceEntry", reverseEntry: "CanReverseFinanceEntry",
  viewStatements: "CanViewFinanceStatements", exportStatements: "CanExportFinanceStatements",
  viewPayables: "CanViewFinancePayableItems", viewReceivables: "CanViewFinanceReceivableItems", matchItems: "CanAllocateFinancePayment", undoMatch: "CanReverseFinanceAllocation",
  viewParties: "CanViewFinanceParties", createParty: "CanCreateFinanceParty", editParty: "CanEditFinanceParty",
  viewStockValue: "CanViewFinanceStockValue", viewProductionRates: "CanViewFinanceProductionRates", createProductionRate: "CanCreateFinanceProductionRate", approveProductionRate: "CanApproveFinanceProductionRate", rejectProductionRate: "CanRejectFinanceProductionRate",
  viewRules: "CanViewFinancePostingRules", createRule: "CanCreateFinancePostingRule", approveRule: "CanApproveFinancePostingRule", rejectRule: "CanRejectFinancePostingRule",
  viewSettings: "CanViewFinanceSettings", changeSettings: "CanChangeFinanceSettings", approveSettings: "CanApproveFinanceSettings", rejectSettings: "CanRejectFinanceSettings",
  viewClose: "CanViewFinanceClose", signTask: "CanSignFinanceCloseTask", postRevaluation: "CanPostFinanceRevaluation", closeMonth: "CanCloseFinancePeriod", askReopening: "CanRequestFinancePeriodReopening", approveReopening: "CanApproveFinancePeriodReopening",
  rejectReopening: "CanRejectFinancePeriodReopening", openYear: "CanOpenFinanceYear", moveProfit: "CanPrepareFinanceYearTransfer",
  viewTaxCodes: "CanViewFinanceTaxCodes", createTaxCode: "CanCreateFinanceTaxCode", approveTaxCode: "CanApproveFinanceTaxCode", rejectTaxCode: "CanRejectFinanceTaxCode",
  viewTax: "CanViewFinanceTaxReports", createTaxDocument: "CanCreateFinanceTaxDocument", editTaxEvidence: "CanEditFinanceTaxEvidence", issueTaxCertificate: "CanIssueFinanceTaxCertificate",
  viewTaxParties: "CanViewFinanceTaxParties", editTaxParty: "CanEditFinanceTaxParty", viewTaxReturns: "CanViewFinanceTaxReturns", createTaxReturn: "CanCreateFinanceTaxReturn",
  approveTaxReturn: "CanApproveFinanceTaxReturn", rejectTaxReturn: "CanRejectFinanceTaxReturn", recordTaxFiling: "CanRecordFinanceTaxFiling", createTaxPayment: "CanCreateFinanceTaxPayment",
  viewIncomeTax: "CanViewFinanceIncomeTax", createIncomeTax: "CanCreateFinanceIncomeTax", approveIncomeTax: "CanApproveFinanceIncomeTax", rejectIncomeTax: "CanRejectFinanceIncomeTax",
  editTaxLabels: "CanEditFinanceTaxAccountLabels",
  viewBankAccounts: "CanViewFinanceBankAccounts", createBankAccount: "CanCreateFinanceBankAccount", editBankLimits: "CanEditFinanceBankAccountLimits", approveBankAccount: "CanApproveFinanceBankAccount",
  rejectBankAccount: "CanRejectFinanceBankAccount", closeBankAccount: "CanCloseFinanceBankAccount", viewBankNumbers: "CanViewFinanceBankNumbers", viewBankDetails: "CanViewFinancePartyBankDetails",
  createBankDetail: "CanCreateFinancePartyBankDetail", approveBankDetail: "CanApproveFinancePartyBankDetail", rejectBankDetail: "CanRejectFinancePartyBankDetail",
  endBankDetail: "CanEndFinancePartyBankDetail", viewPayments: "CanViewFinancePaymentRuns", createPayments: "CanCreateFinancePaymentRun", approvePayments: "CanApproveFinancePaymentRun",
  rejectPayments: "CanRejectFinancePaymentRun", exportPaymentFile: "CanExportFinancePaymentFile", sendPayment: "CanSendFinancePayment", confirmPayment: "CanConfirmFinancePaymentPaid",
  failPayment: "CanRecordFinancePaymentFailure", returnPayment: "CanRecordFinancePaymentReturn", viewHolds: "CanViewFinancePaymentHolds", holdPayment: "CanHoldFinancePayment",
  releaseHold: "CanReleaseFinancePaymentHold", viewReceipts: "CanViewFinanceReceipts", recordReceipt: "CanRecordFinanceReceipt", returnReceipt: "CanRecordFinanceReceiptReturn",
  viewTransfers: "CanViewFinanceBankTransfers", recordTransfer: "CanRecordFinanceBankTransfer", viewWaitingReceipts: "CanViewWaitingFinanceReceipts", approveReceipt: "CanApproveFinanceReceipt",
  rejectReceipt: "CanRejectFinanceReceipt", viewWaitingTransfers: "CanViewWaitingFinanceBankTransfers", approveTransfer: "CanApproveFinanceBankTransfer", rejectTransfer: "CanRejectFinanceBankTransfer",
  viewPaymentSettings: "CanViewFinancePaymentSettings", editPaymentSettings: "CanEditFinancePaymentSettings", approvePaymentSettings: "CanApproveFinancePaymentSettings",
  rejectPaymentSettings: "CanRejectFinancePaymentSettings", viewFileSetups: "CanViewFinancePaymentFileSetups", editFileSetup: "CanEditFinancePaymentFileSetup",
  approveFileSetup: "CanApproveFinancePaymentFileSetup", rejectFileSetup: "CanRejectFinancePaymentFileSetup", viewBank: "CanViewFinanceBankReconciliation",
  importStatement: "CanImportFinanceBankStatement", matchBankLine: "CanMatchFinanceBankLine", undoBankMatch: "CanUndoFinanceBankMatch", postBankCost: "CanPostFinanceBankCharge",
  explainBankLine: "CanExplainFinanceBankLine", prepareBank: "CanPrepareFinanceBankReconciliation", approveBank: "CanApproveFinanceBankReconciliation", rejectBank: "CanRejectFinanceBankReconciliation",
  reopenBank: "CanReopenFinanceBankReconciliation", viewCash: "CanViewFinanceCashPosition",
  viewOwnExpenses: "CanViewOwnFinanceExpenses", viewClaims: "CanViewFinanceExpenseClaims", createClaim: "CanCreateFinanceExpenseClaim", editClaim: "CanEditFinanceExpenseClaim",
  submitClaim: "CanSubmitFinanceExpenseClaim", approveClaim: "CanApproveFinanceExpenseClaim", rejectClaim: "CanRejectFinanceExpenseClaim", enterForOthers: "CanEnterFinanceExpensesForOthers",
  withdrawExpense: "CanWithdrawFinanceExpenseDocument", approveException: "CanApproveFinanceExpenseException", uploadReceipt: "CanUploadFinanceExpenseReceipt",
  viewReceipt: "CanViewFinanceExpenseReceipt", viewAdvances: "CanViewFinanceStaffAdvances", createAdvance: "CanCreateFinanceStaffAdvance", approveAdvance: "CanApproveFinanceStaffAdvance",
  rejectAdvance: "CanRejectFinanceStaffAdvance", payAdvance: "CanPayFinanceStaffAdvance", createReturn: "CanCreateFinanceAdvanceReturn", approveReturn: "CanApproveFinanceAdvanceReturn",
  rejectReturn: "CanRejectFinanceAdvanceReturn", viewPettyCash: "CanViewFinancePettyCash", createBox: "CanCreateFinancePettyCashBox", editBox: "CanEditFinancePettyCashBox",
  createVoucher: "CanCreateFinancePettyCashVoucher", approveVoucher: "CanApproveFinancePettyCashVoucher", rejectVoucher: "CanRejectFinancePettyCashVoucher",
  createCashTransfer: "CanCreateFinancePettyCashTransfer", approveCashTransfer: "CanApproveFinancePettyCashTransfer", rejectCashTransfer: "CanRejectFinancePettyCashTransfer",
  createCashCount: "CanCreateFinancePettyCashCount", approveCashCount: "CanApproveFinancePettyCashCount", rejectCashCount: "CanRejectFinancePettyCashCount", viewBills: "CanViewFinanceServiceBills",
  createBill: "CanCreateFinanceServiceBill", approveBill: "CanApproveFinanceServiceBill", rejectBill: "CanRejectFinanceServiceBill", viewPrepaid: "CanViewFinancePrepaidCosts",
  createPrepaidEnd: "CanCreateFinancePrepaidEnd", approvePrepaidEnd: "CanApproveFinancePrepaidEnd", rejectPrepaidEnd: "CanRejectFinancePrepaidEnd", viewProjects: "CanViewFinanceProjects",
  createProject: "CanCreateFinanceProject", editProject: "CanEditFinanceProject", createTreatment: "CanCreateFinanceProjectTreatment", approveTreatment: "CanApproveFinanceProjectTreatment",
  rejectTreatment: "CanRejectFinanceProjectTreatment", viewExpenseSetup: "CanViewFinanceExpenseSetup", createExpenseType: "CanCreateFinanceExpenseCategory",
  editExpenseType: "CanEditFinanceExpenseCategory", editExpenseRules: "CanEditFinanceExpenseSettings", approveExpenseRules: "CanApproveFinanceExpenseSettings",
  rejectExpenseRules: "CanRejectFinanceExpenseSettings", createAllowance: "CanCreateFinanceTravelAllowance", approveAllowance: "CanApproveFinanceTravelAllowance",
  rejectAllowance: "CanRejectFinanceTravelAllowance", viewExpenseBalances: "CanViewFinanceExpenseBalances",
  viewCredit: "CanViewFinanceCredit", createLimit: "CanCreateFinanceCreditLimit", approveLimit: "CanApproveFinanceCreditLimit", rejectLimit: "CanRejectFinanceCreditLimit", viewCreditRule: "CanViewFinanceCreditRule", editCreditRule: "CanEditFinanceCreditRule",
  approveCreditRule: "CanApproveFinanceCreditRule", rejectCreditRule: "CanRejectFinanceCreditRule", createRelease: "CanCreateFinanceCreditRelease", approveRelease: "CanApproveFinanceCreditRelease", rejectRelease: "CanRejectFinanceCreditRelease", endRelease: "CanEndFinanceCreditRelease",
  viewDeliveryCredit: "CanViewFinanceDeliveryCredit", viewCollections: "CanViewFinanceCollections", createNote: "CanCreateFinanceCollectionNote", createPromise: "CanCreateFinancePromise", cancelPromise: "CanCancelFinancePromise", editLevels: "CanEditFinanceReminderLevels",
  createReminder: "CanCreateFinanceReminder", confirmReminder: "CanConfirmFinanceReminder", cancelReminder: "CanCancelFinanceReminder", viewCustomerStatement: "CanViewFinanceCustomerStatement", exportCustomerStatement: "CanExportFinanceCustomerStatement",
  viewDisputes: "CanViewFinanceDisputes", createDispute: "CanCreateFinanceDispute", assignDispute: "CanAssignFinanceDispute", settleDispute: "CanSettleFinanceDispute",
  viewLosses: "CanViewFinanceExpectedLosses", editLossRates: "CanEditFinanceLossRates", approveLossRates: "CanApproveFinanceLossRates", rejectLossRates: "CanRejectFinanceLossRates", createLoss: "CanCreateFinanceExpectedLoss", approveLoss: "CanApproveFinanceExpectedLoss", rejectLoss: "CanRejectFinanceExpectedLoss",
  viewWriteOffs: "CanViewFinanceWriteOffs", createWriteOff: "CanCreateFinanceWriteOff", approveWriteOff: "CanApproveFinanceWriteOff", rejectWriteOff: "CanRejectFinanceWriteOff", createRecovery: "CanCreateFinanceWriteOffRecovery", approveRecovery: "CanApproveFinanceWriteOffRecovery", rejectRecovery: "CanRejectFinanceWriteOffRecovery",
  viewAssets: "CanViewFinanceAssets", buyAsset: "CanCreateFinanceAsset", takeOnAsset: "CanTakeOnFinanceAsset", editAsset: "CanEditFinanceAssetDetails", addAssetCost: "CanAddFinanceAssetCost",
  useAsset: "CanPutFinanceAssetInUse", changeAssetLife: "CanChangeFinanceAssetLife", revalueAsset: "CanRevalueFinanceAsset", impairAsset: "CanImpairFinanceAsset",
  restoreAsset: "CanRestoreFinanceAssetValue", disposeAsset: "CanDisposeFinanceAsset", moveAsset: "CanMoveFinanceAsset", approveAssetChange: "CanApproveFinanceAssetChange",
  rejectAssetChange: "CanRejectFinanceAssetChange", viewAssetClasses: "CanViewFinanceAssetClasses", createAssetClass: "CanCreateFinanceAssetClass", editAssetClass: "CanEditFinanceAssetClass",
  changeClassRules: "CanChangeFinanceAssetClassRules", approveClassRules: "CanApproveFinanceAssetClassRules", rejectClassRules: "CanRejectFinanceAssetClassRules",
  viewAssetReport: "CanViewFinanceAssetReport", viewDepreciation: "CanViewFinanceDepreciation", prepareDepreciation: "CanPrepareFinanceDepreciation", approveDepreciation: "CanApproveFinanceDepreciation",
  rejectDepreciation: "CanRejectFinanceDepreciation", viewTaxBook: "CanViewFinanceAssetTaxBook", addTaxOpening: "CanAddFinanceAssetTaxOpening", removeTaxOpening: "CanRemoveFinanceAssetTaxOpening",
  prepareTaxYear: "CanPrepareFinanceAssetTaxYear", approveTaxYear: "CanApproveFinanceAssetTaxYear", rejectTaxYear: "CanRejectFinanceAssetTaxYear", viewCounts: "CanViewFinanceAssetCounts",
  startCount: "CanStartFinanceAssetCount", countAssets: "CanCountFinanceAssets", approveCount: "CanApproveFinanceAssetCount", viewLeases: "CanViewFinanceLeases", createLease: "CanCreateFinanceLease",
  approveLease: "CanApproveFinanceLease", rejectLease: "CanRejectFinanceLease", payLease: "CanRecordFinanceLeasePayment", changeLease: "CanChangeFinanceLease", endLease: "CanEndFinanceLease",
  viewLeaseRules: "CanViewFinanceLeaseRules", changeLeaseRules: "CanChangeFinanceLeaseRules", approveLeaseRules: "CanApproveFinanceLeaseRules", rejectLeaseRules: "CanRejectFinanceLeaseRules",
  approveLeaseChange: "CanApproveFinanceLeaseChange", rejectLeaseChange: "CanRejectFinanceLeaseChange", viewLeaseInterest: "CanViewFinanceLeaseInterest",
  prepareLeaseInterest: "CanPrepareFinanceLeaseInterest", approveLeaseInterest: "CanApproveFinanceLeaseInterest", rejectLeaseInterest: "CanRejectFinanceLeaseInterest",
  viewLeaseReport: "CanViewFinanceLeaseReport",
  viewPayroll: "CanViewFinancePayroll", importPayrollRun: "CanImportFinancePayrollRun", uploadPayrollSheet: "CanUploadFinancePayrollSheet", approvePayroll: "CanApproveFinancePayroll",
  rejectPayroll: "CanRejectFinancePayroll", viewPayrollDebts: "CanViewFinancePayrollDebts", viewPayrollSetup: "CanViewFinancePayrollMapping", editPayrollSetup: "CanEditFinancePayrollMapping",
  editPayrollPrivacy: "CanEditFinancePayrollPrivacy", approvePayrollPrivacy: "CanApproveFinancePayrollPrivacy", rejectPayrollPrivacy: "CanRejectFinancePayrollPrivacy",
  viewProvisions: "CanViewFinanceStaffProvisions", createProvision: "CanCreateFinanceStaffProvision", approveProvision: "CanApproveFinanceStaffProvision",
  rejectProvision: "CanRejectFinanceStaffProvision", viewLabourCost: "CanViewFinanceLabourCost",
  viewCostCentres: "CanViewFinanceCostCentres", createCostCentre: "CanCreateFinanceCostCentre", editCostCentre: "CanEditFinanceCostCentre",
  viewBudgets: "CanViewFinanceBudgets", viewOwnBudget: "CanViewFinanceOwnBudget", createBudget: "CanCreateFinanceBudget", editBudget: "CanEditFinanceBudget", importBudget: "CanImportFinanceBudget", exportBudget: "CanExportFinanceBudget",
  submitBudget: "CanSubmitFinanceBudget", approveBudget: "CanApproveFinanceBudget", rejectBudget: "CanRejectFinanceBudget", createMove: "CanCreateFinanceBudgetTransfer", approveMove: "CanApproveFinanceBudgetTransfer", rejectMove: "CanRejectFinanceBudgetTransfer",
  createForecast: "CanCreateFinanceForecast", editForecast: "CanEditFinanceForecast", submitForecast: "CanSubmitFinanceForecast", approveForecast: "CanApproveFinanceForecast", rejectForecast: "CanRejectFinanceForecast",
  editBudgetRules: "CanEditFinanceBudgetRules", approveBudgetRules: "CanApproveFinanceBudgetRules", rejectBudgetRules: "CanRejectFinanceBudgetRules", approveOverBudget: "CanApproveFinanceOverBudget",
  viewTrace: "CanViewFinanceTrace", viewRecall: "CanViewFinanceRecallValue", viewBatchProfit: "CanViewFinanceBatchProfit",
  viewGroups: "CanViewFinanceGroups", createGroup: "CanCreateFinanceGroup", editGroup: "CanEditFinanceGroupSettings", assignGroupPeople: "CanAssignFinanceGroupAccess",
  addGroupCompany: "CanAddFinanceGroupCompany", deletePracticeGroup: "CanDeleteFinancePracticeGroup", createOwnership: "CanCreateFinanceGroupOwnership", approveOwnership: "CanApproveFinanceGroupOwnership",
  rejectOwnership: "CanRejectFinanceGroupOwnership", viewGroupRates: "CanViewFinanceGroupRates", createGroupRate: "CanCreateFinanceGroupRate", approveGroupRate: "CanApproveFinanceGroupRate",
  rejectGroupRate: "CanRejectFinanceGroupRate", decideInflation: "CanDecideFinanceGroupInflation", viewGroupAccounts: "CanViewFinanceGroupAccounts", createGroupAccount: "CanCreateFinanceGroupAccount",
  editGroupAccount: "CanEditFinanceGroupAccount", matchGroupAccounts: "CanEditFinanceGroupAccountMatches", viewGroupGoods: "CanViewFinanceGroupGoods", linkGroupGoods: "CanLinkFinanceGroupGoods", undoGroupGoodsLink: "CanUndoFinanceGroupGoodsLink", viewDealings: "CanViewFinanceGroupDealings", createDealing: "CanCreateFinanceGroupDealing",
  approveDealing: "CanApproveFinanceGroupDealing", acceptDealing: "CanAcceptFinanceGroupDealing", disputeDealing: "CanDisputeFinanceGroupDealing", withdrawDealing: "CanWithdrawFinanceGroupDealing",
  askCancellation: "CanRequestFinanceGroupDealingCancellation", answerCancellation: "CanAcceptFinanceGroupDealingCancellation", viewGroupBalances: "CanViewFinanceGroupBalances", viewGroupEntries: "CanViewFinanceGroupEntries",
  createGroupEntry: "CanCreateFinanceGroupEntry", approveGroupEntry: "CanApproveFinanceGroupEntry", rejectGroupEntry: "CanRejectFinanceGroupEntry", viewGroupStatements: "CanViewFinanceGroupStatements",
  prepareGroupReport: "CanPrepareFinanceGroupReport", publishGroupReport: "CanPublishFinanceGroupReport", rejectGroupReport: "CanRejectFinanceGroupReport", exportGroupStatements: "CanExportFinanceGroupStatements",
  viewRebates: "CanViewFinanceRebates", createRebate: "CanCreateFinanceRebateAgreement", approveRebate: "CanApproveFinanceRebateAgreement", rejectRebate: "CanRejectFinanceRebateAgreement", endRebate: "CanEndFinanceRebateAgreement",
  recordRebate: "CanCreateFinanceRebateAccrual", approveRebateRecord: "CanApproveFinanceRebateAccrual", rejectRebateRecord: "CanRejectFinanceRebateAccrual", claimRebate: "CanCreateFinanceRebateClaim", creditRebate: "CanCreateFinanceRebateCredit",
  differRebate: "CanCreateFinanceRebateDifference", approveRebateDifference: "CanApproveFinanceRebateDifference", rejectRebateDifference: "CanRejectFinanceRebateDifference",
  viewDaily: "CanViewFinanceDailyWork", switchDaily: "CanSwitchFinanceDailyWork", runDailyCheck: "CanRunFinanceDailyCheck", recordMissing: "CanRecordMissingFinanceFact", settleDaily: "CanSettleFinanceDailyFact",
  viewBatchHours: "CanViewFinanceBatchHours", createBatchHours: "CanCreateFinanceBatchHours", approveBatchHours: "CanApproveFinanceBatchHours", rejectBatchHours: "CanRejectFinanceBatchHours",
  viewFacts: "CanViewFinanceWaitingEvents", retryFact: "CanRetryFinanceWaitingEvent", dismissFact: "CanDismissFinanceWaitingEvent", loadSample: "CanLoadFinanceSampleData", resetPractice: "CanResetFinancePracticeCompany",
  viewLoans: "CanViewFinanceLoans", createLoan: "CanCreateFinanceLoan", approveLoan: "CanApproveFinanceLoan", rejectLoan: "CanRejectFinanceLoan", editLoanTerms: "CanEditFinanceLoanTerms", approveLoanTerms: "CanApproveFinanceLoanTerms", rejectLoanTerms: "CanRejectFinanceLoanTerms",
  closeLoan: "CanCloseFinanceLoan", drawLoan: "CanRecordFinanceLoanDrawing", repayLoan: "CanCreateFinanceLoanRepayment", postInterest: "CanPostFinanceLoanInterest",
  viewCredits: "CanViewFinanceTradeCredits", createCredit: "CanCreateFinanceTradeCredit", approveCredit: "CanApproveFinanceTradeCredit", rejectCredit: "CanRejectFinanceTradeCredit", editCreditTerms: "CanEditFinanceTradeCreditTerms", approveCreditTerms: "CanApproveFinanceTradeCreditTerms",
  rejectCreditTerms: "CanRejectFinanceTradeCreditTerms", creditBankStep: "CanRecordFinanceTradeCreditBankStep", closeCredit: "CanCloseFinanceTradeCredit", receivePapers: "CanReceiveFinanceTradeDocuments", acceptPapers: "CanAcceptFinanceTradeDocuments",
  acceptDifferences: "CanAcceptFinanceTradeDocumentDifferences", refusePapers: "CanRefuseFinanceTradeDocuments", payPapers: "CanCreateFinanceTradeDocumentPayment",
  viewGuarantees: "CanViewFinanceGuarantees", createGuarantee: "CanCreateFinanceGuarantee", approveGuarantee: "CanApproveFinanceGuarantee", rejectGuarantee: "CanRejectFinanceGuarantee", editGuaranteeTerms: "CanEditFinanceGuaranteeTerms", approveGuaranteeTerms: "CanApproveFinanceGuaranteeTerms",
  rejectGuaranteeTerms: "CanRejectFinanceGuaranteeTerms", guaranteeBankStep: "CanRecordFinanceGuaranteeBankStep", closeGuarantee: "CanCloseFinanceGuarantee", callGuarantee: "CanCreateFinanceGuaranteeCall",
  viewFacilities: "CanViewFinanceFacilities", createFacility: "CanCreateFinanceFacility", editFacilityLimit: "CanEditFinanceFacilityLimit", approveFacilityLimit: "CanApproveFinanceFacilityLimit", rejectFacilityLimit: "CanRejectFinanceFacilityLimit", closeFacility: "CanCloseFinanceFacility",
  bankFee: "CanCreateFinanceBankFee", payMargin: "CanCreateFinanceMarginPayment", returnMargin: "CanRecordFinanceMarginReturn", viewFundingPayments: "CanViewFinanceFundingPayments", approveFundingPayment: "CanApproveFinanceFundingPayment", rejectFundingPayment: "CanRejectFinanceFundingPayment",
  viewFundingDue: "CanViewFinanceFundingDue", viewFundingProof: "CanViewFinanceFundingProof", viewCovenants: "CanViewFinanceCovenants", createCovenant: "CanCreateFinanceCovenant", confirmCovenant: "CanConfirmFinanceCovenantTest", endCovenant: "CanEndFinanceCovenant",
  viewFundingSettings: "CanViewFinanceFundingSettings", editFundingSettings: "CanEditFinanceFundingSettings", approveFundingSettings: "CanApproveFinanceFundingSettings", rejectFundingSettings: "CanRejectFinanceFundingSettings",
} as const;
const audit = (subModule: string) => ({ module: "Finance", subModule });
export const ledgerAudit = { companies: audit("Ledger Companies"), close: audit("Ledger Month Close"), settings: audit("Ledger Settings"), accounts: audit("Ledger Accounts"), rates: audit("Ledger Exchange Rates"), entries: audit("Ledger Entries"), statements: audit("Ledger Statements"), items: audit("Ledger Open Items"), parties: audit("Ledger Customers and Suppliers"), stock: audit("Ledger Stock Value"), productionRates: audit("Ledger Production Rates"), rules: audit("Ledger Posting Rules"), facts: audit("Ledger Facts"),
  taxCodes: audit("Ledger Tax Codes"), tax: audit("Ledger Tax Reports"), taxParties: audit("Ledger Tax Parties"), taxReturns: audit("Ledger Tax Returns"),
  incomeTax: audit("Ledger Income Tax"),
  bankAccounts: audit("Ledger Bank Accounts"), bankDetails: audit("Ledger Supplier Bank Details"), payments: audit("Ledger Payments"), receipts: audit("Ledger Receipts"),
  transfers: audit("Ledger Bank Transfers"), bank: audit("Ledger Bank Reconciliation"), cash: audit("Ledger Cash Position"), paymentSettings: audit("Ledger Payment Settings"),
  paymentFiles: audit("Ledger Payment Files"),
  expenses: audit("Ledger Expense Claims"), advances: audit("Ledger Staff Advances"), pettyCash: audit("Ledger Petty Cash"), bills: audit("Ledger Service Bills"),
  prepaid: audit("Ledger Prepaid Costs"), projects: audit("Ledger Projects"), expenseSetup: audit("Ledger Expense Setup"),
  assets: audit("Ledger Assets"), assetClasses: audit("Ledger Asset Classes"), assetReports: audit("Ledger Asset Reports"), depreciation: audit("Ledger Depreciation"),
  taxBook: audit("Ledger Asset Tax Book"), counts: audit("Ledger Asset Counts"), leases: audit("Ledger Leases"), leaseInterest: audit("Ledger Lease Interest"),
  leaseReport: audit("Ledger Lease Reports"),
  payroll: audit("Ledger Payroll"), payrollSetup: audit("Ledger Payroll Setup"), provisions: audit("Ledger Staff Provisions"), labourCost: audit("Ledger Labour Cost"),
  costCentres: audit("Ledger Cost Centres"), budgets: audit("Ledger Budgets"),
  groups: audit("Ledger Groups"), groupRates: audit("Ledger Group Rates"), groupAccounts: audit("Ledger Group Accounts"), dealings: audit("Ledger Group Dealings"), groupGoods: audit("Ledger Group Goods"), groupEntries: audit("Ledger Group Entries"), groupStatements: audit("Ledger Group Statements"),
  facilities: audit("Ledger Bank Facilities"), loans: audit("Ledger Loans"), credits: audit("Ledger Trade Credit"), guarantees: audit("Ledger Guarantees"), fundingPayments: audit("Ledger Funding Payments"), fundingControl: audit("Ledger Funding Control"),
  credit: audit("Ledger Credit Limits"), collections: audit("Ledger Collections"), disputes: audit("Ledger Disputes"), losses: audit("Ledger Customer Losses"),
  rebates: audit("Ledger Supplier Rebates"), trace: audit("Ledger Trace"),
  daily: audit("Ledger Daily Work"), batchHours: audit("Ledger Batch Hours") };

export const ledgerRoot = "/finance-ledger";
/** Every ledger address names its company, so a shared link opens the same books. */
export type LedgerPage = "" | "setup" | "accounts" | "rates" | "entries" | "entries/new" | "statements" | "open-items" | "parties" | "stock-value" | "production-rates" | "close" | "settings" | "waiting" | "rules"
  | "tax-codes" | "tax-returns" | "bank-accounts" | "bank-details" | "payments" | "payments/new" | "receipts" | "bank-transfers" | "reconciliation" | "cash" | "my-expenses" | "expense-claims"
  | "expense-claims/new" | "staff-advances" | "petty-cash" | "petty-cash/voucher" | "service-bills" | "service-bills/new" | "prepaid-costs" | "projects" | "expense-setup" | "expense-balances"
  | "credit-limits" | "credit-rule" | "collections" | "customer-statements" | "disputes" | "credit-losses" | "write-offs"
  | "assets" | "assets/new" | "assets/take-on" | "asset-classes" | "asset-reports" | "depreciation" | "asset-tax-book" | "asset-counts" | "leases" | "leases/new" | "lease-interest" | "lease-report"
  | "lease-rules" | "payroll" | "payroll-debts" | "payroll-setup" | "staff-provisions" | "labour-cost" | "trace" | "recall-value" | "batch-profit"
  | "cost-centres" | "budgets" | "budget-comparison" | "budget-rules" | "group-dealings" | "group-dealings/new" | "group-goods"
  | "loans" | "trade-credits" | "guarantees" | "facilities" | "funding-payments" | "funding-due" | "funding-proof" | "covenants" | "funding-settings" | "rebates" | "daily-work";
export const ledgerPath = (page: LedgerPage, company: string) => `${ledgerRoot}${page ? `/${page}` : ""}?company=${encodeURIComponent(company)}`;
export const entryPath = (id: string, company: string) => `${ledgerRoot}/entries/${encodeURIComponent(id)}?company=${encodeURIComponent(company)}`;

// The numbers are the server's.
/** The person who prepared a document cannot approve it, unless the company allows that. The server decides; this only offers the right button. */
export const needsAnother = (item: { createdById: string; ownMayApprove: boolean }, me: string | undefined) => item.createdById === me && !item.ownMayApprove;
export const decision = { waiting: 0, approved: 1, rejected: 2 } as const;
const named = <const T extends readonly string[]>(names: T) => names.map((label, value) => ({ value: String(value), label }));
export const accountTypes = named(["Asset", "Liability", "Equity", "Income", "Expense"]);
// By the server's number, because other parts of the ledger bring numbers of their own.
const laterRoles = [
  { value: "25", label: "Receivables, change in exchange rates" }, { value: "26", label: "Payables, change in exchange rates" }, { value: "27", label: "Bank and cash, change in exchange rates" },
  { value: "28", label: "Exchange differences on open balances" }, { value: "29", label: "Retained earnings" }, { value: "35", label: "Tax that can be claimed" }, { value: "36", label: "Tax on sales" },
  { value: "37", label: "Tax withheld by customers" }, { value: "38", label: "Tax withheld from suppliers" }, { value: "39", label: "Tax due to the tax office" },
  { value: "40", label: "Income tax payable" }, { value: "41", label: "Income tax paid in advance" }, { value: "42", label: "Deferred tax" }, { value: "43", label: "Income tax expense" },
  { value: "44", label: "Tax that cannot be claimed" }, { value: "45", label: "Bank charges" }, { value: "46", label: "Interest received" }, { value: "47", label: "Interest paid to banks" },
  { value: "48", label: "Money between bank accounts" }, { value: "55", label: "Assets at cost" }, { value: "56", label: "Depreciation to date" }, { value: "57", label: "Rights and software" },
  { value: "58", label: "Right to use leased things" }, { value: "59", label: "Lease debts" }, { value: "60", label: "Revaluation reserve" }, { value: "61", label: "Depreciation of the month" },
  { value: "62", label: "Gains and losses on assets" }, { value: "63", label: "Interest on leases" }, { value: "64", label: "Rent of leases not on the balance sheet" },
  { value: "65", label: "Loans due after a year" }, { value: "66", label: "Loans due within a year" }, { value: "67", label: "Interest owed to banks" }, { value: "68", label: "Interest and costs of loans" }, { value: "69", label: "Loan fees still to spread" },
  { value: "70", label: "Fees of banks" }, { value: "71", label: "Deposits held by banks" }, { value: "72", label: "Accepted import bills" }, { value: "73", label: "Import finance" }, { value: "74", label: "Guarantees called by others" },
  { value: "75", label: "Owed to staff for expenses" }, { value: "76", label: "Advances to staff" }, { value: "77", label: "Petty cash" }, { value: "78", label: "Costs paid ahead" },
  { value: "80", label: "Net pay owed" }, { value: "81", label: "Income tax of staff" }, { value: "82", label: "Social security" }, { value: "83", label: "Second-tier pension" },
  { value: "84", label: "Third-tier pension" }, { value: "85", label: "Other pay deductions" }, { value: "86", label: "Loans to staff" }, { value: "87", label: "Leave owed to staff" },
  { value: "88", label: "End of service owed" }, { value: "89", label: "Staff costs" },
  { value: "90", label: "Shares in group companies" }, { value: "91", label: "Owed by group companies" }, { value: "92", label: "Owed to group companies" }, { value: "93", label: "Income from group companies" },
  { value: "94", label: "Costs from group companies" }, { value: "95", label: "Supplier rebates to claim" }, { value: "96", label: "Supplier rebates claimed" },
  { value: "100", label: "Expected losses on customers" }, { value: "101", label: "Expected losses of the period" }, { value: "102", label: "Written-off debts that customers paid" }
] as const;
export const accountRoles = [...named(["Bank", "Customers", "Suppliers", "Other creditors", "Claims on suppliers", "Goods received, not invoiced", "Quarantine stock", "Raw stock", "Work in progress",
  "Finished stock", "Labour pool", "Overhead pool", "Equity", "Revenue", "Cost of sales", "Quality loss", "Unabsorbed overhead", "Exchange differences"]), ...laterRoles];
/** What a line of a posting rule can say. The last one is not a use of an account: the document names the account, such as that of its type of expense. */
export const ruleRoles = [...accountRoles, { value: "79", label: "The account the document names" }];
const labelOf = (options: readonly { value: string; label: string }[], value: number | null) => options.find((item) => item.value === String(value))?.label ?? "–";
export const typeLabel = (type: number) => labelOf(accountTypes, type);
export const roleLabel = (role: number | null) => labelOf(ruleRoles, role);
/** Places in the statements, in the server's order, each with the types of account it fits. */
const groups = [["Non-current assets", [0]], ["Current assets", [0]], ["Equity", [2]], ["Non-current liabilities", [1]], ["Current liabilities", [1]], ["Revenue", [3]], ["Cost of sales", [4]], ["Other operating income", [3]], ["Operating expenses", [4]],
  ["Investing", [3, 4]], ["Financing", [3, 4]], ["Income tax", [3, 4]]] as const satisfies readonly (readonly [string, readonly number[]])[];
const groupNumbers = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const;
export const groupLabel = (group: number) => groups[group]?.[0] ?? "Other";
export const groupNumber = (value: string | undefined) => groupNumbers.find((item) => String(item) === value);
/** The places an account of this type may have. The server refuses any other. */
export const groupOptions = (type: number | null) => groups.flatMap(([label, types], value) => types.some((item) => item === type) ? [{ value: String(value), label }] : []);
const roleNumbers = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 25, 26, 27, 28, 29, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 100, 101, 102] as const;
/** The server's number for a chosen use; undefined when none is chosen. */
export const roleNumber = (value: string | undefined) => roleNumbers.find((item) => String(item) === value);
export const entryStatusLabel = (status: number) => status === decision.approved ? "Posted" : status === decision.rejected ? "Rejected" : "Awaiting approval";
export const rateStatusLabel = (status: number) => status === decision.approved ? "Approved" : status === decision.rejected ? "Rejected" : "Awaiting approval";

const text = z.string().nullish().transform((value) => value?.trim() || null);
const maybeNumber = z.number().nullish().transform((value) => value ?? null);
const currencySchema = z.object({ id: z.string(), name: text, symbol: text });
const maybeCurrency = currencySchema.nullish().transform((value) => value ?? null);
export type LedgerCurrency = z.infer<typeof currencySchema>;
export const currenciesSchema = currencySchema.array();
export const companySchema = z.object({ id: z.string(), legalName: z.string(), kind: z.number(), ledgerCurrency: currencySchema, ledgerDecimals: z.number(), rateMaxAgeDays: z.number(), firstDate: z.string(), lastDate: z.string(),
  periods: z.object({ year: z.number(), startDate: z.string() }).array().nullish().transform((value) => value ?? []),
  address: text, taxNumber: text, invoiceCurrency: maybeCurrency, taxCurrency: maybeCurrency, countryPack: text, countryPackVersion: maybeNumber, industryPack: text, industryPackVersion: maybeNumber, stockCostMethod: z.number().nullish().transform((value) => value ?? 0), stockCostMethodFixed: z.boolean().nullish().transform((value) => value ?? false), version: z.number() });
export type LedgerCompany = z.infer<typeof companySchema>;
export const personSchema = z.object({ userId: z.string(), name: z.string(), isMember: z.boolean() });
export const accountSchema = z.object({ id: z.string(), number: z.string(), name: z.string(), type: z.number(), role: maybeNumber, control: maybeNumber, group: maybeNumber, needsCostCentre: z.boolean().default(false), isClosed: z.boolean(), version: z.number() });
export type LedgerAccount = z.infer<typeof accountSchema>;
export const rateSchema = z.object({ id: z.string(), ownMayApprove: z.boolean().default(false), baseCurrency: currencySchema, quoteCurrency: currencySchema, rate: z.number(), date: z.string(), source: text, status: z.number(), createdById: z.string(), createdBy: text, decidedBy: text, decisionReason: text });
export type LedgerRate = z.infer<typeof rateSchema>;
/** What an entry or a fact did to one batch. */
export const stockMoveSchema = z.object({ id: z.string(), date: z.string(), entry: z.object({ id: z.string(), number: maybeNumber }), source: maybeNumber, reference: text, batchId: z.string(), batch: z.string(), item: z.string(), unit: z.string(),
  place: z.number(), quantity: z.number(), value: z.number(), actualCost: z.number(), part: maybeNumber, from: text });
export type StockMove = z.infer<typeof stockMoveSchema>;
export const entrySummarySchema = z.object({ id: z.string(), number: maybeNumber, date: z.string(), reason: z.string(), status: z.number(), total: z.number(), createdById: z.string(), createdBy: text, createdAt: z.string() });
export type LedgerEntrySummary = z.infer<typeof entrySummarySchema>;
const linkSchema = z.object({ id: z.string(), number: maybeNumber, status: z.number() }).nullish().transform((value) => value ?? null);
export const entrySchema = entrySummarySchema.extend({ ownMayApprove: z.boolean().default(false),
  source: z.object({ type: z.number(), reference: text, ruleVersion: z.number() }).nullish().transform((value) => value ?? null),
  decidedBy: text, decidedAt: text, decisionReason: text, reverses: linkSchema, reversedBy: linkSchema,
  lines: z.array(z.object({ id: z.string(), accountNumber: z.string(), accountName: z.string(), debit: z.number(), credit: z.number(), currency: currencySchema, currencyAmount: z.number(), rate: maybeNumber, rateDate: text, note: text, costCentre: text, party: text, document: text, dueDate: text })),
  stock: z.array(stockMoveSchema).nullish().transform((value) => value ?? []),
});
export type LedgerEntry = z.infer<typeof entrySchema>;
export const trialBalanceSchema = z.object({ asOf: text, currency: currencySchema, totalDebit: z.number(), totalCredit: z.number(),
  lines: z.array(z.object({ accountId: z.string(), number: z.string(), name: z.string(), type: z.number(), debit: z.number(), credit: z.number() })) });
export type TrialBalanceLine = z.infer<typeof trialBalanceSchema>["lines"][number];

export const currencyName = (currency: LedgerCurrency) => [currency.name, currency.symbol ? `(${currency.symbol})` : null].filter(Boolean).join(" ") || "Unnamed currency";
/** A ledger date is a calendar day. Read it as local midnight so a time zone cannot move it to the day before. */
export const ledgerDate = (value: string) => formatDate(`${value.slice(0, 10)}T00:00:00`) ?? "–";
export const dateText = (value: Date) => `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
export const localDay = (value: string) => new Date(`${value.slice(0, 10)}T00:00:00`);
/** Today, or the nearest day the company's books cover. */
export function dayInBooks(company: LedgerCompany, today = new Date()): Date {
  const first = localDay(company.firstDate); const last = localDay(company.lastDate);
  return today < first ? first : today > last ? last : new Date(today.getFullYear(), today.getMonth(), today.getDate());
}
/** A rate with every decimal it was entered with. */
export const rateText = (rate: number) => rate.toLocaleString("en-US", { maximumFractionDigits: 10 });

const option = z.object({ value: z.string().min(1), label: z.string() });
export const chosen = (message: string) => option.nullable().refine((value): boolean => Boolean(value), message);
const day = (message: string) => z.date().nullable().refine((value): boolean => Boolean(value), message);
const words = (message: string, most: number) => z.string().trim().min(1, message).max(most, `Keep this within ${most} characters`);
export const companyFormSchema = z.object({ legalName: words("Enter the company's legal name", 200), country: chosen("Choose a country, or no country pack"), industry: chosen("Choose an industry, or no industry pack"), currency: chosen("Choose the currency the books are kept in"), start: z.string().min(1, "Choose the month the financial year starts") });
export type CompanyFormValues = z.infer<typeof companyFormSchema>;
export const accountFormSchema = z.object({ number: words("Enter the account number", 20).regex(/^[\p{L}\p{N}.-]*$/u, "Use letters, digits, dots or dashes"), name: words("Enter the account name", 200), type: chosen("Choose the type"), group: option.nullable() })
  .refine((value) => !value.group || groupOptions(value.type ? Number(value.type.value) : null).some((item) => item.value === value.group?.value), { path: ["group"], message: "Choose a place that fits the type" });
export type AccountFormValues = z.infer<typeof accountFormSchema>;
/** A place can be changed but not taken away, so an account that has one must keep one. */
export const accountEditSchema = (placed: boolean) => z.object({ name: words("Enter the account name", 200), group: option.nullable().refine((value) => !placed || Boolean(value), "Choose a place in the statements"), needsCostCentre: z.boolean() });
export type AccountEditValues = z.infer<ReturnType<typeof accountEditSchema>>;
export const accountRoleSchema = z.object({ role: option.nullable() });
export const rateFormSchema = z.object({ currency: chosen("Choose the other currency"), per: z.enum(["ledger", "other"]), rate: z.number({ message: "Enter the rate" }).refine((value) => value > 0, "The rate must be above zero"), date: day("Choose the day of the rate"), source: words("Say where the rate comes from", 200) });
export type RateFormValues = z.infer<typeof rateFormSchema>;
export const reversalFormSchema = z.object({ date: day("Choose the date"), reason: words("Give the reason", 500) });
export type ReversalFormValues = z.infer<typeof reversalFormSchema>;

const entryLineForm = z.object({ account: chosen("Choose an account"), side: z.enum(["0", "1"]), currencyId: z.string().min(1, "Choose a currency"), amount: z.number().nullable().refine((value): boolean => value !== null && value > 0, "Enter an amount above zero"),
  note: z.string().trim().max(300, "Keep this within 300 characters"),
  // Only an account that holds open items asks for these.
  named: z.boolean(), party: option.nullable(), document: z.string().trim().max(100, "Keep this within 100 characters"), dueDate: z.date().nullable(),
  // The part of the company it is for. Some accounts ask for it; an account of customers or suppliers takes none.
  centre: option.nullable(), needsCentre: z.boolean() })
  .refine((line) => !line.named || Boolean(line.party), { path: ["party"], message: "Choose the customer or supplier" })
  .refine((line) => !line.needsCentre || line.named || Boolean(line.centre), { path: ["centre"], message: "This account needs a cost centre" });
export const entryFormSchema = z.object({ date: day("Choose the date"), reason: words("Say what the entry is for", 500), lines: z.array(entryLineForm).min(2, "An entry needs at least two lines") });
export type EntryFormValues = z.infer<typeof entryFormSchema>;

/** Totals per side when every line is in the ledger currency; null when some lines still need the server's rate. */
export function entryTotals(lines: EntryFormValues["lines"], currencyId: string): { debit: number; credit: number } | null {
  if (lines.some((line) => line.currencyId !== currencyId)) return null;
  const sum = (side: string) => Number(lines.filter((line) => line.side === side).reduce((total, line) => total + (line.amount ?? 0), 0).toFixed(6));
  return { debit: sum("0"), credit: sum("1") };
}
