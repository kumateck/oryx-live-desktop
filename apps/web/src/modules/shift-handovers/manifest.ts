import { handoverPermissions as keys } from "@/shared/shift-handover/handover-api";
import type { ModuleManifest } from "../contract";
export const manifest = { id: "shift-handovers", label: "Shift handovers", root: "/production/shift-handovers", order: 53,
  access: { kind: "all", permissions: [keys.view] },
  routes: [
    { pattern: "/production/shift-handovers/new", access: { kind: "all", permissions: [keys.view, keys.write] } },
    { pattern: "/production/shift-handovers/:id/edit", access: { kind: "all", permissions: [keys.view, keys.write] } },
  ],
} satisfies ModuleManifest<"shift-handovers", "/production/shift-handovers">;
