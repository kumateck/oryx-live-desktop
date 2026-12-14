import { leaveRulesPermissions } from "@/shared/leave/leave-balance-api";
import type { ModuleManifest } from "../contract";
export const manifest = { id: "leave-rules", label: "Leave rules", root: "/settings/leave-rules", order: 95,
  access: { kind: "all", permissions: [leaveRulesPermissions.view] },
} satisfies ModuleManifest<"leave-rules", "/settings/leave-rules">;
