import type { ModuleManifest } from "../contract";
export const manifest = { id: "shift-roster-rules", label: "Roster rules", root: "/settings/shift-roster-rules", order: 94,
  access: { kind: "all", permissions: ["CanViewShiftRosterRules"] },
} satisfies ModuleManifest<"shift-roster-rules", "/settings/shift-roster-rules">;
