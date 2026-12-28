import { ehsPermissions } from "./ehs";

/** The numbers are the server's. */
export const assigned = 0, answering = 1, submitted = 2, inspectionAwaitingClosure = 3, inspectionClosed = 4, inspectionCancelled = 5;
export type InspectionStatus = typeof assigned | typeof answering | typeof submitted | typeof inspectionAwaitingClosure | typeof inspectionClosed | typeof inspectionCancelled;
export const inspectionStatusLabels: Record<InspectionStatus, string> = { 0: "Not started", 1: "In progress", 2: "Submitted", 3: "Waiting to be closed", 4: "Closed", 5: "Cancelled" };
/** The inspector still answers. */
export const isAnswering = (status: InspectionStatus) => status === assigned || status === answering;
export const isEnded = (status: InspectionStatus) => status === inspectionClosed || status === inspectionCancelled;

export const shortAnswer = 0, longAnswer = 1, paragraph = 2, dateAnswer = 3, singleChoice = 4, dropdown = 5, checkbox = 6, fileAnswer = 7, signature = 8, compliance = 100;
export type QuestionType = typeof shortAnswer | typeof longAnswer | typeof paragraph | typeof dateAnswer | typeof singleChoice | typeof dropdown | typeof checkbox | typeof fileAnswer | typeof signature | typeof compliance;
/** In the order in which they are offered. A paragraph is the same as a long answer here, so it is not offered. */
export const questionTypes: readonly { value: QuestionType; label: string }[] = [
  { value: compliance, label: "Compliant or not" }, { value: shortAnswer, label: "Short answer" }, { value: longAnswer, label: "Long answer" }, { value: dateAnswer, label: "Date" },
  { value: singleChoice, label: "One of several" }, { value: dropdown, label: "One from a list" }, { value: checkbox, label: "Several of several" }, { value: fileAnswer, label: "Photos or files" }, { value: signature, label: "Signature" },
];
export const questionTypeOption = (type: QuestionType) => { const known = questionTypes.find((item) => item.value === (type === paragraph ? longAnswer : type)); return { value: String(type), label: known?.label ?? "Unknown" }; };
export const hasOptions = (type: number) => type === singleChoice || type === dropdown || type === checkbox;
export const isFiled = (type: number) => type === fileAnswer || type === signature;
export const complianceLabels = { Compliant: "Compliant", NotCompliant: "Not compliant", NotApplicable: "Not applicable" } as const;
export const notCompliant = "NotCompliant";

/** One key for each task, as the server checks them. */
export const inspectionKeys = { viewAll: "CanViewAllEhsInspections", viewTeam: "CanViewTeamEhsInspections", create: "CanCreateEhsInspection", edit: "CanEditEhsInspection", giveBack: "CanReturnEhsInspection", cancel: "CanCancelEhsInspection",
  askToClose: "CanRequestEhsInspectionClosure", close: "CanCloseEhsInspection", reopen: "CanReopenEhsInspection", print: "CanPrintEhsInspection" } as const;
/** What a checklist is offered for. */
export const checklistUses = { 0: "Inspections", 1: "Audits", 2: "Inspections and audits" } as const;
export type ChecklistUse = keyof typeof checklistUses;
export const checklistKeys = { view: "CanViewEhsChecklists", create: "CanCreateEhsChecklist", edit: "CanEditEhsChecklist", remove: "CanDeleteEhsChecklist" } as const;
export const canViewInspections = { kind: "some", permissions: [inspectionKeys.viewAll, inspectionKeys.viewTeam] } as const;
export const canAnswer = { kind: "all", permissions: [ehsPermissions.ownWork] } as const;

export const inspectionsPath = "/ehs/inspections", inspectionPath = (id: string) => `${inspectionsPath}/${id}` as const;
/** Where the inspector answers. */
export const answerPath = (id: string) => `${inspectionsPath}/${id}/answer` as const;
export const checklistsPath = "/ehs/settings/checklists", newChecklistPath = "/ehs/settings/checklists/new", checklistPath = (id: string) => `${checklistsPath}/${id}` as const;
