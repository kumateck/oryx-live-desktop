import type { ModuleManifest } from "../contract";
import { contractPermissions } from "@/shared/hr/contracts-api";
export const manifest = { id: "employment-contracts", label: "Employment contracts", root: "/hr/employment-contracts", order: 43,
  access: { kind: "all", permissions: [contractPermissions.view] },
} satisfies ModuleManifest<"employment-contracts", "/hr/employment-contracts">;
