// Ports the Oryx Next sidebar tree into the desktop navigation catalog.
// Run with `bun run nav:import` while both applications are maintained side by side.
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { collectionViewPermissions } from "../apps/web/src/modules/collection-configurations/lib/collections.ts";
import { passwordAdminEmail } from "../apps/web/src/shared/auth/password-admin.ts";
import { userPasswordsPath } from "../apps/web/src/modules/user-passwords/lib/user-password.ts";
import { anyReportKey } from "../apps/web/src/modules/reports/lib/report-keys.ts";

interface SourceItem {
  title: string;
  url?: string;
  permissionKey?: string;
  permissionGroup?: string[];
  items?: SourceItem[];
  children?: SourceItem[];
}
interface SourceGroup { title: string; menu: SourceItem[] }
interface CatalogItem { id: string; label: string; path?: string; covers?: string[]; permissions?: string[]; accounts?: string[]; children?: CatalogItem[] }

const root = resolve(import.meta.dirname, "..");
const source = resolve(root, "../oryx-next/src/shared/sidebar/permission/navigation.tsx");
const output = resolve(root, "apps/web/src/modules/navigation/catalog.generated.ts");
const loaded: { ROUTES_WITH_PERMISSIONS?: SourceGroup[] } = await import(source);
const groups = loaded.ROUTES_WITH_PERMISSIONS;
if (!Array.isArray(groups) || groups.length === 0) throw new Error(`No sidebar groups exported from ${source}`);

const slug = (value: string) => value.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Concise desktop labels. Preserve IDs, paths and permission keys from the source tree.
const labels: Readonly<Record<string, string>> = {
  "System Configuration": "General",
  "Configuration Collections": "Collections",
  "Inventory Configuration": "Inventory",
  "Organization Configuration": "Organization",
  "Full Procedures Areas": "Procedure Areas",
  "StandardTest Procedures": "Test Procedures",
  "Production Health Dashboard": "Production Health",
  "Extra Material Requisitions": "Extra Material Requests",
  "About To Expire Materials": "Expiring Materials",
  "Create Purchase Requisitions": "New Requisition",
  "Import Worksheet Templates": "Import Templates",
  "Purchase Requisition Sourcing": "Requisition Sourcing",
  "Vendor Quotation Requests": "Supplier Quote Requests",
  "Service Quotation Response": "Service Quote Responses",
  "Department Employee Export": "Export Department Staff",
  "Shift Schedule Report Upload": "Upload Shift Reports",
  "Issue BMR/BPR": "Issuance (BMR & BPR)",
};

function convert(item: SourceItem, parentId: string, seen: Set<string>): CatalogItem {
  let id = `${parentId}.${slug(item.title)}`;
  for (let copy = 2; seen.has(id); copy += 1) id = `${parentId}.${slug(item.title)}-${copy}`;
  seen.add(id);
  if (item.url !== undefined && !item.url.startsWith("/")) throw new Error(`${id} has a path that is not app-relative: ${item.url}`);
  // Oryx Next shows an entry when the user holds any key of its group, or its single key.
  const permissions = item.permissionGroup?.length ? item.permissionGroup : item.permissionKey ? [item.permissionKey] : [];
  const children = (item.items ?? item.children ?? []).map((child) => convert(child, id, seen));
  if (!item.url && children.length === 0) throw new Error(`${id} has neither a path nor children.`);
  return {
    id, label: labels[item.title] ?? item.title,
    ...(item.url ? { path: item.url } : {}),
    ...(permissions.length ? { permissions: [...new Set(permissions)] } : {}),
    ...(children.length ? { children } : {}),
  };
}

const seen = new Set<string>();
const catalog = groups.map((group) => {
  const id = slug(group.title);
  if (seen.has(id)) throw new Error(`Duplicate sidebar group: ${group.title}`);
  seen.add(id);
  return { id, label: group.title, items: group.menu.map((item) => convert(item, id, seen)) };
});

// Supplier and manufacturer directories belong to Procurement in the desktop sidebar.
// Keep their existing addresses so saved links and record actions continue to work.
const settings = catalog.find((group) => group.id === "system-settings");
const inventory = settings?.items.find((item) => item.id === "system-settings.inventory-configuration");
if (!inventory?.children) throw new Error("Inventory Configuration navigation group is missing.");
const manufacturerIndex = inventory.children.findIndex((item) => item.path === "/settings/manufacturers");
if (manufacturerIndex < 0) throw new Error("Manufacturers navigation entry is missing.");
const [manufacturers] = inventory.children.splice(manufacturerIndex, 1);
if (!manufacturers) throw new Error("Manufacturers navigation entry could not be moved.");
const directoryPermissions = new Set(["CanViewVendors", "CanViewManufacturers"]);
if (inventory.permissions) inventory.permissions = inventory.permissions.filter((permission) => !directoryPermissions.has(permission));
const settingsRoot = settings?.items.find((item) => item.id === "system-settings.system-configuration");
if (settingsRoot?.permissions) settingsRoot.permissions = settingsRoot.permissions.filter((permission) => !directoryPermissions.has(permission));
const procurement = catalog.find((group) => group.id === "procurement");
if (!procurement) throw new Error("Procurement navigation group is missing.");
// The compliance page calls certificate endpoints; the source sidebar's broader group
// also includes performance/spend viewers, who would see a link they cannot open.
const complianceIndex = procurement.items.findIndex((item) => item.id === "procurement.supplier-compliance");
const [compliance] = complianceIndex < 0 ? [] : procurement.items.splice(complianceIndex, 1);
if (!compliance) throw new Error("Supplier compliance navigation entry is missing.");
// Quality Assurance approves vendors, so suppliers, manufacturers and their compliance live in its group.
// Procurement keeps using the same records; only the menu moved.
const vendorApproval: CatalogItem[] = [
  { id: "quality-assurance.suppliers", label: "Suppliers", path: "/settings/suppliers", permissions: ["CanViewVendors"] },
  { ...manufacturers, id: "quality-assurance.manufacturers" },
  { ...compliance, id: "quality-assurance.supplier-compliance", permissions: ["CanViewSupplierCertifications"] },
  // The approved manufacturer list for raw materials (QAD/SOP/007/A03-06); its current revision restricts procurement.
  { id: "quality-assurance.approved-vendor-list", label: "Approved Vendor List", path: "/qa/approved-vendor-list", permissions: ["CanViewApprovedVendorList"] },
];

