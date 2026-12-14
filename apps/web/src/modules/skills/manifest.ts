import type { ModuleManifest } from "../contract";
export const manifest = { id: "skills", label: "Skills", root: "/settings/skills", order: 95,
  access: { kind: "all", permissions: ["CanViewSkills"] },
} satisfies ModuleManifest<"skills", "/settings/skills">;
