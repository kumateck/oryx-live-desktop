import type { ModuleManifest } from "../contract";
export const manifest = { id: "staffing-needs", label: "Staffing needs", root: "/settings/staffing-needs", order: 96,
  access: { kind: "all", permissions: ["CanViewStaffingNeeds"] },
} satisfies ModuleManifest<"staffing-needs", "/settings/staffing-needs">;
