import type { ModuleManifest } from "../contract";
import { shippingKeys } from "./lib/shipping";

export const manifest = {
  id: "fg-shipping",
  label: "Loading, Waybills & Delivery",
  root: "/warehouse/shipping",
  order: 96,
  // The page serves two tasks: loading, waybills and delivery, and the batch substitution history; each tab checks its own key.
  access: { kind: "some", permissions: [shippingKeys.view, shippingKeys.viewSubstitutions] },
} satisfies ModuleManifest<"fg-shipping", "/warehouse/shipping">;
