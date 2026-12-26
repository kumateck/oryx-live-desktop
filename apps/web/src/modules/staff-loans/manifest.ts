import type { ModuleManifest } from "../contract";
export const manifest = { id: "staff-loans", label: "Staff loans", root: "/hr/staff-loans", order: 137,
  access: { kind: "all", permissions: ["CanViewStaffLoans"] },
} satisfies ModuleManifest<"staff-loans", "/hr/staff-loans">;
