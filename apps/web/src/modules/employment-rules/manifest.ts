import type { ModuleManifest } from "../contract";
export const manifest = { id: "employment-rules", label: "Employment rules", root: "/settings/employment-rules", order: 95,
  access: { kind: "all", permissions: ["CanViewEmploymentRules"] },
} satisfies ModuleManifest<"employment-rules", "/settings/employment-rules">;
