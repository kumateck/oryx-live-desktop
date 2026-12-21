import type { ModuleManifest } from "../contract";

export const manifest = {
  id: "fg-allocations",
  label: "Packing lists",
  root: "/crm/allocations",
  order: 95,
  access: { kind: "all", permissions: ["CanViewPackingList"] },
  routes: [{ pattern: "/crm/allocations/:id", access: { kind: "all", permissions: ["CanViewPackingList"] } }],
} satisfies ModuleManifest<"fg-allocations", "/crm/allocations">;
