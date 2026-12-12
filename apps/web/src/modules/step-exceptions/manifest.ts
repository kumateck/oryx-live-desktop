import type { ModuleManifest } from "../contract";
export const manifest = { id: "step-exceptions", label: "Step exceptions", root: "/production/step-exceptions", order: 52,
  access: { kind: "all", permissions: ["CanViewStepExceptions"] },
} satisfies ModuleManifest<"step-exceptions", "/production/step-exceptions">;
