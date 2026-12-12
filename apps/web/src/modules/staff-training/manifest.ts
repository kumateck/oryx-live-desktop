import type { ModuleManifest } from "../contract";
export const manifest = { id: "staff-training", label: "Training records", root: "/hr/training-records", order: 134,
  access: { kind: "all", permissions: ["CanViewTrainingRecords"] },
} satisfies ModuleManifest<"staff-training", "/hr/training-records">;
