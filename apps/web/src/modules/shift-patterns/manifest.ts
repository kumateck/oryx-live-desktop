import type { ModuleManifest } from "../contract";
export const manifest = { id: "shift-patterns", label: "Shift patterns", root: "/settings/shift-patterns", order: 91,
  access: { kind: "all", permissions: ["CanViewShiftPatterns"] },
} satisfies ModuleManifest<"shift-patterns", "/settings/shift-patterns">;
