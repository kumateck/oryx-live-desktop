import type { Choice, Report } from "../schemas/report-schema";
import type { ActionLine } from "../schemas/action-schema";
import type { Inspection } from "../schemas/inspection-schema";
import { recordPath } from "./actions";
import { inspectionPath, submitted } from "./inspections";
import { incident, inProgress, reportKinds } from "./reports";

/** What findings and actions belong to: a report or an inspection. */
export interface FollowedRecord {
  on: "report" | "inspection"; id: string; number: string; version: number;
  /** Findings and actions can change now. */
  open: boolean;
  sites: readonly Choice[]; askInjury: boolean; questions: readonly { id: string; text: string }[];
}
export const ofReport = (report: Report): FollowedRecord => ({ on: "report", id: report.id, number: report.number, version: report.version, open: report.status === inProgress, sites: report.site ? [report.site] : [], askInjury: report.kind === incident, questions: [] });
export const ofInspection = (inspection: Inspection): FollowedRecord => ({ on: "inspection", id: inspection.id, number: inspection.number, version: inspection.version, open: inspection.status === submitted, sites: inspection.sites, askInjury: false, questions: inspection.questions });

/** The record behind an action, as far as this person may know it. */
export function behind(action: ActionLine) {
  if (action.inspectionId) return { on: "inspection" as const, id: action.inspectionId, label: "Inspection", number: action.inspectionNumber, title: action.inspectionTitle, path: inspectionPath(action.inspectionId), open: action.inspectionStatus === submitted };
  if (action.reportId && action.reportKind !== null) return { on: "report" as const, id: action.reportId, label: reportKinds[action.reportKind].title.slice(0, -1), number: action.reportNumber, title: action.reportTitle, path: recordPath(action.reportKind, action.reportId), open: action.reportStatus === inProgress };
  return null;
}
