import type { ModuleManifest } from "../contract";
import { customerTransferKeys, customerTransfersPath } from "./lib/customer-transfers";

export const manifest = {
  id: "customer-transfers", label: "Customer Transfers", root: customerTransfersPath, order: 99,
  access: { kind: "all", permissions: [customerTransferKeys.view] },
} satisfies ModuleManifest<"customer-transfers", typeof customerTransfersPath>;
