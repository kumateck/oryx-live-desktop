import type { ModuleManifest } from "../contract";
export const manifest = { id: "leaver-checklist", label: "Leaver checklist", root: "/settings/leaver-checklist", order: 95,
  access: { kind: "all", permissions: ["CanViewLeaverChecklist"] },
} satisfies ModuleManifest<"leaver-checklist", "/settings/leaver-checklist">;