// Structured STP revisions (prepared, reviewed and approved content of each STP) sit under Test Procedures,
// each behind its own view keys: raw or packaging for materials, product for products.
const qualityControl = catalog.find((group) => group.id === "quality-control");
const procedures = qualityControl?.items.find((item) => item.id === "quality-control.standardtest-procedures");
if (!procedures?.children) throw new Error("Test Procedures navigation entry is missing.");
procedures.children.push(
  { id: "quality-control.standardtest-procedures.material-revisions", label: "Material revisions", path: "/qc/material-stp/revisions",
    permissions: ["CanViewRawMaterialStpRevisions", "CanViewPackagingMaterialStpRevisions"] },
  { id: "quality-control.standardtest-procedures.product-revisions", label: "Product revisions", path: "/qc/products-stp/revisions",
    permissions: ["CanViewProductStpRevisions"] },
);
procedures.permissions = [...new Set([...(procedures.permissions ?? []), "CanViewRawMaterialStpRevisions", "CanViewPackagingMaterialStpRevisions", "CanViewProductStpRevisions"])];

// Repaired Percentage results stored as fractions before the × 100 fix are recalculated from QC Testing. The key is granted
// to nobody until an administrator assigns it.
const testing = qualityControl?.items.find((item) => item.id === "quality-control.testing");
if (!testing?.children) throw new Error("QC Testing navigation entry is missing.");
testing.children.push({ id: "quality-control.testing.percentage-recalculation", label: "Percentage Recalculation", path: "/qc/percentage-recalculation",
  permissions: ["CanRecalculatePercentageFormulaResults"] });
testing.permissions = [...new Set([...(testing.permissions ?? []), "CanRecalculatePercentageFormulaResults"])];

// Every supported collection is independently accessible, including units, sites,
// and shifts. Keep the catalog and module guard on the same permission contract.
settings?.items.push({ id: "system-settings.production-board-order", label: "Production board order", path: "/settings/production-board-order",
  permissions: ["CanViewDepartmentProductionBoardOrder"] });
const collectionsEntry = settings?.items.find((item) => item.path === "/settings/config");
if (!collectionsEntry) throw new Error("Configuration Collections navigation entry is missing.");
collectionsEntry.permissions = [...collectionViewPermissions];

// The finished goods warehouse manages packing styles for every product of a division, not only products that
// already have approved stock, so it gets a full product list next to Approved Products.
const fgWarehouse = catalog.find((group) => group.id === "fg-warehouse");
const approvedIndex = fgWarehouse?.items.findIndex((item) => item.path === "/warehouse/approved-products") ?? -1;
if (!fgWarehouse || approvedIndex < 0) throw new Error("Approved Products navigation entry is missing.");
fgWarehouse.items.splice(approvedIndex, 0, { id: "fg-warehouse.products", label: "Products", path: "/warehouse/fg-products", permissions: ["CanViewFgProducts"] });

// Desktop-only: setting another user's password is limited to one account, not a permission.
// The backend refuses everyone else (UserPasswordAdminRepository.PasswordAdminEmail).
const ownPasswordIndex = settings?.items.findIndex((item) => item.path === "/settings/change-password") ?? -1;
if (!settings || ownPasswordIndex < 0) throw new Error("Change Password navigation entry is missing.");
settings.items.splice(ownPasswordIndex + 1, 0, { id: "system-settings.change-user-password", label: "Change User Password", path: userPasswordsPath, accounts: [passwordAdminEmail] });
const finance = catalog.find((group) => group.id === "finance-and-cashflow");
if (!finance) throw new Error("Finance navigation group is missing.");
// Costing is its own module next to Finance: one entry per page, each shown by that page's own view key.
// The pages keep their /finance/costing addresses, so saved links, approvals and notifications still open them.
catalog.splice(catalog.indexOf(finance) + 1, 0, { id: "costing", label: "Costing", items: [
  { id: "costing.price-lists", label: "Price Lists", path: "/finance/costing", permissions: ["CanViewCostingPriceList"] },
  { id: "costing.pending-packing-lists", label: "Pending Packing Lists", path: "/finance/costing/pending", permissions: ["CanViewCommercialTransactions"] },
  { id: "costing.commercial-transactions", label: "Commercial Transactions", path: "/finance/costing/transactions", permissions: ["CanViewCommercialTransactions"] },
  { id: "costing.credit-notes", label: "Credit Notes", path: "/finance/costing/credit-notes", permissions: ["CanViewCreditNotes"] },
  { id: "costing.landed-costs", label: "Landed Costs", path: "/finance/costing/landed-costs", permissions: ["CanViewLandedCosts"] },
  { id: "costing.batch-costs", label: "Batch Costs", path: "/finance/costing/batch-costs", permissions: ["CanViewMaterialBatchCosts"] },
  { id: "costing.material-cost-schedule", label: "Material Cost Schedule", path: "/finance/costing/material-cost-schedule", permissions: ["CanViewMaterialCostSchedule"] },
  { id: "costing.product-costing-schedule", label: "Product Costing Schedule", path: "/finance/costing/product-costing-schedule", permissions: ["CanViewProductCostingSchedule"] },
  { id: "costing.customer-agreements", label: "Customer Agreements", path: "/finance/costing/agreements", permissions: ["ManageCosting"] },
] });

