import type { ModuleManifest } from "../contract";
export const manifest = { id: "my-payslips", label: "My payslips", root: "/my-payslips", order: 9,
  access: { kind: "all", permissions: ["CanViewOwnPayslip"] },
} satisfies ModuleManifest<"my-payslips", "/my-payslips">;
