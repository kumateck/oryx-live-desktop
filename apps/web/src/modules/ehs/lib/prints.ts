import type { Printed } from "../schemas/print-schema";
import type { ReportFile } from "../schemas/report-schema";
import { auditKeys } from "./audits";
import { inspectionKeys, signature } from "./inspections";
import { incident, observation, reportKinds } from "./reports";

export type PrintedKind = "incident" | "observation" | "inspection" | "audit";
export const printKeys: Record<PrintedKind, string> = { incident: reportKinds[incident].keys.print, observation: reportKinds[observation].keys.print, inspection: inspectionKeys.print, audit: auditKeys.print };
export const printTitles: Record<PrintedKind, string> = { incident: "Incident report", observation: "Observation report", inspection: "Inspection report", audit: "EHS audit report" };

/** A file on the sheet, with the words that say where in the record it belongs. */
export interface PlacedFile { file: ReportFile; place: string }

/** Every file the server sent for the sheet, in the order of the sheet. */
export function placedFiles(printed: Printed): PlacedFile[] {
  const at = (place: string) => (file: ReportFile): PlacedFile => ({ file, place });
  const inspected = "audit" in printed ? printed.audit : "inspection" in printed ? printed.inspection : null;
  return [
    ...(inspected?.questions.flatMap((question, place) => question.files.map(at(`${question.type === signature ? "Signature for question" : "Question"} ${place + 1}`))) ?? []),
    ...printed.findings.flatMap((finding, place) => finding.files.map(at(`Finding ${place + 1}`))),
    ...printed.actions.flatMap((action) => action.files.map(at(`Action ${action.number}`))),
    ...("report" in printed ? printed.report.files : inspected?.files ?? []).map(at("Record")),
  ];
}
/** The server reads the type from the content of a file, so it is right even when the name is not. */
export const isPicture = (file: ReportFile) => file.contentType?.startsWith("image/") === true;
