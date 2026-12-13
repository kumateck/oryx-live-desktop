// The server sends these choices as numbers; each list is in the server's order.
export const projectStatuses = ["Intake", "Feasibility review", "In development", "Technology transfer", "Completed", "On hold", "Cancelled"] as const;
export const ProjectStatus = { intake: 0, feasibility: 1, development: 2, transfer: 3, completed: 4, hold: 5, cancelled: 6 } as const;
export const projectPurposes = ["New product", "Redevelopment of an existing product"] as const;
export const formulaStatuses = ["Draft", "In review", "Approved", "Replaced"] as const;
export const FormulaStatus = { draft: 0, review: 1, approved: 2, superseded: 3 } as const;
export const documentStatuses = ["Draft", "In review", "Reviewed", "Approved", "Replaced", "Withdrawn"] as const;
export const DocumentStatus = { draft: 0, review: 1, reviewed: 2, approved: 3, superseded: 4, withdrawn: 5 } as const;

export const trialStatuses = ["Planned", "In progress", "Ended", "Aborted", "Waiting for QC", "On hold"] as const;
export const TrialStatus = { planned: 0, running: 1, ended: 2, aborted: 3, waiting: 4, hold: 5 } as const;
export const scales = ["Lab", "Pilot", "Exhibit"] as const;
export const trialPurposes = ["Trial", "Scale-up", "Validation"] as const;
export const outcomes = ["Met its objective", "Partly met its objective", "Did not meet its objective", "Inconclusive"] as const;
export const dispositions = ["Retained", "Sent to a stability study", "Used in testing", "Destroyed", "Nothing was made", "Other"] as const;
export const NothingMade = 4;
export const OtherDisposition = 5;
export const stageStatuses = ["Planned", "Running", "Completed", "Skipped", "Rejected by QC", "Stopped"] as const;
export const StageStatus = { planned: 0, running: 1, completed: 2, skipped: 3, rejected: 4, stopped: 5 } as const;
export const EntryKind = { clearance: 0, equipment: 1, parameter: 2, yield: 3, calculation: 4, check: 5, note: 6 } as const;

export const sampleTypes = ["Intermediate", "Bulk", "Finished product", "Other", "Stability"] as const;
export const testStatuses = ["Waiting for sampling", "Sampled", "Received by QC", "Testing", "Waiting for decision", "Released", "Released for development only", "Rejected", "Cancelled"] as const;
export const TestStatus = { requested: 0, sampled: 1, received: 2, testing: 3, submitted: 4, released: 5, development: 6, rejected: 7, cancelled: 8 } as const;
export const limitTypes = ["Report only", "At least", "At most", "Between two limits", "Description"] as const;
export const LimitType = { report: 0, minimum: 1, maximum: 2, range: 3, description: 4 } as const;
export const testDecisions = ["Release", "Release for development only", "Reject"] as const;

export const lotStatuses = ["Waiting for the store", "Issued", "Refused", "Cancelled", "Accounted for"] as const;
export const LotStatus = { requested: 0, issued: 1, refused: 2, cancelled: 3, reconciled: 4 } as const;

/** Where a requisition is, from the lots set aside for it. They move together until they are issued. */
export function requisitionState(lots: readonly { status?: number; requisitionApproved?: boolean }[]): string {
  const [first] = lots;
  if (!first) return "Unknown";
  return first.status === LotStatus.requested ? first.requisitionApproved ? "With the store to issue" : "Waiting for approval" : first.status === LotStatus.reconciled ? "Issued" : word(lotStatuses, first.status);
}

export const deviationSources = ["Raised by a person", "Limit missed", "Waited too long", "Stability pull missed", "Stability limit missed", "Material not accounted for"] as const;
export const deviationStatuses = ["Open", "Assessed", "Closed"] as const;
export const DeviationStatus = { open: 0, assessed: 1, closed: 2 } as const;
export const severities = ["Minor", "Major", "Critical"] as const;

export const methodStatuses = ["Draft", "Being validated", "Validated", "Transferred to QC"] as const;
export const MethodStatus = { draft: 0, validating: 1, validated: 2, transferred: 3 } as const;

export const studyStatuses = ["Running", "Completed", "Stopped early"] as const;
export const StudyStatus = { active: 0, completed: 1, terminated: 2 } as const;
export const stabilityPurposes = ["Development", "Registration", "Commitment"] as const;
export const conditionTypes = ["Long-term", "Intermediate", "Accelerated", "Stress", "In use", "Photostability"] as const;

export const transferStatuses = ["Preparing", "In progress", "Completed", "Cancelled"] as const;
export const TransferStatus = { preparing: 0, running: 1, completed: 2, cancelled: 3 } as const;
export const draftKinds = ["Bill of materials", "Procedure"] as const;
export const draftStatuses = ["Waiting for Production", "Waiting for QA", "Released", "Rejected", "Replaced"] as const;
export const DraftStatus = { production: 0, quality: 1, released: 2, rejected: 3, superseded: 4 } as const;

export const profileElements = ["Intended use", "Route of administration", "Dosage form", "Strength", "Container closure", "Drug release", "Quality criteria", "Shelf life and storage", "Other"] as const;
export const riskSources = ["Material", "Process parameter", "Equipment", "Environment", "Packaging", "Method"] as const;
export const controlTypes = ["Material attribute", "In-process control", "Critical process parameter", "Finished product test", "Packaging", "Stability", "Other"] as const;
export const stageScopes = ["Manufacturing", "Packaging", "Development only"] as const;
export const transferAreas = ["Organisation", "Premises", "Equipment", "Process", "Analytical", "Materials", "Cleaning", "Documentation", "Training", "Safety"] as const;
export const riskLevels = ["Low", "Medium", "High"] as const;
export const unitRoles = ["Research and development", "Production", "Quality assurance", "Quality control", "Engineering", "Stores"] as const;

export const signatureMeanings = ["Trial ended", "Trial aborted", "Trial record reviewed", "Sample released", "Sample released for development only", "Sample rejected", "Stage checked", "Weighing checked",
  "Document reviewed", "Document approved", "Deviation closed", "Study closed", "Transfer completed", "Approved for Production", "Released by QA", "Production draft rejected", "Method validated"] as const;

/** The words for a numbered choice, or "Unknown" for one this version of the app does not know. */
export const word = (words: readonly string[], value: number | null | undefined): string => value === null || value === undefined ? "Not recorded" : words[value] ?? "Unknown";
export const choices = (words: readonly string[]) => words.map((label, value) => ({ value: String(value), label }));
/** The choice for a stored number, as a select holds it. */
export const choiceOf = (words: readonly string[], value: number | null | undefined) => value === null || value === undefined || words[value] === undefined ? null : { value: String(value), label: words[value] };

type ToNumber<S> = S extends `${infer N extends number}` ? N : never;
/** The numbers a list of words stands for: a list of three gives 0 | 1 | 2. */
export type ChoiceNumber<W extends readonly string[]> = ToNumber<Extract<keyof W, `${number}`>>;
/** The number to send for a chosen option. The form has already refused an empty choice, so a missing one is a mistake in the form. */
export function chosenNumber<W extends readonly string[]>(words: W, option: { value: string } | null | undefined): ChoiceNumber<W> {
  const index = words.findIndex((_, value) => String(value) === option?.value);
  if (index < 0) throw new Error("No choice was made.");
  return index as ChoiceNumber<W>;
}
