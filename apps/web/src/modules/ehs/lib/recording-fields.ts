import type { SelectOption, WizardField } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { openChoices, optionOf, withKept } from "../hooks/use-choices";
import type { EhsOptions, Report } from "../schemas/report-schema";
import type { RecordingValues } from "../schemas/recording-schema";
import type { FormStep } from "./recording-steps";
import { basicsOf, emptyReport, sentBasics, yesNoOptions } from "./report-fields";
import { fileAccept, incident, largestFile, optionsOf, workRelatedLabels, type ReportKind } from "./reports";

const wide = "md:col-span-2";
type Field = WizardField<RecordingValues>;
export const emptyRecording: RecordingValues = { ...emptyReport, types: [], severity: null, workRelated: "", otherSites: [], department: null, rootCause: "", notes: "" };
export const recordingValues = (report: Report): RecordingValues => ({ ...emptyRecording, ...basicsOf(report), types: report.types.map(optionOf), severity: report.severity ? optionOf(report.severity) : null, workRelated: String(report.workRelated),
  otherSites: report.otherSites.map(optionOf), department: report.department ? optionOf(report.department) : null, rootCause: report.rootCause ?? "", notes: report.notes ?? "" });

/** What the server takes, for a new record and for one that is completed. An observation has no severity and is not marked as work related. */
export const sentRecording = (kind: ReportKind, values: RecordingValues) => ({
  ...sentBasics(values), typeIds: values.types.map((type) => type.value), severityId: kind === incident ? values.severity?.value ?? null : null, workRelated: kind === incident ? Number(values.workRelated) as 0 | 1 | 2 : 0 as const,
  otherSiteIds: values.otherSites.map((site) => site.value), departmentId: values.department?.value ?? null, rootCause: values.rootCause || null, notes: values.notes || null,
});

interface Given {
  kind: ReportKind;
  options: EhsOptions; colleagues: readonly SelectOption[]; values: Pick<RecordingValues, "somebodyHurt" | "forSomebodyElse" | "site">;
  /** The record that is completed, or null for a new one. */
  report: Report | null; withFiles: boolean;
}

const what = ({ kind, options, colleagues, values, report, withFiles }: Given): Field[] => [
  { type: InputTypes.TEXT, name: "title", label: "What happened", required: true, className: wide, placeholder: kind === incident ? "For example: slipped on the wet stairs" : "For example: a loose cable across the corridor" },
  { type: InputTypes.TEXTAREA, name: "details", label: "Details", required: true, rows: 4, className: wide, description: "Everybody who may see this record can read it. Do not write the names of people who were hurt." },
  { type: InputTypes.SELECT, mode: "multiple", source: "sync", name: "types", label: "Types", required: true, options: openChoices(kind === incident ? options.incidentTypes : options.observationTypes, report?.types), placeholder: "Choose one or more" },
  ...(kind === incident ? [
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "severity", label: "Severity", required: true, options: openChoices(options.severities, report?.severity ? [report.severity] : []), placeholder: "Choose the severity" },
    { type: InputTypes.RADIO, name: "workRelated", label: "Is it work related?", required: true, options: optionsOf(workRelatedLabels), className: wide },
  ] satisfies Field[] : []),
  { type: InputTypes.RADIO, name: "somebodyHurt", label: "Was anybody hurt?", required: true, options: yesNoOptions }, { type: InputTypes.RADIO, name: "stillDangerous", label: "Is it still dangerous?", required: true, options: yesNoOptions },
  // Who it was reported for belongs to the first report, so it is asked for only once.
  ...(report ? [] : [{ type: InputTypes.SWITCH, name: "forSomebodyElse", label: "I record this for a colleague", className: wide }] satisfies Field[]),
  ...(!report && values.forSomebodyElse ? [
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "reportedFor", label: "Colleague", options: colleagues, searchable: true, placeholder: "Choose a colleague" },
    { type: InputTypes.TEXT, name: "reportedForName", label: "Or type the name", description: "For somebody who is not in the list." }] satisfies Field[] : []),
  ...(!report && withFiles ? [filesField] : []),
  ...(!report && withFiles && values.somebodyHurt === "yes" ? [{ type: InputTypes.SWITCH, name: "filesShowInjury", label: "These files show an injury", className: wide, description: "Then only people who may see injury details can open them." }] satisfies Field[] : []),
];
export const filesField: Field = { type: InputTypes.UPLOAD, mode: "multiple", name: "files", label: "Photos and documents", accept: fileAccept, maxSizeBytes: largestFile, className: wide, description: "Photos, PDF, .docx or .xlsx, up to 10 MB each. They are sent when the record is saved." };

const when = (): Field[] => [{ type: InputTypes.DATE, name: "day", label: "Day", required: true, maxDate: new Date() }, { type: InputTypes.TIME, name: "time", label: "Time", required: true }];

const where = ({ options, values, report }: Given): Field[] => {
  const sites = withKept(options.sites.map(optionOf), [...(report?.site ? [report.site] : []), ...(report?.otherSites ?? [])].map(optionOf));
  return [
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "site", label: "Main site", required: true, options: sites, placeholder: "Choose the site" },
    { type: InputTypes.SELECT, mode: "multiple", source: "sync", name: "otherSites", label: "Other sites", options: sites.filter((site) => site.value !== values.site?.value), placeholder: "Only when it touched more than one" },
    { type: InputTypes.TEXT, name: "exactPlace", label: "Exact place", placeholder: "Building, floor or room" },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "department", label: "Department", options: withKept(options.departments.map(optionOf), report?.department ? [optionOf(report.department)] : []), searchable: true, placeholder: "Choose the department" },
  ];
};

const why = (): Field[] => [
  { type: InputTypes.TEXTAREA, name: "rootCause", label: "Root cause", rows: 5, className: wide, description: "The deepest reason, not only what went wrong last." }, { type: InputTypes.TEXTAREA, name: "notes", label: "Notes", rows: 4, className: wide },
];

export const recordingFields = (step: FormStep, given: Given): Field[] => ({ what, when, where, why })[step](given);
