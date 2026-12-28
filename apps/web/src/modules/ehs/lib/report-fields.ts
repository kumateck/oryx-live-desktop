import type { SelectOption, WizardField } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { clockOf, fileAccept, largestFile, momentOf, observation, optionsOf, workRelatedLabels, type ReportKind } from "./reports";
import type { FullReportValues, OwnReport, Report, ShortReportValues } from "../schemas/report-schema";

const yesNo = [{ value: "yes", label: "Yes" }, { value: "no", label: "No" }];
const answer = (value: boolean) => value ? "yes" as const : "no" as const;
const wide = "md:col-span-2";

export const emptyReport: ShortReportValues = { title: "", details: "", day: null, time: null, site: null, exactPlace: "", somebodyHurt: "", stillDangerous: "", forSomebodyElse: false, reportedFor: null, reportedForName: "", files: [], filesShowInjury: false };

const basicsOf = (report: OwnReport | Report) => {
  const moment = new Date(report.happenedAt);
  return { title: report.title, details: report.details ?? "", day: moment, time: clockOf(moment), site: report.site ? { value: report.site.id, label: report.site.name } : null, exactPlace: report.exactPlace ?? "",
    somebodyHurt: answer(report.somebodyHurt), stillDangerous: answer(report.stillDangerous) };
};
export const ownValues = (report: OwnReport): ShortReportValues => ({ ...emptyReport, ...basicsOf(report), forSomebodyElse: report.reportedFor !== null,
  reportedFor: report.reportedForId ? { value: report.reportedForId, label: report.reportedFor ?? "Unnamed" } : null, reportedForName: report.reportedForId ? "" : report.reportedFor ?? "" });
export const fullValues = (report: Report): FullReportValues => ({ ...basicsOf(report), department: report.department ? { value: report.department.id, label: report.department.name } : null,
  types: report.types.map((type) => ({ value: type.id, label: type.name })), severity: report.severity ? { value: report.severity.id, label: report.severity.name } : null, workRelated: String(report.workRelated), rootCause: report.rootCause ?? "", notes: report.notes ?? "" });

/** The part of both forms that the server reads the same way. */
export const sentBasics = (values: ShortReportValues | FullReportValues) => ({
  title: values.title, details: values.details, happenedAt: values.day && values.time ? momentOf(values.day, values.time).toISOString() : "", siteId: values.site?.value ?? "", exactPlace: values.exactPlace || null,
  somebodyHurt: values.somebodyHurt === "yes", stillDangerous: values.stillDangerous === "yes",
});

export function shortFields({ kind, sites, colleagues, values, withFiles }: { kind: ReportKind; sites: readonly SelectOption[]; colleagues: readonly SelectOption[]; values: Pick<ShortReportValues, "somebodyHurt" | "forSomebodyElse">; withFiles: boolean }): WizardField<ShortReportValues>[] {
  return [
    { type: InputTypes.TEXT, name: "title", label: "What happened", required: true, className: wide, placeholder: kind === observation ? "For example: a loose cable across the corridor" : "For example: slipped on the wet stairs" },
    { type: InputTypes.TEXTAREA, name: "details", label: "Details", required: true, rows: 5, className: wide, description: "Do not write the names of people who were hurt. The EHS team records them where only a few people can see them." },
    { type: InputTypes.DATE, name: "day", label: "Day", required: true, maxDate: new Date() }, { type: InputTypes.TIME, name: "time", label: "Time", required: true },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "site", label: "Site", required: true, options: sites, placeholder: "Choose the site" }, { type: InputTypes.TEXT, name: "exactPlace", label: "Exact place", placeholder: "Building, floor or room" },
    { type: InputTypes.RADIO, name: "somebodyHurt", label: "Was anybody hurt?", required: true, options: yesNo }, { type: InputTypes.RADIO, name: "stillDangerous", label: "Is it still dangerous?", required: true, options: yesNo },
    { type: InputTypes.SWITCH, name: "forSomebodyElse", label: "I report this for a colleague", className: wide },
    ...(values.forSomebodyElse ? [
      { type: InputTypes.SELECT, mode: "single", source: "sync", name: "reportedFor", label: "Colleague", options: colleagues, searchable: true, placeholder: "Choose a colleague" },
      { type: InputTypes.TEXT, name: "reportedForName", label: "Or type the name", description: "For somebody who is not in the list." },
    ] satisfies WizardField<ShortReportValues>[] : []),
    ...(withFiles ? [{ type: InputTypes.UPLOAD, mode: "multiple", name: "files", label: "Photos and documents", accept: fileAccept, maxSizeBytes: largestFile, className: wide, description: "Photos, PDF, .docx or .xlsx, up to 10 MB each." }] satisfies WizardField<ShortReportValues>[] : []),
    ...(withFiles && values.somebodyHurt === "yes" ? [{ type: InputTypes.SWITCH, name: "filesShowInjury", label: "These files show an injury", className: wide, description: "Then only people who may see injury details can open them." }] satisfies WizardField<ShortReportValues>[] : []),
  ];
}

export function fullFields({ kind, sites, departments, types, severities }: { kind: ReportKind; sites: readonly SelectOption[]; departments: readonly SelectOption[]; types: readonly SelectOption[]; severities: readonly SelectOption[] }): WizardField<FullReportValues>[] {
  return [
    { type: InputTypes.TEXT, name: "title", label: "What happened", required: true, className: wide },
    { type: InputTypes.TEXTAREA, name: "details", label: "Details", required: true, rows: 4, className: wide, description: "Everybody who may see this record can read it. Do not write the names of people who were hurt." },
    { type: InputTypes.DATE, name: "day", label: "Day", required: true, maxDate: new Date() }, { type: InputTypes.TIME, name: "time", label: "Time", required: true },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "site", label: "Site", required: true, options: sites }, { type: InputTypes.TEXT, name: "exactPlace", label: "Exact place" },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "department", label: "Department", options: departments, searchable: true, placeholder: "Choose the department" },
    { type: InputTypes.SELECT, mode: "multiple", source: "sync", name: "types", label: "Types", options: types, placeholder: "Choose one or more" },
    { type: InputTypes.RADIO, name: "somebodyHurt", label: "Was anybody hurt?", required: true, options: yesNo }, { type: InputTypes.RADIO, name: "stillDangerous", label: "Is it still dangerous?", required: true, options: yesNo },
    ...(kind === observation ? [] : [
      { type: InputTypes.SELECT, mode: "single", source: "sync", name: "severity", label: "Severity", options: severities, placeholder: "Choose the severity" },
      { type: InputTypes.RADIO, name: "workRelated", label: "Work related", options: optionsOf(workRelatedLabels) },
    ] satisfies WizardField<FullReportValues>[]),
    { type: InputTypes.TEXTAREA, name: "rootCause", label: "Root cause", rows: 3, className: wide }, { type: InputTypes.TEXTAREA, name: "notes", label: "Notes", rows: 3, className: wide },
  ];
}
