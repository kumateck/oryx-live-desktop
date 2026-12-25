import type { NavigationGroup, NavigationItem } from "./navigation-model.ts";

/**
 * Named sections for the sidebar of a long module. The catalogue is generated, so sections are kept
 * here and refer to its entries by ID. They only arrange entries: addresses and permissions stay with the entry.
 *
 * A new entry in a module listed here must be placed in a section; `tests/navigation-sections.test.ts` checks it.
 */
export interface NavigationSection {
  readonly label: string;
  /** Entry IDs without the owner's prefix. A heading without a page of its own gives its entries to the section. */
  readonly items: readonly string[];
}

/** Sections by the ID of the module, or of a heading inside one. */
export const navigationSections: Readonly<Record<string, readonly NavigationSection[]>> = {
  "finance-ledger": [
    { label: "General Ledger", items: ["daily-work", "waiting", "entries", "accounts", "open-items", "parties", "rates", "close", "statements"] },
    { label: "Cash & Bank", items: ["payments", "receipts", "bank-transfers", "reconciliation", "cash", "bank-accounts", "bank-details", "payment-files", "payment-settings"] },
    { label: "Credit & Collections", items: ["credit-limits", "credit-rule", "collections", "customer-statements", "disputes", "credit-losses", "write-offs"] },
    { label: "Expenses", items: ["my-expenses", "expense-claims", "staff-advances", "petty-cash", "service-bills", "prepaid-costs", "projects", "expense-balances", "expense-setup"] },
    { label: "Budgets", items: ["budgets", "budget-comparison", "budget-rules", "cost-centres"] },
    { label: "Stock & Profit", items: ["stock-value", "batch-profit", "production-rates", "trace", "recall-value", "rebates"] },
    { label: "Assets & Leases", items: ["assets", "asset-classes", "depreciation", "asset-counts", "asset-reports", "asset-tax-book", "leases", "lease-interest", "lease-report", "lease-rules"] },
    { label: "Loans & Trade Credit", items: ["loans", "trade-credits", "guarantees", "facilities", "funding-payments", "funding-due", "covenants", "funding-proof", "funding-settings"] },
    { label: "Payroll", items: ["payroll", "payroll-debts", "staff-provisions", "labour-cost", "payroll-setup"] },
    { label: "Tax", items: ["tax", "tax-codes", "tax-returns", "tax-details", "income-tax"] },
    { label: "Group Companies", items: ["groups", "group-dealings", "group-goods", "group-balances", "group-entries", "group-rates", "group-accounts", "group-statements"] },
    { label: "Setup", items: ["companies", "setup", "settings", "rules"] },
  ],
  "production-planning": [
    { label: "Planning", items: ["products", "production-orders", "product-schedule"] },
    { label: "Materials", items: ["requisition", "stock-transfer-requests"] },
    { label: "Shop Floor", items: ["white-placebo", "repackaging", "shift-handovers", "step-exceptions", "step-signing"] },
    { label: "R&D Handover", items: ["rnd-drafts"] },
  ],
  "r-and-d": [
    { label: "Formulation", items: ["formula-builder", "projects", "formula-reviews"] },
    { label: "Stability", items: ["stability-studies", "stability-pulls", "stability-chambers"] },
    { label: "Transfer & Deviations", items: ["transfers", "deviations"] },
  ],
  "quality-control.qc-worksheets": [
    { label: "Setup", items: ["standard-test-procedures", "worksheet-templates", "import-worksheet-templates", "ai-extraction-settings", "specifications", "specification-proposals", "sampling-point-groups"] },
    { label: "Testing", items: ["test-requests", "test-room"] },
    { label: "Review & Release", items: ["worksheet-review", "oos-cases", "qc-approvals", "certificates"] },
    { label: "Monitoring", items: ["monitoring-programs", "water-quality"] },
  ],
  "quality-assurance": [
    { label: "Batch Records", items: ["products", "issue-bmr-bpr", "issued-bmr-records"] },
    { label: "Testing & OOS", items: ["analytical-test-requests", "material-retests", "oos-investigations"] },
    { label: "Suppliers", items: ["suppliers", "manufacturers", "supplier-compliance", "approved-vendor-list"] },
  ],
  "fg-warehouse": [
    { label: "Receiving & Stock", items: ["fgtn", "products", "approved-products", "repackaging"] },
    { label: "Orders & Packing", items: ["production-orders", "customer-purchase-orders", "packing-list"] },
    { label: "Dispatch & Returns", items: ["shipping", "returns", "customer-transfers", "product-recalls"] },
  ],
  ehs: [
    { label: "My Work", items: ["my-work", "overview"] },
    { label: "Events", items: ["incidents", "observations", "actions", "hours"] },
    { label: "Checks & Audits", items: ["inspections", "audits"] },
    { label: "Compliance", items: ["regulations", "licences", "certificates"] },
    { label: "Setup", items: ["checklists", "lists", "rules"] },
  ],
  "system-settings": [
    { label: "General", items: ["system-configuration", "configuration-collections", "code-settings", "production-board-order"] },
    { label: "Organization", items: ["sites", "organization-configuration"] },
    { label: "Inventory", items: ["inventory-configuration"] },
    { label: "Procedures & Templates", items: ["questions", "templates", "full-procedures-areas", "procedure-questions", "procedure-sections", "procedure-forms", "procedure-activities", "workflow-templates"] },
    { label: "Approvals & Alerts", items: ["approvals", "document-reviews", "alerts-and-notifications"] },
    { label: "Security", items: ["signature-settings", "change-password", "change-user-password"] },
  ],
};

const slug = (value: string) => value.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function arrange(ownerId: string, items: readonly NavigationItem[]): readonly NavigationItem[] {
  const sections = navigationSections[ownerId];
  if (!sections) return items;
  const left = new Map(items.map((item) => [item.id, item]));
  const arranged = sections.flatMap((section): NavigationItem[] => {
    const children = section.items.flatMap((key): readonly NavigationItem[] => {
      const item = left.get(`${ownerId}.${key}`);
      if (!item) return [];
      left.delete(item.id);
      return !item.path && item.children ? item.children : [item];
    });
    // ":" never appears in a catalogue ID, so a section cannot be mistaken for an entry.
    return children.length ? [{ id: `${ownerId}:${slug(section.label)}`, label: section.label, children }] : [];
  });
  // An entry nobody has placed yet is still shown.
  return [...arranged, ...left.values()];
}

/**
 * Puts the entries under their named sections. Apply it to what the user may already see: a section with
 * nothing visible is dropped, and an entry keeps the permissions of the heading it came from.
 */
export function withSections(groups: readonly NavigationGroup[]): NavigationGroup[] {
  const inside = (item: NavigationItem): NavigationItem => item.children
    ? { ...item, children: arrange(item.id, item.children.map(inside)) } : item;
  return groups.map((group) => ({ ...group, items: arrange(group.id, group.items.map(inside)) }));
}
