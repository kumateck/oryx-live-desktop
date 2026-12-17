import { stockRejectionPermissions } from "./lib/stock-rejection-access";
import type { ModuleManifest } from "../contract";

export const manifest = {
  id: "pending-approvals",
  label: "My pending approvals",
  root: "/qa/pending-approvals",
  order: 20,
  routes: [{ pattern: "/qa/pending-approvals/PackingDeviation/:id", access: { kind: "all", permissions: ["CanViewPendingApprovals", "CanViewQaPackingDeviations"] } }],
  access: { kind: "all", permissions: ["CanViewPendingApprovals"] },
} satisfies ModuleManifest<"pending-approvals", "/qa/pending-approvals">;

export const productionStockRejectionAccess = stockRejectionPermissions;
export { certificateWorksheetAccess } from "@/shared/qc/test-correction-access";
export { packingDeviationAccess } from "@/shared/packing/yield-deviation";
