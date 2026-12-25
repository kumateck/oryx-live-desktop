import type { ModuleManifest } from "../contract";
import { ehsListsPath, ehsPermissions, ehsRulesPath } from "./lib/ehs";
// Environment, health and safety. This part has the set-up pages; reports, actions and inspections follow.
export const manifest = { id: "ehs", label: "EHS", root: "/ehs", order: 47,
  access: { kind: "all", permissions: [ehsPermissions.ownWork] },
  routes: [
    { pattern: ehsListsPath, access: { kind: "all", permissions: [ehsPermissions.viewLists] } },
    { pattern: ehsRulesPath, access: { kind: "all", permissions: [ehsPermissions.viewRules] } },
  ],
} satisfies ModuleManifest<"ehs", "/ehs">;
