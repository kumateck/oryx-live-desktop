import type { ModuleManifest } from "../contract";
export const manifest = { id: "medical-check-types", label: "Medical check types", root: "/settings/medical-check-types", order: 97,
  access: { kind: "all", permissions: ["CanViewMedicalCheckTypes"] },
} satisfies ModuleManifest<"medical-check-types", "/settings/medical-check-types">;
