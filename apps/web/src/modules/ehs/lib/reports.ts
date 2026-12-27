import { formatClockValue, parseClockValue } from "@/shared/forms/time-value";
import type { SelectOption } from "@/shared/forms/form-wizard-types";

/** The numbers are the server's. */
export const incident = 0, observation = 1;
export type ReportKind = typeof incident | typeof observation;
export const reported = 0, inProgress = 1, awaitingClosure = 2, closed = 3, cancelled = 4;
export type ReportStatus = typeof reported | typeof inProgress | typeof awaitingClosure | typeof closed | typeof cancelled;
export const involved = 0, witness = 1;

export const statusLabels: Record<ReportStatus, string> = { 0: "Reported", 1: "In progress", 2: "Waiting to be closed", 3: "Closed", 4: "Cancelled" };
export const workRelatedLabels: Record<0 | 1 | 2, string> = { 0: "Not yet known", 1: "Yes", 2: "No" };
export const optionsOf = (labels: Record<number, string>): SelectOption[] => Object.entries(labels).map(([value, label]) => ({ value, label }));

/** Incidents and observations share their pages, but each has its own address, list and keys. */
export const reportKinds = {
  [incident]: {
    kind: incident, one: "incident", many: "incidents", an: "an incident", title: "Incidents", root: "/ehs/incidents", description: "Everything that went wrong, from the first report to the root cause.",
    keys: { report: "CanReportIncident", record: "CanRecordIncident", viewAll: "CanViewAllIncidents", viewTeam: "CanViewTeamIncidents", edit: "CanEditIncident",
      askToClose: "CanRequestIncidentClosure", close: "CanCloseIncident", reopen: "CanReopenIncident", cancel: "CanCancelIncident", print: "CanPrintIncident" },
  },
  [observation]: {
    kind: observation, one: "observation", many: "observations", an: "an observation", title: "Observations", root: "/ehs/observations", description: "What people noticed before anybody was hurt.",
    keys: { report: "CanReportObservation", record: "CanRecordObservation", viewAll: "CanViewAllObservations", viewTeam: "CanViewTeamObservations", edit: "CanEditObservation",
      askToClose: "CanRequestObservationClosure", close: "CanCloseObservation", reopen: "CanReopenObservation", cancel: "CanCancelObservation", print: "CanPrintObservation" },
  },
} as const;
export type ReportKindInfo = (typeof reportKinds)[ReportKind];
export const canView = (info: ReportKindInfo) => ({ kind: "some", permissions: [info.keys.viewAll, info.keys.viewTeam] }) as const;
/** The table of the overview has incidents and observations only. */
export const reportViewKeys: readonly string[] = Object.values(reportKinds).flatMap((info) => [info.keys.viewAll, info.keys.viewTeam]);
/** The overview counts every kind of record, so any of their view keys opens it. The server counts only what this person may see. */
export const canSeeOverview = { kind: "some", permissions: [...reportViewKeys, "CanViewAllEhsInspections", "CanViewTeamEhsInspections"] } as const;
export const overviewPath = "/ehs/overview";
export const injuryKeys = { view: "CanViewInjuryDetails", edit: "CanEditInjuryDetails" } as const;
export const costKeys = { view: "CanViewIncidentCosts", add: "CanCreateIncidentCost", edit: "CanEditIncidentCost", remove: "CanDeleteIncidentCost" } as const;
/** The EHS team records one itself, in steps. Without sight of every record of the kind a person could not open what they had just recorded, and the server refuses it. */
export const canRecord = (info: ReportKindInfo) => ({ kind: "all", permissions: [info.keys.record, info.keys.viewAll] }) as const;
export const newRecordPath = (info: ReportKindInfo) => `${info.root}/record` as const, stepsPath = (info: ReportKindInfo, id: string) => `${info.root}/${id}/steps` as const;
export const fileKeys = { view: "CanViewEhsFile", add: "CanAddEhsFile", remove: "CanRemoveEhsFile" } as const;

export const myWorkPath = "/ehs", myReportPath = (id: string) => `/ehs/my-reports/${id}`;

/** The server decides by the content; this only keeps wrong choices out of the picker. */
export const fileAccept = ".png,.jpg,.jpeg,.webp,.pdf,.docx,.xlsx", largestFile = 10 * 1024 * 1024;

/** The day and the time as one moment, in the time zone of this computer. */
export function momentOf(day: Date, time: string): Date {
  const clock = parseClockValue(time);
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), clock?.hour ?? 0, clock?.minute ?? 0);
}
export const clockOf = (moment: Date) => formatClockValue({ days: 0, hour: moment.getHours(), minute: moment.getMinutes() });
