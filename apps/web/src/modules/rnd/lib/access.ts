import type { AccessRule } from "@/shared/auth/access";

/** One key per task, as `PermissionKeys` in the backend names them. */
export const keys = {
  viewProjects: "CanViewRndProjects", createProject: "CanCreateRndProject", editProject: "CanEditRndProject", moveProject: "CanUpdateRndProjectStatus", deleteProject: "CanDeleteRndProject",
  linkProduct: "CanLinkRndProjectProduct", viewDossier: "CanViewRndDossier",
  viewFormulas: "CanViewRndFormulations", createFormula: "CanCreateRndFormulation", editFormula: "CanEditRndFormulation",
  viewTrials: "CanViewRndTrialBatches", createTrial: "CanCreateRndTrialBatch", editTrial: "CanEditRndTrialBatch", startTrial: "CanStartRndTrial", recordStage: "CanRecordRndTrialStage",
  checkStage: "CanCheckRndTrialStage", holdTrial: "CanHoldRndTrial", endTrial: "CanEndRndTrial", abortTrial: "CanAbortRndTrial", reviewTrial: "CanReviewRndTrialRecord",
  viewTests: "CanViewRndTestRequests", requestTest: "CanRequestRndTest", cancelTest: "CanCancelRndTest", collectSample: "CanCollectRndTestSample", receiveSample: "CanReceiveRndTestSample",
  recordResult: "CanRecordRndTestResult", decideTest: "CanDecideRndTestRequest",
  requestMaterial: "CanRequestRndMaterial", weigh: "CanWeighRndMaterial", checkWeighing: "CanCheckRndWeighing", reconcile: "CanReconcileRndMaterial",
  viewDeviations: "CanViewRndDeviations", raiseDeviation: "CanRaiseRndDeviation", assessDeviation: "CanAssessRndDeviation", closeDeviation: "CanCloseRndDeviation",
  viewMethods: "CanViewRndAnalyticalMethods", createMethod: "CanCreateRndAnalyticalMethod", editMethod: "CanEditRndAnalyticalMethod", recordMethodResult: "CanRecordRndMethodResult",
  validateMethod: "CanValidateRndAnalyticalMethod", transferMethod: "CanTransferRndAnalyticalMethod",
  viewStability: "CanViewRndStabilityStudies", createStudy: "CanCreateRndStabilityStudy", manageChambers: "CanManageRndStabilityChambers", pullSample: "CanPullRndStabilitySample", closeStudy: "CanCloseRndStabilityStudy",
  viewTransfers: "CanViewRndTechnologyTransfers", createTransfer: "CanCreateRndTechnologyTransfer", startTransfer: "CanStartRndTechnologyTransfer", completeTransfer: "CanCompleteRndTechnologyTransfer", cancelTransfer: "CanCancelRndTechnologyTransfer",
  viewDrafts: "CanViewRndProductionDrafts", approveDraft: "CanApproveRndProductionDraft", releaseDraft: "CanReleaseRndProductionDraft",
} as const;

export const DocumentKind = { design: 0, procedure: 1, stabilityProtocol: 2, transferProtocol: 3, transferReport: 4, developmentReport: 5 } as const;
export type DocumentKind = (typeof DocumentKind)[keyof typeof DocumentKind];

interface KindInfo { readonly label: string; readonly plural: string; readonly one: string; readonly many: string }
const kinds: Record<DocumentKind, KindInfo> = {
  0: { label: "Product design", plural: "Product designs", one: "RndProductDesign", many: "RndProductDesigns" },
  1: { label: "Procedure", plural: "Procedures", one: "RndProcedure", many: "RndProcedures" },
  2: { label: "Stability protocol", plural: "Stability protocols", one: "RndStabilityProtocol", many: "RndStabilityProtocols" },
  3: { label: "Transfer protocol", plural: "Transfer protocols", one: "RndTransferProtocol", many: "RndTransferProtocols" },
  4: { label: "Transfer report", plural: "Transfer reports", one: "RndTransferReport", many: "RndTransferReports" },
  5: { label: "Development report", plural: "Development reports", one: "RndDevelopmentReport", many: "RndDevelopmentReports" },
};
export const documentLabel = (kind: DocumentKind): string => kinds[kind].label;
export const documentPlural = (kind: DocumentKind): string => kinds[kind].plural;

/** Each kind of document has its own five keys. */
export const documentKeys = (kind: DocumentKind) => ({
  view: `CanView${kinds[kind].many}`, create: `CanCreate${kinds[kind].one}`, edit: `CanEdit${kinds[kind].one}`, review: `CanReview${kinds[kind].one}`, approve: `CanApprove${kinds[kind].one}`,
});

/**
 * Any one kind opens the document page: one page serves all six, and an address does not say which kind it is.
 * The server checks the key of the document that is opened, and the page checks it again before showing it.
 */
export const anyDocument: AccessRule = { kind: "some", permissions: ([0, 1, 2, 3, 4, 5] as const).map((kind) => documentKeys(kind).view) };
