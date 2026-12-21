import type { ModuleManifest } from "../contract";
import { repackagingKeys, repackagingPath } from "./lib/repackaging";

export const manifest = {
  id: "fg-repackaging", label: "Repackaging", root: repackagingPath, order: 99,
  access: { kind: "all", permissions: [repackagingKeys.view] },
} satisfies ModuleManifest<"fg-repackaging", typeof repackagingPath>;