// The finance ledger is a preview beside Finance: every page lists the person's companies first, so it needs that view key too.
// The menu shows an entry for its own key only; the page itself checks both.
catalog.splice(catalog.indexOf(finance) + 1, 0, { id: "finance-ledger", label: "Finance Ledger", items: [
  { id: "finance-ledger.companies", label: "Ledger Companies", path: "/finance-ledger", permissions: ["CanViewFinanceCompanies"] },
  { id: "finance-ledger.setup", label: "Company Setup", path: "/finance-ledger/setup", permissions: ["CanViewFinanceCompanies"] },
  { id: "finance-ledger.settings", label: "Finance Settings", path: "/finance-ledger/settings", permissions: ["CanViewFinanceSettings"] },
  { id: "finance-ledger.accounts", label: "Ledger Accounts", path: "/finance-ledger/accounts", permissions: ["CanViewFinanceAccounts"] },
  { id: "finance-ledger.rates", label: "Exchange Rates", path: "/finance-ledger/rates", permissions: ["CanViewFinanceRates"] },
  { id: "finance-ledger.entries", label: "Ledger Entries", path: "/finance-ledger/entries", permissions: ["CanViewFinanceEntries"] },
  { id: "finance-ledger.open-items", label: "Open Items", path: "/finance-ledger/open-items", permissions: ["CanViewFinanceReceivableItems", "CanViewFinancePayableItems"] },
  { id: "finance-ledger.parties", label: "Customers and Suppliers", path: "/finance-ledger/parties", permissions: ["CanViewFinanceParties"] },
  { id: "finance-ledger.payments", label: "Payments", path: "/finance-ledger/payments", permissions: ["CanViewFinancePaymentRuns", "CanViewFinancePaymentHolds"] },
  { id: "finance-ledger.receipts", label: "Money Received", path: "/finance-ledger/receipts", permissions: ["CanViewFinanceReceipts", "CanViewWaitingFinanceReceipts"] },
  { id: "finance-ledger.bank-transfers", label: "Bank Transfers", path: "/finance-ledger/bank-transfers", permissions: ["CanViewFinanceBankTransfers", "CanViewWaitingFinanceBankTransfers"] },
  { id: "finance-ledger.reconciliation", label: "Bank Reconciliation", path: "/finance-ledger/reconciliation", permissions: ["CanViewFinanceBankReconciliation"] },
  { id: "finance-ledger.cash", label: "Cash Position", path: "/finance-ledger/cash", permissions: ["CanViewFinanceCashPosition"] },
  { id: "finance-ledger.bank-accounts", label: "Bank Accounts", path: "/finance-ledger/bank-accounts", permissions: ["CanViewFinanceBankAccounts"] },
  { id: "finance-ledger.bank-details", label: "Supplier Bank Details", path: "/finance-ledger/bank-details", permissions: ["CanViewFinancePartyBankDetails"] },
  { id: "finance-ledger.payment-files", label: "Payment Files", path: "/finance-ledger/payment-files", permissions: ["CanViewFinancePaymentFileSetups"] },
  { id: "finance-ledger.payment-settings", label: "Payment Settings", path: "/finance-ledger/payment-settings", permissions: ["CanViewFinancePaymentSettings"] },
  { id: "finance-ledger.stock-value", label: "Stock Value", path: "/finance-ledger/stock-value", permissions: ["CanViewFinanceStockValue"] },
  { id: "finance-ledger.budget-comparison", label: "Budget and Actual", path: "/finance-ledger/budget-comparison", permissions: ["CanViewFinanceBudgets", "CanViewFinanceOwnBudget"] },
  { id: "finance-ledger.budgets", label: "Budgets", path: "/finance-ledger/budgets", permissions: ["CanViewFinanceBudgets"] },
  { id: "finance-ledger.budget-rules", label: "Budget Rules", path: "/finance-ledger/budget-rules", permissions: ["CanViewFinanceBudgets"] },
  { id: "finance-ledger.cost-centres", label: "Cost Centres", path: "/finance-ledger/cost-centres", permissions: ["CanViewFinanceCostCentres"] },
  { id: "finance-ledger.trace", label: "Trace Goods", path: "/finance-ledger/trace", permissions: ["CanViewFinanceTrace"] },
  { id: "finance-ledger.recall-value", label: "Recall Value", path: "/finance-ledger/recall-value", permissions: ["CanViewFinanceRecallValue"] },
  { id: "finance-ledger.batch-profit", label: "Batch Profit", path: "/finance-ledger/batch-profit", permissions: ["CanViewFinanceBatchProfit"] },
  { id: "finance-ledger.production-rates", label: "Production Rates", path: "/finance-ledger/production-rates", permissions: ["CanViewFinanceProductionRates"] },
  { id: "finance-ledger.loans", label: "Loans", path: "/finance-ledger/loans", permissions: ["CanViewFinanceLoans"] },
  { id: "finance-ledger.trade-credits", label: "Trade Credit", path: "/finance-ledger/trade-credits", permissions: ["CanViewFinanceTradeCredits"] },
  { id: "finance-ledger.guarantees", label: "Guarantees", path: "/finance-ledger/guarantees", permissions: ["CanViewFinanceGuarantees"] },
  { id: "finance-ledger.facilities", label: "Bank Facilities", path: "/finance-ledger/facilities", permissions: ["CanViewFinanceFacilities"] },
  { id: "finance-ledger.funding-payments", label: "Bank Payments to Approve", path: "/finance-ledger/funding-payments", permissions: ["CanViewFinanceFundingPayments"] },
  { id: "finance-ledger.funding-due", label: "Due to Banks", path: "/finance-ledger/funding-due", permissions: ["CanViewFinanceFundingDue"] },
  { id: "finance-ledger.covenants", label: "Promises to Banks", path: "/finance-ledger/covenants", permissions: ["CanViewFinanceCovenants"] },
  { id: "finance-ledger.funding-proof", label: "Loans against the Ledger", path: "/finance-ledger/funding-proof", permissions: ["CanViewFinanceFundingProof"] },
  { id: "finance-ledger.funding-settings", label: "Loan and Trade Credit Settings", path: "/finance-ledger/funding-settings", permissions: ["CanViewFinanceFundingSettings"] },
  { id: "finance-ledger.rebates", label: "Supplier Rebates", path: "/finance-ledger/rebates", permissions: ["CanViewFinanceRebates"] },
  { id: "finance-ledger.close", label: "Month Close", path: "/finance-ledger/close", permissions: ["CanViewFinanceClose"] },
  { id: "finance-ledger.tax", label: "Tax", path: "/finance-ledger/tax", permissions: ["CanViewFinanceTaxReports"] },
  { id: "finance-ledger.tax-codes", label: "Tax Codes", path: "/finance-ledger/tax-codes", permissions: ["CanViewFinanceTaxCodes"] },
  { id: "finance-ledger.tax-returns", label: "Tax Returns", path: "/finance-ledger/tax-returns", permissions: ["CanViewFinanceTaxReturns"] },
  { id: "finance-ledger.tax-details", label: "Tax Details of Names", path: "/finance-ledger/tax-details", permissions: ["CanViewFinanceTaxParties"] },
  { id: "finance-ledger.income-tax", label: "Income Tax", path: "/finance-ledger/income-tax", permissions: ["CanViewFinanceIncomeTax"] },
  { id: "finance-ledger.my-expenses", label: "My Expenses", path: "/finance-ledger/my-expenses", permissions: ["CanViewOwnFinanceExpenses"] },
  { id: "finance-ledger.expense-claims", label: "Expense Claims", path: "/finance-ledger/expense-claims", permissions: ["CanViewFinanceExpenseClaims"] },
  { id: "finance-ledger.staff-advances", label: "Staff Advances", path: "/finance-ledger/staff-advances", permissions: ["CanViewFinanceStaffAdvances"] },
  { id: "finance-ledger.petty-cash", label: "Petty Cash", path: "/finance-ledger/petty-cash", permissions: ["CanViewFinancePettyCash"] },
  { id: "finance-ledger.service-bills", label: "Service Bills", path: "/finance-ledger/service-bills", permissions: ["CanViewFinanceServiceBills"] },
  { id: "finance-ledger.prepaid-costs", label: "Costs Paid Ahead", path: "/finance-ledger/prepaid-costs", permissions: ["CanViewFinancePrepaidCosts"] },
  { id: "finance-ledger.projects", label: "Projects", path: "/finance-ledger/projects", permissions: ["CanViewFinanceProjects"] },
  { id: "finance-ledger.expense-balances", label: "Expense Balances", path: "/finance-ledger/expense-balances", permissions: ["CanViewFinanceExpenseBalances"] },
  { id: "finance-ledger.expense-setup", label: "Expense Setup", path: "/finance-ledger/expense-setup", permissions: ["CanViewFinanceExpenseSetup"] },
  { id: "finance-ledger.credit-limits", label: "Credit Limits", path: "/finance-ledger/credit-limits", permissions: ["CanViewFinanceCredit"] },
  { id: "finance-ledger.credit-rule", label: "Credit Rule", path: "/finance-ledger/credit-rule", permissions: ["CanViewFinanceCreditRule"] },
  { id: "finance-ledger.collections", label: "Collections", path: "/finance-ledger/collections", permissions: ["CanViewFinanceCollections"] },
  { id: "finance-ledger.customer-statements", label: "Customer Statements", path: "/finance-ledger/customer-statements", permissions: ["CanViewFinanceCustomerStatement"] },
  { id: "finance-ledger.disputes", label: "Disputes", path: "/finance-ledger/disputes", permissions: ["CanViewFinanceDisputes"] },
  { id: "finance-ledger.credit-losses", label: "Expected Losses", path: "/finance-ledger/credit-losses", permissions: ["CanViewFinanceExpectedLosses"] },
  { id: "finance-ledger.write-offs", label: "Write-offs", path: "/finance-ledger/write-offs", permissions: ["CanViewFinanceWriteOffs"] },
  { id: "finance-ledger.assets", label: "Assets", path: "/finance-ledger/assets", permissions: ["CanViewFinanceAssets"] },
  { id: "finance-ledger.asset-classes", label: "Asset Classes", path: "/finance-ledger/asset-classes", permissions: ["CanViewFinanceAssetClasses"] },
  { id: "finance-ledger.depreciation", label: "Depreciation", path: "/finance-ledger/depreciation", permissions: ["CanViewFinanceDepreciation"] },
  { id: "finance-ledger.asset-counts", label: "Asset Counts", path: "/finance-ledger/asset-counts", permissions: ["CanViewFinanceAssetCounts"] },
  { id: "finance-ledger.asset-reports", label: "Asset Reports", path: "/finance-ledger/asset-reports", permissions: ["CanViewFinanceAssetReport"] },
  { id: "finance-ledger.asset-tax-book", label: "Asset Tax Book", path: "/finance-ledger/asset-tax-book", permissions: ["CanViewFinanceAssetTaxBook"] },
  { id: "finance-ledger.leases", label: "Leases", path: "/finance-ledger/leases", permissions: ["CanViewFinanceLeases"] },
  { id: "finance-ledger.lease-interest", label: "Lease Interest", path: "/finance-ledger/lease-interest", permissions: ["CanViewFinanceLeaseInterest"] },
  { id: "finance-ledger.lease-report", label: "Lease Report", path: "/finance-ledger/lease-report", permissions: ["CanViewFinanceLeaseReport"] },
  { id: "finance-ledger.lease-rules", label: "Lease Rules", path: "/finance-ledger/lease-rules", permissions: ["CanViewFinanceLeaseRules"] },
  { id: "finance-ledger.payroll", label: "Payroll Entries", path: "/finance-ledger/payroll", permissions: ["CanViewFinancePayroll"] },
  { id: "finance-ledger.payroll-debts", label: "Payroll Debts", path: "/finance-ledger/payroll-debts", permissions: ["CanViewFinancePayrollDebts"] },
  { id: "finance-ledger.staff-provisions", label: "Leave and End of Service", path: "/finance-ledger/staff-provisions", permissions: ["CanViewFinanceStaffProvisions"] },
  { id: "finance-ledger.labour-cost", label: "Labour Cost", path: "/finance-ledger/labour-cost", permissions: ["CanViewFinanceLabourCost"] },
  { id: "finance-ledger.group-dealings", label: "Group Dealings", path: "/finance-ledger/group-dealings", permissions: ["CanViewFinanceGroupDealings"] },
  { id: "finance-ledger.group-goods", label: "Goods From the Group", path: "/finance-ledger/group-goods", permissions: ["CanViewFinanceGroupGoods"] },
  { id: "finance-ledger.groups", label: "Group Companies", path: "/finance-ledger/groups", permissions: ["CanViewFinanceGroups"] },
  { id: "finance-ledger.group-statements", label: "Combined Statements", path: "/finance-ledger/group-statements", permissions: ["CanViewFinanceGroupStatements"] },
  { id: "finance-ledger.group-balances", label: "Group Balances", path: "/finance-ledger/group-balances", permissions: ["CanViewFinanceGroupBalances"] },
  { id: "finance-ledger.group-entries", label: "Group Entries", path: "/finance-ledger/group-entries", permissions: ["CanViewFinanceGroupEntries"] },
  { id: "finance-ledger.group-rates", label: "Group Rates", path: "/finance-ledger/group-rates", permissions: ["CanViewFinanceGroupRates"] },
  { id: "finance-ledger.group-accounts", label: "Group Accounts", path: "/finance-ledger/group-accounts", permissions: ["CanViewFinanceGroupAccounts"] },
  { id: "finance-ledger.payroll-setup", label: "Payroll Setup", path: "/finance-ledger/payroll-setup", permissions: ["CanViewFinancePayrollMapping"] },
  { id: "finance-ledger.daily-work", label: "Daily Work", path: "/finance-ledger/daily-work", permissions: ["CanViewFinanceDailyWork", "CanViewFinanceBatchHours"] },
  { id: "finance-ledger.waiting", label: "Waiting Facts", path: "/finance-ledger/waiting", permissions: ["CanViewFinanceWaitingEvents"] },
  { id: "finance-ledger.rules", label: "Posting Rules", path: "/finance-ledger/rules", permissions: ["CanViewFinancePostingRules"] },
  { id: "finance-ledger.statements", label: "Financial Statements", path: "/finance-ledger/statements", permissions: ["CanViewFinanceStatements"] },
] });

