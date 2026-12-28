import type { ModuleManifest } from "../contract";
export const manifest = { id: "my-details", label: "My details", root: "/my-details", order: 9,
  access: { kind: "all", permissions: ["CanViewOwnDetails"] },
} satisfies ModuleManifest<"my-details", "/my-details">;
