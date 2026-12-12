import { ownLeavePermission } from "@/shared/leave/leave-balance-api";
import type { ModuleManifest } from "../contract";
export const manifest = { id: "my-leave", label: "My leave", root: "/my-leave", order: 9,
  access: { kind: "all", permissions: [ownLeavePermission] },
} satisfies ModuleManifest<"my-leave", "/my-leave">;