const productionPlanning = catalog.find((group) => group.id === "production-planning");
if (!productionPlanning) throw new Error("Production Planning navigation group is missing.");
productionPlanning.items.push({ id: "production-planning.white-placebo", label: "White Placebo", path: "/production/white-placebo", permissions: ["CanViewWhitePlacebo"] });

// CRM is its own module: customers and their quotations, and the production orders made from them. The general
// manager usually prepares these for every product, so they sit apart from any department's menu. Finance prepares
// and sends proforma invoices. None of these is a finished goods warehouse task, so they all leave FG Warehouse.
// The pages keep their addresses, permissions and records; only the menu moved.
const takeFromFgWarehouse = (path: string): CatalogItem => {
  const index = fgWarehouse.items.findIndex((item) => item.path === path);
  const [entry] = index < 0 ? [] : fgWarehouse.items.splice(index, 1);
  if (!entry) throw new Error(`FG Warehouse navigation entry ${path} is missing.`);
  return entry;
};
const crm = { id: "crm", label: "CRM", items: [
  { ...takeFromFgWarehouse("/crm/customers"), id: "crm.customer-management" },
  // Customer Quotations & Orders: quotations, which become customer orders and department production orders when submitted.
  { ...takeFromFgWarehouse("/crm/production-order"), id: "crm.production-order", label: "Customer Orders", covers: ["/crm/quotations"], permissions: ["ViewCustomerQuotations"] },
  // Every department's open customer demand by product, with the suggested batches.
  { id: "crm.department-orders", label: "Production Orders", path: "/crm/department-orders", permissions: ["CanViewOrder"] },
] };
const mainIndex = catalog.findIndex((group) => group.id === "main");
if (mainIndex < 0) throw new Error("Main navigation group is missing.");
catalog.splice(mainIndex + 1, 0, crm);
finance.items.push({ ...takeFromFgWarehouse("/crm/proforma-invoice"), id: "finance-and-cashflow.proforma-invoice" });
// The finished goods warehouse has no invoice or allocation pages: Packing List shows every stage of a list, and
// Customer Purchase Orders and Costing show and print the invoice.
takeFromFgWarehouse("/crm/invoices");
takeFromFgWarehouse("/crm/allocations?type=1");
// Production planning reads its own department's production orders, next to the schedules made from them.
const scheduleIndex = productionPlanning.items.findIndex((item) => item.path === "/production/schedules");
if (scheduleIndex < 0) throw new Error("Product Schedule navigation entry is missing.");
productionPlanning.items.splice(scheduleIndex, 0, { id: "production-planning.production-orders", label: "Production Orders", path: "/production/orders", permissions: ["CanViewOrder"] });
// The finished goods warehouse chooses a department's production orders and packs each customer's part, before its packing lists.
const fgPackingIndex = fgWarehouse.items.findIndex((item) => item.path === "/crm/allocations?type=0");
if (fgPackingIndex < 0) throw new Error("FG Warehouse Packing List navigation entry is missing.");
fgWarehouse.items.splice(fgPackingIndex, 0, { id: "fg-warehouse.production-orders", label: "Production Orders", path: "/warehouse/production-orders", permissions: ["CanViewOrder"] });
// After the packing lists come the Final Finished Goods Processes' Customer Purchase Order (PFIs to send, customer POs to
// reconcile and approve) and Loading, Batch Substitution, Waybills & Delivery. The Customer Purchase Order page keeps its address.
const fgListIndex = fgWarehouse.items.findIndex((item) => item.path === "/crm/allocations?type=0");
fgWarehouse.items.splice(fgListIndex + 1, 0,
  { id: "fg-warehouse.customer-purchase-orders", label: "Customer Purchase Orders", path: "/finance/costing/customer-orders", permissions: ["CanViewProformaInvoice"] },
  { id: "fg-warehouse.shipping", label: "Loading, Waybills & Delivery", path: "/warehouse/shipping", permissions: ["CanViewFinishedGoodsShipping"] },
  { id: "fg-warehouse.returns", label: "Returns & Exceptions", path: "/warehouse/returns", permissions: ["CanViewFinishedGoodsExceptions"] },
  { id: "fg-warehouse.customer-transfers", label: "Customer Transfers", path: "/warehouse/customer-transfers", permissions: ["CanViewCustomerStockTransfers"] });

