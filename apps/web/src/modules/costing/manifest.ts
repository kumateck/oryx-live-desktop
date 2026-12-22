import type { ModuleManifest } from "../contract";
import { costingPermissions as p } from "./lib/costing";
import { commercialKeys } from "./lib/commercial-transactions";
import { creditNoteKeys } from "./lib/credit-notes";
import { landedCostKeys } from "./lib/landed-costs";
import { priceListKeys } from "./lib/price-lists";
// Product list prices and customer pricing agreements, each in the currency it is priced in.
export const manifest = {
  id: "costing", label: "Costing", root: "/finance/costing", order: 11,
  // Costing holds price lists, Pending Packing Lists / Commercial Transactions, Customer Purchase Orders, credit notes, landed costs, batch costs, the Material Cost and Product Costing Schedules and customer agreements, each with its own view key.
  access: { kind: "some", permissions: [priceListKeys.view, commercialKeys.view, commercialKeys.viewPfi, creditNoteKeys.view, creditNoteKeys.create, landedCostKeys.view, landedCostKeys.viewBatches, landedCostKeys.viewSchedule, landedCostKeys.viewProductSchedule, p.manage] }, routes: [
    // Price lists. The address was the Costing entry before each page had its own, so it sends someone without price lists to the first page they may open.
    { pattern: "/finance/costing", access: { kind: "some", permissions: [priceListKeys.view, commercialKeys.view, creditNoteKeys.view, landedCostKeys.view, landedCostKeys.viewBatches, landedCostKeys.viewSchedule, landedCostKeys.viewProductSchedule, p.manage] } },
    { pattern: "/finance/costing/pending", access: { kind: "all", permissions: [commercialKeys.view] } },
    { pattern: "/finance/costing/transactions", access: { kind: "all", permissions: [commercialKeys.view] } },
    // Customer Purchase Order: both tabs and the approval document need the PFI view key; each action carries its own key.
    { pattern: "/finance/costing/customer-orders", access: { kind: "all", permissions: [commercialKeys.viewPfi] } },
    { pattern: "/finance/costing/customer-orders/approved", access: { kind: "all", permissions: [commercialKeys.viewPfi] } },
    // The approval document reads the transaction's detail, which the server guards with the commercial view key.
    { pattern: "/finance/costing/customer-orders/:id", access: { kind: "all", permissions: [commercialKeys.viewPfi, commercialKeys.view] } },
    { pattern: "/finance/costing/revisions/:id", access: { kind: "all", permissions: [priceListKeys.view] } },
    { pattern: "/finance/costing/credit-notes", access: { kind: "all", permissions: [creditNoteKeys.view] } },
    { pattern: "/finance/costing/credit-notes/new", access: { kind: "all", permissions: [creditNoteKeys.create] } },
    { pattern: "/finance/costing/credit-notes/:id", access: { kind: "all", permissions: [creditNoteKeys.view] } },
    { pattern: "/finance/costing/landed-costs", access: { kind: "all", permissions: [landedCostKeys.view] } },
    { pattern: "/finance/costing/landed-costs/:id", access: { kind: "all", permissions: [landedCostKeys.view] } },
    { pattern: "/finance/costing/batch-costs", access: { kind: "all", permissions: [landedCostKeys.viewBatches] } },
    { pattern: "/finance/costing/material-cost-schedule", access: { kind: "all", permissions: [landedCostKeys.viewSchedule] } },
    { pattern: "/finance/costing/product-costing-schedule", access: { kind: "all", permissions: [landedCostKeys.viewProductSchedule] } },
    { pattern: "/finance/costing/agreements", access: { kind: "all", permissions: [p.manage] } },
    { pattern: "/finance/costing/agreements/:id", access: { kind: "all", permissions: [p.manage] } },
  ],
} satisfies ModuleManifest<"costing", "/finance/costing">;
