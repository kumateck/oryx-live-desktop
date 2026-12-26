import type { ModuleManifest } from "../contract";
export const manifest = { id: "my-loans", label: "My loans", root: "/my-loans", order: 9,
  access: { kind: "all", permissions: ["CanViewOwnLoans"] },
} satisfies ModuleManifest<"my-loans", "/my-loans">;
