import type { Choice, Report } from "../schemas/report-schema";
import type { Audit } from "../schemas/audit-schema";
import type { ActionLine } from "../schemas/action-schema";
import type { Inspection } from "../schemas/inspection-schema";
import { recordPath } from "./actions";
import { auditPath } from "./audits";
import { inspectionPath, submitted } from "./inspections";
import { incident, inProgress, reportKinds } from "./reports";

/** What findings and actions belong to: a report, an inspection or an audit. */
export interface FollowedRecord {
  on: "report" | "inspection" | "audit"; id: string; number: string; version: number;
  /** Findings and actions can change now. */
  open: boolean;
  sites: readonly Choice[]; askInjury: boolean; questions: readonly { id: string; text: string }[];
  /** People who cannot be given an action of this record. */
  notResponsible: readonly string[];
}
export const ofReport = (report: Report): FollowedRecord => ({ on: "report", id: report.id, number: report.number, version: report.version, open: report.status === inProgress, sites: report.site ? [report.site] : [], askInjury: report.kind === incident, questions: [], notResponsible: [] });
export const ofInspection = (inspection: Inspection): FollowedRecord => ({ on: "inspection", id: inspection.id, number: inspection.number, version: inspection.version, open: inspection.status === submitted, sites: inspection.sites, askInjury: false, questions: inspection.questions, notResponsible: [] });
export const ofAudit = (audit: Audit): FollowedRecord => ({ ...ofInspection(audit), on: "audit", notResponsible: audit.notResponsible });

/** The number of the kind is the server's. */
const audit = 1;
/** The record behind an action, as far as this person may know it. */
export function behind(action: ActionLine) {
  if (action.inspectionId) {
    const shared = { id: action.inspectionId, number: action.inspectionNumber, title: action.inspectionTitle, open: action.inspectionStatus === submitted };
    return action.inspectionKind === audit ? { ...shared, on: "audit" as const, label: "Audit", path: auditPath(action.inspectionId) } : { ...shared, on: "inspection" as const, label: "Inspection", path: inspectionPath(action.inspectionId) };
  }
  if (action.reportId && action.reportKind !== null) return { on: "report" as const, id: action.reportId, label: reportKinds[action.reportKind].title.slice(0, -1), number: action.reportNumber, title: action.reportTitle, path: recordPath(action.reportKind, action.reportId), open: action.reportStatus === inProgress };
  return null;
}