// Damaged and unlabelled shippers: the store follows them next to its transfer notes, and production repackages and sends them again.
const fgtnIndex = fgWarehouse.items.findIndex((item) => item.path === "/warehouse/finished-goods-transfer-notes");
if (fgtnIndex < 0) throw new Error("FGTN navigation entry is missing.");
fgWarehouse.items.splice(fgtnIndex + 1, 0, { id: "fg-warehouse.repackaging", label: "Repackaging", path: "/warehouse/repackaging", permissions: ["CanViewFinishedGoodsRepackaging"] });
productionPlanning.items.push({ id: "production-planning.repackaging", label: "Repackaging", path: "/warehouse/repackaging", permissions: ["CanViewFinishedGoodsRepackaging"] });

const qualityAssurance = catalog.find(group => group.id === "quality-assurance");
if (!qualityAssurance) throw new Error("Quality Assurance navigation group is missing.");
qualityAssurance.items.unshift({ id: "quality-assurance.products", label: "Products", path: "/qa/products", permissions: ["CanViewQaProducts"] });
// QA takes material retest samples as it takes analytical test request samples; the entry sits next to that one.
const qaAtrIndex = qualityAssurance.items.findIndex((item) => item.path === "/atr?type=0");
if (qaAtrIndex < 0) throw new Error("QA Analytical Test Requests navigation entry is missing.");
qualityAssurance.items.splice(qaAtrIndex + 1, 0, { id: "quality-assurance.material-retests", label: "Material Retests", path: "/qc/material-retests?tab=sample", permissions: ["CanRecordMaterialRetestSample"] });
// Formula review and approval are QC work: the revisions are QC's worksheet formulas. They leave QA and sit in QC
// under Formulas; their pages and permission keys are unchanged.
const formulaPaths = ["/qa/formula-reviews", "/qa/formula-approvals"];
const formulaEntries = formulaPaths.map((path) => {
  const index = qualityAssurance.items.findIndex((item) => item.path === path);
  if (index < 0) throw new Error(`QA navigation entry ${path} is missing.`);
  const [entry] = qualityAssurance.items.splice(index, 1);
  if (!entry) throw new Error(`QA navigation entry ${path} is missing.`);
  return { ...entry, id: `quality-control.formulas.${entry.id.replace(/^quality-assurance\./, "")}` };
});
qualityControl?.items.push({ id: "quality-control.formulas", label: "Formulas",
  permissions: [...new Set(formulaEntries.flatMap((entry) => entry.permissions ?? []))], children: formulaEntries });
