import { leaveBalancePermissions as keys } from "@/shared/leave/leave-balance-api";
import type { ModuleManifest } from "../contract";
export const manifest = { id: "leave-balances", label: "Leave balances", root: "/hr/leave-balances", order: 133,
  access: { kind: "all", permissions: [keys.view] },
  routes: [{ pattern: "/hr/leave-balances/opening", access: { kind: "all", permissions: [keys.view, keys.open] } }],
} satisfies ModuleManifest<"leave-balances", "/hr/leave-balances">;
