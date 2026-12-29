import type { ModuleManifest } from "../contract";
import { ehsListsPath, ehsPermissions, ehsRulesPath } from "./lib/ehs";
import { actionPath, actionsPath, canListActions, canOpenAction, myActionPath } from "./lib/actions";
import { auditAnswerPath, auditPath, auditsPath, canViewAudits } from "./lib/audits";
import { canViewCertificates, certificatesPath } from "./lib/certificates";
import { licenceKeys, licencePath, licencesPath, regulationKeys, regulationPath, regulationsPath } from "./lib/compliance";
import { hoursKeys, hoursPath } from "./lib/hours";
import { answerPath, canAnswer, canViewInspections, checklistKeys, checklistPath, checklistsPath, inspectionPath, inspectionsPath, newChecklistPath } from "./lib/inspections";
import { canRecord, canSeeOverview, canView, incident, newRecordPath, observation, overviewPath, reportKinds, stepsPath } from "./lib/reports";
// Environment, health and safety: reporting, the incidents, observations, inspections and audits with their closing, regulations, licences, safety certificates, the overview, and the set-up pages.
const incidents = reportKinds[incident], observations = reportKinds[observation];
export const manifest = { id: "ehs", label: "EHS", root: "/ehs", order: 47,
  access: { kind: "all", permissions: [ehsPermissions.ownWork] },
  routes: [
    { pattern: "/ehs/my-reports/:id", access: { kind: "all", permissions: [ehsPermissions.ownWork] } },
    { pattern: myActionPath(":id"), access: { kind: "all", permissions: [ehsPermissions.ownWork] } },
    { pattern: overviewPath, access: canSeeOverview },
    { pattern: "/ehs/incidents", access: canView(incidents) },
    { pattern: "/ehs/incidents/new", access: { kind: "all", permissions: [incidents.keys.report] } },
    { pattern: newRecordPath(incidents), access: canRecord(incidents) },
    { pattern: "/ehs/incidents/:id", access: canView(incidents) },
    { pattern: stepsPath(incidents, ":id"), access: canView(incidents) },
    { pattern: "/ehs/observations", access: canView(observations) },
    { pattern: "/ehs/observations/new", access: { kind: "all", permissions: [observations.keys.report] } },
    { pattern: newRecordPath(observations), access: canRecord(observations) },
    { pattern: "/ehs/observations/:id", access: canView(observations) },
    { pattern: stepsPath(observations, ":id"), access: canView(observations) },
    { pattern: actionsPath, access: canListActions },
    { pattern: actionPath(":id"), access: canOpenAction },
    { pattern: inspectionsPath, access: canViewInspections },
    { pattern: inspectionPath(":id"), access: canViewInspections },
    { pattern: answerPath(":id"), access: canAnswer },
    { pattern: auditsPath, access: canViewAudits },
    { pattern: auditPath(":id"), access: canViewAudits },
    { pattern: auditAnswerPath(":id"), access: canAnswer },
    { pattern: regulationsPath, access: { kind: "all", permissions: [regulationKeys.view] } },
    { pattern: regulationPath(":id"), access: { kind: "all", permissions: [regulationKeys.view] } },
    { pattern: licencesPath, access: { kind: "all", permissions: [licenceKeys.view] } },
    { pattern: licencePath(":id"), access: { kind: "all", permissions: [licenceKeys.view] } },
    { pattern: certificatesPath, access: canViewCertificates },
    { pattern: hoursPath, access: { kind: "all", permissions: [hoursKeys.view] } },
    { pattern: checklistsPath, access: { kind: "all", permissions: [checklistKeys.view] } },
    { pattern: newChecklistPath, access: { kind: "all", permissions: [checklistKeys.create] } },
    { pattern: checklistPath(":id"), access: { kind: "all", permissions: [checklistKeys.view] } },
    { pattern: ehsListsPath, access: { kind: "all", permissions: [ehsPermissions.viewLists] } },
    { pattern: ehsRulesPath, access: { kind: "all", permissions: [ehsPermissions.viewRules] } },
  ],
} satisfies ModuleManifest<"ehs", "/ehs">;
