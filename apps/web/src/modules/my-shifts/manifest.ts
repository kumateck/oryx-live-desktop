import type { ModuleManifest } from "../contract";
export const manifest = { id: "my-shifts", label: "My shifts", root: "/my-shifts", order: 8,
  access: { kind: "all", permissions: ["CanViewOwnShifts"] },
} satisfies ModuleManifest<"my-shifts", "/my-shifts">;
