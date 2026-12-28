import { correctionPermissions } from "@/shared/attendance/corrections-api";
import type { ModuleManifest } from "../contract";
export const manifest = { id: "attendance-corrections", label: "Attendance corrections", root: "/hr/attendance-corrections", order: 132,
  access: { kind: "all", permissions: [correctionPermissions.view] },
} satisfies ModuleManifest<"attendance-corrections", "/hr/attendance-corrections">;
