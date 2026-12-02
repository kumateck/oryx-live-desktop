import type { ModuleManifest } from "../contract";
import { disposalPath, disposalRegisterAccess } from "./lib/disposals";

export const manifest = {
  id: "expired-materials",
  label: "Expired materials",
  root: "/warehouse/expired-materials",
  order: 64,
  routes: [
    { pattern: disposalPath, access: disposalRegisterAccess },
    { pattern: "/warehouse/expired-materials/:id", access: { kind: "all", permissions: ["CanViewExpiredMaterials"] } },
  ],
  access: { kind: "all", permissions: ["CanViewExpiredMaterials"] },
} satisfies ModuleManifest<"expired-materials", "/warehouse/expired-materials">;
