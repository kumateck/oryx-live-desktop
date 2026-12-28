import type { ModuleManifest } from "../contract";
export const manifest = { id: "employee-detail-changes", label: "Requests to change details", root: "/hr/employee-detail-changes", order: 126,
  access: { kind: "all", permissions: ["CanViewEmployeeDetailChanges"] },
} satisfies ModuleManifest<"employee-detail-changes", "/hr/employee-detail-changes">;
