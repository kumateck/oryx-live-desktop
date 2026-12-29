import type { Choice, Report } from "../schemas/report-schema";
import type { Licence, Regulation } from "../schemas/compliance-schema";
import type { Audit } from "../schemas/audit-schema";
import type { ActionLine } from "../schemas/action-schema";
import type { Inspection } from "../schemas/inspection-schema";
import { recordPath } from "./actions";
import { auditPath } from "./audits";
import { licencePath, regulationPath } from "./compliance";
import { inspectionPath, submitted } from "./inspections";
import { incident, inProgress, reportKinds } from "./reports";

/** What actions belong to. Findings belong to the first three only. */
export interface FollowedRecord {
  on: "report" | "inspection" | "audit" | "regulation" | "licence"; id: string; number: string; version: number;
  /** Findings and actions can change now. */
  open: boolean;
  sites: readonly Choice[]; askInjury: boolean;
  /** An incident or observation asks for everything but the recommendation. The other records may have short findings. */
  fullFindings: boolean; questions: readonly { id: string; text: string }[];
  /** People who cannot be given an action of this record. */
  notResponsible: readonly string[];
}
export const ofReport = (report: Report): FollowedRecord => ({ on: "report", id: report.id, number: report.number, version: report.version, open: report.status === inProgress, sites: [...(report.site ? [report.site] : []), ...report.otherSites], askInjury: report.kind === incident, fullFindings: true, questions: [], notResponsible: [] });
export const ofInspection = (inspection: Inspection): FollowedRecord => ({ on: "inspection", id: inspection.id, number: inspection.number, version: inspection.version, open: inspection.status === submitted, sites: inspection.sites, askInjury: false, fullFindings: false, questions: inspection.questions, notResponsible: [] });
export const ofAudit = (audit: Audit): FollowedRecord => ({ ...ofInspection(audit), on: "audit", notResponsible: audit.notResponsible });
const plain = { askInjury: false, fullFindings: false, questions: [], notResponsible: [] };
export const ofRegulation = (regulation: Regulation): FollowedRecord => ({ ...plain, on: "regulation", id: regulation.id, number: regulation.reference, version: regulation.version, open: !regulation.ended, sites: regulation.sites });
export const ofLicence = (licence: Licence): FollowedRecord => ({ ...plain, on: "licence", id: licence.id, number: licence.name, version: licence.version, open: !licence.ended, sites: licence.sites });

/** The number of the kind is the server's. */
const audit = 1;
/** The record behind an action, as far as this person may know it. */
export function behind(action: ActionLine) {
  if (action.inspectionId) {
    const shared = { id: action.inspectionId, number: action.inspectionNumber, title: action.inspectionTitle, open: action.inspectionStatus === submitted };
    return action.inspectionKind === audit ? { ...shared, on: "audit" as const, label: "Audit", path: auditPath(action.inspectionId) } : { ...shared, on: "inspection" as const, label: "Inspection", path: inspectionPath(action.inspectionId) };
  }
  if (action.regulationId) return { on: "regulation" as const, id: action.regulationId, label: "Regulation", number: action.regulationReference, title: action.regulationTitle, path: regulationPath(action.regulationId), open: !action.recordEnded };
  // A licence has a name and no number of its own.
  if (action.licenceId) return { on: "licence" as const, id: action.licenceId, label: "Licence", number: action.licenceName, title: null, path: licencePath(action.licenceId), open: !action.recordEnded };
  if (action.reportId && action.reportKind !== null) return { on: "report" as const, id: action.reportId, label: reportKinds[action.reportKind].title.slice(0, -1), number: action.reportNumber, title: action.reportTitle, path: recordPath(action.reportKind, action.reportId), open: action.reportStatus === inProgress };
  return null;
}
