import type { ModuleManifest } from "../contract";
import { exceptionKeys, returnsPath } from "./lib/exceptions";

export const manifest = {
  id: "fg-exceptions", label: "Returns & Exceptions", root: returnsPath, order: 99,
  access: { kind: "all", permissions: [exceptionKeys.view] },
} satisfies ModuleManifest<"fg-exceptions", typeof returnsPath>;
