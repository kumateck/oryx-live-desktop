import type { ModuleManifest } from "../contract";
export const manifest = { id: "medical-checks", label: "Medical checks", root: "/hr/medical-checks", order: 134,
  access: { kind: "all", permissions: ["CanViewMedicalChecks"] },
} satisfies ModuleManifest<"medical-checks", "/hr/medical-checks">;
