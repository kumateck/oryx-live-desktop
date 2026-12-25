import type { ModuleManifest } from "../contract";
import { ehsListsPath, ehsPermissions, ehsRulesPath } from "./lib/ehs";
import { actionPath, actionsPath, canListActions, canOpenAction, myActionPath } from "./lib/actions";
import { canSeeOverview, canView, incident, observation, overviewPath, reportKinds } from "./lib/reports";
// Environment, health and safety: reporting, the incidents and observations with their closing, the overview, and the set-up pages. Inspections follow.
const incidents = reportKinds[incident], observations = reportKinds[observation];
export const manifest = { id: "ehs", label: "EHS", root: "/ehs", order: 47,
  access: { kind: "all", permissions: [ehsPermissions.ownWork] },
  routes: [
    { pattern: "/ehs/my-reports/:id", access: { kind: "all", permissions: [ehsPermissions.ownWork] } },
    { pattern: myActionPath(":id"), access: { kind: "all", permissions: [ehsPermissions.ownWork] } },
    { pattern: overviewPath, access: canSeeOverview },
    { pattern: "/ehs/incidents", access: canView(incidents) },
    { pattern: "/ehs/incidents/new", access: { kind: "all", permissions: [incidents.keys.report] } },
    { pattern: "/ehs/incidents/:id", access: canView(incidents) },
    { pattern: "/ehs/observations", access: canView(observations) },
    { pattern: "/ehs/observations/new", access: { kind: "all", permissions: [observations.keys.report] } },
    { pattern: "/ehs/observations/:id", access: canView(observations) },
    { pattern: actionsPath, access: canListActions },
    { pattern: actionPath(":id"), access: canOpenAction },
    { pattern: ehsListsPath, access: { kind: "all", permissions: [ehsPermissions.viewLists] } },
    { pattern: ehsRulesPath, access: { kind: "all", permissions: [ehsPermissions.viewRules] } },
  ],
} satisfies ModuleManifest<"ehs", "/ehs">;
