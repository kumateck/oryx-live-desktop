import { incident, workRelatedLabels, type ReportKind } from "./reports";
import type { RecordingValues } from "../schemas/recording-schema";
import type { Report } from "../schemas/report-schema";

export type StepId = "what" | "when" | "where" | "who" | "why" | "findings" | "costs";
export interface Step { id: StepId; label: string; title: string; description: string }
/** The order in which an incident is recorded. */
const incidentSteps: readonly Step[] = [
  { id: "what", label: "What", title: "The event", description: "What it was and how serious it is." },
  { id: "when", label: "When", title: "When it happened", description: "The day and the time, in the time zone of this computer." },
  { id: "where", label: "Where", title: "Where it happened", description: "The figures for each site count it at the main site only." },
  { id: "who", label: "Who", title: "Who was involved", description: "Each person is saved when you add them." },
  { id: "why", label: "Why", title: "Why it happened", description: "This can wait until the investigation is finished." },
  { id: "findings", label: "Findings", title: "What was found", description: "Each finding is saved when you add it." },
  { id: "costs", label: "Costs", title: "What it cost", description: "Each cost is saved when you add it." },
];
/** Costs and severity belong to incidents only. */
const observationSteps = incidentSteps.filter((step) => step.id !== "costs").map((step) => step.id === "what" ? { ...step, description: "What was noticed, before anybody was hurt." } : step);
export const stepsOf = (kind: ReportKind) => kind === incident ? incidentSteps : observationSteps;
export const stepOf = (kind: ReportKind, id: string | null): Step => stepsOf(kind).find((step) => step.id === id) ?? stepsOf(kind)[0] as Step;
export const stepAfter = (kind: ReportKind, id: StepId) => stepsOf(kind)[stepsOf(kind).findIndex((step) => step.id === id) + 1] ?? null;
export const stepBefore = (kind: ReportKind, id: StepId) => stepsOf(kind)[stepsOf(kind).findIndex((step) => step.id === id) - 1] ?? null;

/** The steps that are one form. The others save each entry on its own. */
export const formSteps = ["what", "when", "where", "why"] as const;
export type FormStep = (typeof formSteps)[number];
export const isFormStep = (id: StepId): id is FormStep => formSteps.some((step) => step === id);
/** The first three hold everything a new record needs. */
export const firstSteps = ["what", "when", "where"] as const;

export const fieldsOfStep = {
  what: ["title", "details", "types", "severity", "workRelated", "somebodyHurt", "stillDangerous", "forSomebodyElse", "reportedFor", "reportedForName", "files", "filesShowInjury"],
  when: ["day", "time"], where: ["site", "otherSites", "exactPlace", "department"], why: ["rootCause", "notes"],
} as const satisfies Record<FormStep, readonly (keyof RecordingValues)[]>;
/** Where the first thing that is wrong can be put right. */
export const stepWithError = (errors: Partial<Record<keyof RecordingValues, unknown>>): FormStep | null => formSteps.find((step) => fieldsOfStep[step].some((field) => errors[field] !== undefined)) ?? null;

export type StepState = "done" | "needed" | "empty" | "hidden" | "later";
export const stateWords: Record<StepState, string> = { done: "Complete", needed: "Needed to close", empty: "Empty", hidden: "Not shown to you", later: "After saving" };

const stillUnknown = workRelatedLabels[0];
/** How far each step is. `findings` and `costs` are how many there are, or null when that is not known yet; costs are undefined for people who may not see them. */
export function stepStates(report: Report, findings: number | null, costs: number | null | undefined): Record<StepId, StepState> {
  const some = (count: number | null) => count ? "done" : "empty";
  return {
    what: report.types.length && (report.kind !== incident || report.severity && workRelatedLabels[report.workRelated] !== stillUnknown) ? "done" : "needed", when: "done", where: report.site ? "done" : "needed",
    who: some(report.involvedCount + report.people.length),
    // Whether closing needs a root cause is a rule of the company, so the server says it.
    why: report.rootCause ? "done" : report.missingToClose.some((item) => item.toLowerCase().includes("root cause")) ? "needed" : "empty",
    findings: some(findings), costs: costs === undefined ? "hidden" : some(costs),
  };
}
