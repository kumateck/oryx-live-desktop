import type { ModuleManifest } from "../contract";
import { costingPermissions as p } from "./lib/costing";
import { commercialKeys } from "./lib/commercial-transactions";
import { priceListKeys } from "./lib/price-lists";
// Product list prices and customer pricing agreements, each in the currency it is priced in.
export const manifest = {
  id: "costing", label: "Costing", root: "/finance/costing", order: 11,
  // Costing holds price lists, Pending Packing Lists / Commercial Transactions and customer agreements, each with its own view key.
  access: { kind: "some", permissions: [priceListKeys.view, commercialKeys.view, p.manage] }, routes: [
    // The Costing entry opens price lists, or the commercial tabs for someone who only works there (the page redirects).
    { pattern: "/finance/costing", access: { kind: "some", permissions: [priceListKeys.view, commercialKeys.view] } },
    { pattern: "/finance/costing/pending", access: { kind: "all", permissions: [commercialKeys.view] } },
    { pattern: "/finance/costing/transactions", access: { kind: "all", permissions: [commercialKeys.view] } },
    { pattern: "/finance/costing/revisions/:id", access: { kind: "all", permissions: [priceListKeys.view] } },
    { pattern: "/finance/costing/agreements", access: { kind: "all", permissions: [p.manage] } },
    { pattern: "/finance/costing/agreements/:id", access: { kind: "all", permissions: [p.manage] } },
  ],
} satisfies ModuleManifest<"costing", "/finance/costing">;
