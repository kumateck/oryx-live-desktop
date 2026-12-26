import type { ModuleManifest } from "../contract";
export const manifest = { id: "staff-loan-rules", label: "Staff loan rules", root: "/settings/staff-loan-rules", order: 97,
  access: { kind: "all", permissions: ["CanViewStaffLoanRules"] },
} satisfies ModuleManifest<"staff-loan-rules", "/settings/staff-loan-rules">;
