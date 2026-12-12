import { leaverPermissions } from "@/shared/hr/leavers-api";
import type { ModuleManifest } from "../contract";
export const manifest = { id: "leavers", label: "Leavers", root: "/hr/leavers", order: 44,
  access: { kind: "all", permissions: [leaverPermissions.view] },
} satisfies ModuleManifest<"leavers", "/hr/leavers">;
