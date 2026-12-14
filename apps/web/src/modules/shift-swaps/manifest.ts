import type { ModuleManifest } from "../contract";
export const manifest = { id: "shift-swaps", label: "Shift swaps", root: "/shift-swaps", order: 142,
  access: { kind: "all", permissions: ["CanViewShiftSwapRequests"] },
} satisfies ModuleManifest<"shift-swaps", "/shift-swaps">;
