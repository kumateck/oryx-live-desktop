import { candidatePermissions, vacancyPermissions } from "@/shared/hr/recruitment-api";
import type { ModuleManifest } from "../contract";
export const manifest = { id: "recruitment", label: "Recruitment", root: "/hr/recruitment", order: 45,
  access: { kind: "all", permissions: [vacancyPermissions.view] },
  routes: [{ pattern: "/hr/recruitment/candidates/:id", access: { kind: "all", permissions: [vacancyPermissions.view, candidatePermissions.view] } }],
} satisfies ModuleManifest<"recruitment", "/hr/recruitment">;
