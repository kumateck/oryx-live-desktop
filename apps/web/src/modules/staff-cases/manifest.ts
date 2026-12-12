import { staffCasePermissions } from "@/shared/hr/staff-cases-api";
import type { ModuleManifest } from "../contract";
export const manifest = { id: "staff-cases", label: "Discipline and grievances", root: "/hr/staff-cases", order: 46,
  access: { kind: "all", permissions: [staffCasePermissions.view] },
} satisfies ModuleManifest<"staff-cases", "/hr/staff-cases">;
