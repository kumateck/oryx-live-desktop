import type { ModuleManifest } from "../contract";
export const manifest = { id: "shift-crews", label: "Shift crews", root: "/settings/shift-crews", order: 91,
  access: { kind: "all", permissions: ["CanViewShiftCrews"] },
} satisfies ModuleManifest<"shift-crews", "/settings/shift-crews">;