qualityAssurance.items.push({ id: "quality-assurance.issued-bmr-records", label: "Issued BMR records", path: "/qa/issued-bmrs", permissions: ["CanViewIssuedBmrRecords"] });
qualityAssurance.items.push(...vendorApproval);

// Document review: records waiting for the caller's review sit next to their pending approvals; who reviews each
// document type is set next to the approval workflows.
const main = catalog.find((group) => group.id === "main");
const pendingIndex = main?.items.findIndex((item) => item.path === "/qa/pending-approvals") ?? -1;
if (!main || pendingIndex < 0) throw new Error("My Pending Approvals navigation entry is missing.");
main.items.splice(pendingIndex + 1, 0, { id: "main.my-pending-reviews", label: "My Pending Reviews", path: "/qa/pending-reviews", permissions: ["CanViewPendingReviews"] });
const approvalsIndex = settings?.items.findIndex((item) => item.path === "/settings/approvals") ?? -1;
if (!settings || approvalsIndex < 0) throw new Error("Approvals navigation entry is missing.");
settings.items.splice(approvalsIndex + 1, 0, { id: "system-settings.document-reviews", label: "Document Reviews", path: "/settings/reviews", permissions: ["CanViewDocumentReviewSettings"] });

// One Reports entry opens the hub, which groups every report by subject and shows only those the user may run.
const reportsGroup = catalog.find((group) => group.id === "reports");
if (!reportsGroup) throw new Error("Reports navigation group is missing.");
// Each report has its own key; any one of them shows the entry.
reportsGroup.items = [{ id: "reports.all-reports", label: "All reports", path: "/reports", permissions: [...anyReportKey] }];

// Oryx Next names some keys the backend never defined, so no role could open those entries. Use the backend's names.
const backendKeys: Readonly<Record<string, string>> = {
  CanViewQcRoutineTests: "CanViewRoutineTests", CanViewQcRoutineSetup: "CanViewRoutineSetup", CanViewQcRoutineWaterQuality: "CanViewWaterQuality",
};
const renameKeys = (items: CatalogItem[]): void => {
  for (const item of items) {
    if (item.permissions) item.permissions = item.permissions.map((key) => backendKeys[key] ?? key);
    if (item.children) renameKeys(item.children);
  }
};
for (const group of catalog) renameKeys(group.items);
// Warehouse entry of stock missed by the opening-balance migration (Settings → Upload Center has the sheet upload).
const stockMovement = catalog.find((group) => group.id === "warehouse-management")?.items.find((item) => item.id === "warehouse-management.stock-movement");
if (!stockMovement?.children || !stockMovement.permissions) throw new Error("Warehouse Stock Movement navigation entry is missing.");
stockMovement.permissions.push("CanViewOpeningBalances");
stockMovement.children.push({ id: "warehouse-management.stock-movement.migration-top-ups", label: "Migration Stock Top-ups", path: "/warehouse/migration-top-ups", permissions: ["CanViewOpeningBalances"] });
// The warehouse plans stock against the month's production schedules with a material forecast per product.
const warehouse = catalog.find(group => group.id === "warehouse-management");
const requestsIndex = warehouse?.items.findIndex((item) => item.id === "warehouse-management.material-requests") ?? -1;
if (!warehouse || requestsIndex < 0) throw new Error("Warehouse Material Requests navigation entry is missing.");
warehouse.items.splice(requestsIndex + 1, 0, { id: "warehouse-management.production-material-forecast", label: "Production Forecast",
  path: "/warehouse/production-forecast", permissions: ["CanViewProductionScheduleMaterialForecast"] });
// Batches whose production has started: the warehouse prepares (and swaps) their reserved lots before the requisition.
warehouse.items.splice(requestsIndex + 2, 0, { id: "warehouse-management.upcoming-batch-issues", label: "Upcoming Batch Issues",
  path: "/warehouse/upcoming-batch-issues", permissions: ["CanViewUpcomingBatchIssues"] });
warehouse.items.splice(requestsIndex + 3, 0, { id: "warehouse-management.material-disposals", label: "Material Disposals",
  path: "/warehouse/expired-materials/disposals", permissions: ["CanViewRawMaterialDisposal", "CanViewPackagingMaterialDisposal"] });

// Pages whose key changed in the permissions redesign (one key per task and context).
const pageKeys: Readonly<Record<string, string[]>> = {
  "/production/products": ["CanViewProductionProducts"],
  // Dashboards: one view key each.
  "/hr-dashboard": ["CanViewHrDashboard"],
  "/hr-executive-summary": ["CanViewHrExecutiveSummary"],
  "/qa-qc-dashboard/qc": ["CanViewQcDashboard"],
  "/qa-qc-dashboard/qa": ["CanViewQaDashboard"],
  "/warehouse-dashboard": ["CanViewWarehouseDashboard"],
  "/procurement-dashboard": ["CanViewProcurementDashboard"],
  "/logistics-dashboard": ["CanViewLogisticsDashboard"],
  "/services-dashboard": ["CanViewServicesDashboard"],
  "/stores-dashboard": ["CanViewStoresDashboard"],
  "/inventory-command-center": ["CanViewInventoryCommandCenter"],
  "/production-health-dashboard": ["CanViewProductionHealthDashboard"],
  "/fgtn-dashbord": ["CanViewFgtnDashboard"],
  // Handing over one's own approvals; IT hands over anyone's from its own page.
  "/qa/approval-rights-transfer": ["CanTransferApprovalRights"],
};
const setPageKeys = (items: CatalogItem[]): void => {
  for (const item of items) {
    if (item.path && pageKeys[item.path]) item.permissions = [...(pageKeys[item.path] ?? [])];
    if (item.children) setPageKeys(item.children);
  }
};
for (const group of catalog) setPageKeys(group.items);

