import type { ModuleManifest } from "../contract";
export const manifest = { id: "step-signing-rules", label: "Batch step signing", root: "/settings/step-signing", order: 97,
  access: { kind: "all", permissions: ["CanViewStepSigningRules"] },
} satisfies ModuleManifest<"step-signing-rules", "/settings/step-signing">;