// Shift crews and the rotation patterns they follow sit with the other shift settings.
const shiftScheduling = catalog.find((group) => group.id === "human-resource")?.items.find((item) => item.id === "human-resource.shift-scheduling");
const shiftCategoriesIndex = shiftScheduling?.children?.findIndex((item) => item.path === "/settings/shift-categories") ?? -1;
if (!shiftScheduling?.children || !shiftScheduling.permissions || shiftCategoriesIndex < 0) throw new Error("Shift Scheduling navigation entry is missing.");
shiftScheduling.permissions.push("CanViewShiftCrews", "CanViewShiftPatterns", "CanViewShiftSwapRequests", "CanViewShiftRosterRules", "CanViewStaffingNeeds");
shiftScheduling.children.splice(shiftCategoriesIndex + 1, 0,
  { id: "human-resource.shift-scheduling.shift-crews", label: "Shift Crews", path: "/settings/shift-crews", permissions: ["CanViewShiftCrews"] },
  { id: "human-resource.shift-scheduling.shift-patterns", label: "Shift Patterns", path: "/settings/shift-patterns", permissions: ["CanViewShiftPatterns"] },
  { id: "human-resource.shift-scheduling.shift-swaps", label: "Shift Swaps", path: "/shift-swaps", permissions: ["CanViewShiftSwapRequests"] },
  { id: "human-resource.shift-scheduling.roster-rules", label: "Roster Rules", path: "/settings/shift-roster-rules", permissions: ["CanViewShiftRosterRules"] },
  { id: "human-resource.shift-scheduling.staffing-needs", label: "Staffing Needs", path: "/settings/staffing-needs", permissions: ["CanViewStaffingNeeds"] });

// What people are trained in, and what production does with it when they sign a batch.
const humanResource = catalog.find((group) => group.id === "human-resource");
if (!humanResource) throw new Error("Human resource navigation group is missing.");
humanResource.items.push({ id: "human-resource.training", label: "Training", permissions: ["CanViewTrainingRecords", "CanViewSkills"], children: [
  { id: "human-resource.training.training-records", label: "Training Records", path: "/hr/training-records", permissions: ["CanViewTrainingRecords"] },
  { id: "human-resource.training.skills", label: "Skills", path: "/settings/skills", permissions: ["CanViewSkills"] }] });
// From filling a position to the day someone leaves.
humanResource.items.push({ id: "human-resource.recruitment", label: "Recruitment", path: "/hr/recruitment", permissions: ["CanViewVacancies"] },
  { id: "human-resource.employment", label: "Contracts and Leavers", permissions: ["CanViewEmploymentContracts", "CanViewLeavers", "CanViewEmploymentRules", "CanViewLeaverChecklist"], children: [
    { id: "human-resource.employment.contracts", label: "Employment Contracts", path: "/hr/employment-contracts", permissions: ["CanViewEmploymentContracts"] },
    { id: "human-resource.employment.leavers", label: "Leavers", path: "/hr/leavers", permissions: ["CanViewLeavers"] },
    { id: "human-resource.employment.rules", label: "Employment Rules", path: "/settings/employment-rules", permissions: ["CanViewEmploymentRules"] },
    { id: "human-resource.employment.leaver-checklist", label: "Leaver Checklist", path: "/settings/leaver-checklist", permissions: ["CanViewLeaverChecklist"] }] },
  { id: "human-resource.staff-cases", label: "Discipline and Grievances", path: "/hr/staff-cases", permissions: ["CanViewStaffCases"] },
  { id: "human-resource.staff-loans", label: "Loans and Advances", permissions: ["CanViewStaffLoans", "CanViewStaffLoanRules"], children: [
    { id: "human-resource.staff-loans.loans", label: "Staff Loans", path: "/hr/staff-loans", permissions: ["CanViewStaffLoans"] },
    { id: "human-resource.staff-loans.rules", label: "Staff Loan Rules", path: "/settings/staff-loan-rules", permissions: ["CanViewStaffLoanRules"] }] },
  { id: "human-resource.medical", label: "Medical Checks", permissions: ["CanViewMedicalChecks", "CanViewMedicalCheckTypes"], children: [
    { id: "human-resource.medical.checks", label: "Medical Checks", path: "/hr/medical-checks", permissions: ["CanViewMedicalChecks"] },
    { id: "human-resource.medical.types", label: "Medical Check Types", path: "/settings/medical-check-types", permissions: ["CanViewMedicalCheckTypes"] }] });
productionPlanning.items.push({ id: "production-planning.shift-handovers", label: "Shift Handovers", path: "/production/shift-handovers", permissions: ["CanViewShiftHandovers"] },
  { id: "production-planning.step-exceptions", label: "Step Exceptions", path: "/production/step-exceptions", permissions: ["CanViewStepExceptions"] },
  { id: "production-planning.step-signing", label: "Batch Step Signing", path: "/settings/step-signing", permissions: ["CanViewStepSigningRules"] });

// Balances and the rules behind them sit with the leave requests that use them.
const leaveMenu = catalog.find((group) => group.id === "human-resource")?.items.find((item) => item.id === "human-resource.leave-management");
if (!leaveMenu?.children || !leaveMenu.permissions) throw new Error("Leave Management navigation entry is missing.");
leaveMenu.permissions.push("CanViewLeaveBalances", "CanViewLeaveRules");
leaveMenu.children.push(
  { id: "human-resource.leave-management.leave-balances", label: "Leave Balances", path: "/hr/leave-balances", permissions: ["CanViewLeaveBalances"] },
  { id: "human-resource.leave-management.leave-rules", label: "Leave Rules", path: "/settings/leave-rules", permissions: ["CanViewLeaveRules"] });

// Completing missed clock-ins and setting the lateness limits sit with the attendance they change.
const attendanceMenu = catalog.find((group) => group.id === "human-resource")?.items.find((item) => item.id === "human-resource.attendance-and-schedule");
if (!attendanceMenu?.children || !attendanceMenu.permissions) throw new Error("Attendance & Schedule navigation entry is missing.");
attendanceMenu.permissions.push("CanViewAttendanceCorrections", "CanViewAttendanceSettings");
attendanceMenu.children.push(
  { id: "human-resource.attendance-and-schedule.attendance-corrections", label: "Attendance Corrections", path: "/hr/attendance-corrections", permissions: ["CanViewAttendanceCorrections"] },
  { id: "human-resource.attendance-and-schedule.attendance-settings", label: "Attendance Settings", path: "/settings/attendance-settings", permissions: ["CanViewAttendanceSettings"] });

// What employees ask to change on their record sits with the records it changes.
const staffMenu = catalog.find((group) => group.id === "human-resource")?.items.find((item) => item.id === "human-resource.employee-management");
if (!staffMenu?.children || !staffMenu.permissions) throw new Error("Employee Management navigation entry is missing.");
staffMenu.permissions.push("CanViewEmployeeDetailChanges");
staffMenu.children.push({ id: "human-resource.employee-management.employee-detail-changes", label: "Requests to Change Details", path: "/hr/employee-detail-changes", permissions: ["CanViewEmployeeDetailChanges"] });

// Everyone sees their own shifts, leave, payslips, details and loans, so these pages are not under a department's group.
main.items.push({ id: "main.my-shifts", label: "My Shifts", path: "/my-shifts", permissions: ["CanViewOwnShifts"] },
  { id: "main.my-leave", label: "My Leave", path: "/my-leave", permissions: ["CanViewOwnLeave"] },
  { id: "main.my-payslips", label: "My Payslips", path: "/my-payslips", permissions: ["CanViewOwnPayslip"] },
  { id: "main.my-details", label: "My Details", path: "/my-details", permissions: ["CanViewOwnDetails"] },
  { id: "main.my-loans", label: "My Loans", path: "/my-loans", permissions: ["CanViewOwnLoans"] });

// IT hands over the approvals of anyone on an approval document, such as a person who left.
const itSupport = catalog.find((group) => group.id === "it-support");
if (!itSupport) throw new Error("IT Support navigation group is missing.");
itSupport.items.push({ id: "it-support.approval-rights-transfer", label: "Transfer Approval Rights", path: "/it/approval-rights-transfer", permissions: ["CanTransferAnyApprovalRights"] });

// Production's requisition list has its own keys; the Warehouse issue list keeps CanViewRawMaterialRequisitions.
const productionRequisitionKeys: Readonly<Record<string, string>> = {
  CanViewRawMaterialRequisitions: "CanViewProductionRawMaterialRequisitions",
  CanViewPackagingMaterialRequisitions: "CanViewProductionPackagingMaterialRequisitions",
};
const useProductionRequisitionKeys = (items: CatalogItem[]): void => {
  for (const item of items) {
    if (item.permissions) item.permissions = item.permissions.map((key) => productionRequisitionKeys[key] ?? key);
    if (item.children) useProductionRequisitionKeys(item.children);
  }
};
for (const group of catalog) if (group.id.startsWith("production")) useProductionRequisitionKeys(group.items);

// R&D runs from the idea to the drafts Production releases. Each entry opens with the one key of its page.
const research = catalog.find((group) => group.id === "r-and-d");
if (!research) throw new Error("R&D navigation group is missing.");
const rndEntry = (group: string, name: string, label: string, path: string, permission: string): CatalogItem => ({ id: `${group}.${name}`, label, path, permissions: [permission] });
research.items = [...research.items.filter((item) => !item.path?.startsWith("/rnd/")),
  { ...rndEntry("r-and-d", "projects", "Projects", "/rnd/projects", "CanViewRndProjects"), covers: ["/rnd/trials", "/rnd/documents"] }, rndEntry("r-and-d", "formula-reviews", "Formula Reviews", "/rnd/formulation-reviews", "CanViewRndFormulations"),
  rndEntry("r-and-d", "stability-studies", "Stability Studies", "/rnd/stability-studies", "CanViewRndStabilityStudies"), rndEntry("r-and-d", "stability-pulls", "Stability Pulls", "/rnd/stability-pulls", "CanViewRndStabilityStudies"),
  rndEntry("r-and-d", "stability-chambers", "Stability Chambers", "/rnd/stability-chambers", "CanViewRndStabilityStudies"), rndEntry("r-and-d", "transfers", "Technology Transfers", "/rnd/transfers", "CanViewRndTechnologyTransfers"),
  rndEntry("r-and-d", "deviations", "Deviations", "/rnd/deviations", "CanViewRndDeviations")];
// QC and Production meet R&D work in their own groups. The store issues a trial's requisitions on its ordinary page.
if (!testing.permissions || !qualityControl) throw new Error("QC Testing navigation entry is missing.");
testing.permissions.push("CanViewRndTestRequests");
testing.children.push(rndEntry("quality-control.testing", "rnd-test-requests", "R&D Test Requests", "/rnd/test-requests", "CanViewRndTestRequests"));
productionPlanning.items.push(rndEntry("production-planning", "rnd-drafts", "Drafts from R&D", "/rnd/production-drafts", "CanViewRndProductionDrafts"));

// Environment, health and safety has its own group beside HR. Each entry opens with a key of its page.
catalog.splice(catalog.indexOf(humanResource) + 1, 0, { id: "ehs", label: "EHS", items: [
  { id: "ehs.my-work", label: "My EHS Work", path: "/ehs", permissions: ["CanViewOwnEhsWork"] },
  { id: "ehs.overview", label: "EHS Overview", path: "/ehs/overview", permissions: ["CanViewAllIncidents", "CanViewTeamIncidents", "CanViewAllObservations", "CanViewTeamObservations", "CanViewAllEhsInspections", "CanViewTeamEhsInspections"] },
  { id: "ehs.incidents", label: "Incidents", path: "/ehs/incidents", permissions: ["CanViewAllIncidents", "CanViewTeamIncidents"] },
  { id: "ehs.observations", label: "Observations", path: "/ehs/observations", permissions: ["CanViewAllObservations", "CanViewTeamObservations"] },
  { id: "ehs.inspections", label: "Inspections", path: "/ehs/inspections", permissions: ["CanViewAllEhsInspections", "CanViewTeamEhsInspections"] },
  { id: "ehs.audits", label: "EHS Audits", path: "/ehs/audits", permissions: ["CanViewAllEhsAudits", "CanViewTeamEhsAudits"] },
  { id: "ehs.regulations", label: "Regulations", path: "/ehs/regulations", permissions: ["CanViewEhsRegulations"] },
  { id: "ehs.licences", label: "Licences and Permits", path: "/ehs/licences", permissions: ["CanViewEhsLicences"] },
  { id: "ehs.certificates", label: "Safety Certificates", path: "/ehs/certificates", permissions: ["CanViewSafetyCertificates"] },
  { id: "ehs.actions", label: "EHS Actions", path: "/ehs/actions", permissions: ["CanViewAllEhsActions", "CanViewTeamEhsActions"] },
  { id: "ehs.hours", label: "Hours Worked", path: "/ehs/hours", permissions: ["CanViewEhsHours"] },
  { id: "ehs.checklists", label: "Checklists", path: "/ehs/settings/checklists", permissions: ["CanViewEhsChecklists"] },
  { id: "ehs.lists", label: "EHS Lists", path: "/ehs/settings/lists", permissions: ["CanViewEhsLists"] },
  { id: "ehs.rules", label: "EHS Rules", path: "/ehs/settings/rules", permissions: ["CanViewEhsRules"] },
] });

await writeFile(output, `// Generated by scripts/import-navigation.ts from the Oryx Next sidebar. Do not edit.
import type { NavigationGroup } from "./navigation-model.ts";

export const navigationCatalog = ${JSON.stringify(catalog, null, 2)} as const satisfies readonly NavigationGroup[];

export type NavigationGroupId = (typeof navigationCatalog)[number]["id"];
`);
console.log(`Imported ${catalog.length} groups and ${seen.size - catalog.length} entries.`);
