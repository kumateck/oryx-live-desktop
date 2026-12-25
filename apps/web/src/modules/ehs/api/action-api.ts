import { ehsApi } from "@/shared/api/generated/ehs";
import type { FollowedRecord } from "../lib/records";
import { change, read, reportAudit } from "./report-api";

// Findings and actions show on the record, in the lists and in the history, so they refresh together with the reports.
const actions = ehsApi.enhanceEndpoints({ endpoints: {
  getApiV1EhsFindingsOfReportByReportId: read, postApiV1EhsFindings: change, putApiV1EhsFindingsById: change, deleteApiV1EhsFindingsById: change,
  getApiV1EhsFindingsOfInspectionByInspectionId: read, getApiV1EhsActionsOfInspectionByInspectionId: read, getApiV1EhsFindingsOfAuditByAuditId: read, getApiV1EhsActionsOfAuditByAuditId: read, getApiV1EhsActionsOfRegulationByRegulationId: read, getApiV1EhsActionsOfLicenceByLicenceId: read,
  getApiV1EhsActions: read, getApiV1EhsActionsOfReportByReportId: read, getApiV1EhsActionsById: read, getApiV1EhsMyWorkActions: read,
  postApiV1EhsActions: change, putApiV1EhsActionsById: change, putApiV1EhsActionsByIdClose: change, putApiV1EhsActionsByIdReturn: change, putApiV1EhsActionsByIdCancel: change, postApiV1EhsActionsByIdComments: change,
  putApiV1EhsMyWorkActionsByIdStart: change, putApiV1EhsMyWorkActionsByIdDone: change, postApiV1EhsMyWorkActionsByIdComments: change,
} });

export const {
  usePostApiV1EhsFindingsMutation: useAddFindingMutation, usePutApiV1EhsFindingsByIdMutation: useEditFindingMutation, useDeleteApiV1EhsFindingsByIdMutation: useRemoveFindingMutation,
  useGetApiV1EhsActionsQuery: useActionsQuery, useGetApiV1EhsActionsByIdQuery: useActionQuery, useGetApiV1EhsActionsPeopleQuery: useActionPeopleQuery, useGetApiV1EhsMyWorkActionsQuery: useOwnActionsQuery,
  usePostApiV1EhsActionsMutation: useGiveActionMutation, usePutApiV1EhsActionsByIdMutation: useEditActionMutation, usePutApiV1EhsActionsByIdCloseMutation: useCloseActionMutation, usePutApiV1EhsActionsByIdReturnMutation: useReturnActionMutation,
  usePutApiV1EhsActionsByIdCancelMutation: useCancelActionMutation, usePostApiV1EhsActionsByIdCommentsMutation: useCommentAsTeamMutation, usePutApiV1EhsMyWorkActionsByIdStartMutation: useStartActionMutation,
  usePutApiV1EhsMyWorkActionsByIdDoneMutation: useFinishActionMutation, usePostApiV1EhsMyWorkActionsByIdCommentsMutation: useCommentOnOwnMutation,
} = actions;

/** Findings and actions are read by what they belong to; these hooks pick the address. A regulation or licence has no findings. */
export function useFindingsQuery({ on, id }: Pick<FollowedRecord, "on" | "id">) {
  const report = actions.useGetApiV1EhsFindingsOfReportByReportIdQuery({ ...reportAudit, reportId: id }, { skip: on !== "report" });
  const inspection = actions.useGetApiV1EhsFindingsOfInspectionByInspectionIdQuery({ ...reportAudit, inspectionId: id }, { skip: on !== "inspection" });
  const audit = actions.useGetApiV1EhsFindingsOfAuditByAuditIdQuery({ ...reportAudit, auditId: id }, { skip: on !== "audit" });
  return on === "report" ? report : on === "audit" ? audit : inspection;
}
export function useRecordActionsQuery({ on, id }: Pick<FollowedRecord, "on" | "id">) {
  const report = actions.useGetApiV1EhsActionsOfReportByReportIdQuery({ ...reportAudit, reportId: id }, { skip: on !== "report" });
  const inspection = actions.useGetApiV1EhsActionsOfInspectionByInspectionIdQuery({ ...reportAudit, inspectionId: id }, { skip: on !== "inspection" });
  const audit = actions.useGetApiV1EhsActionsOfAuditByAuditIdQuery({ ...reportAudit, auditId: id }, { skip: on !== "audit" });
  const regulation = actions.useGetApiV1EhsActionsOfRegulationByRegulationIdQuery({ ...reportAudit, regulationId: id }, { skip: on !== "regulation" });
  const licence = actions.useGetApiV1EhsActionsOfLicenceByLicenceIdQuery({ ...reportAudit, licenceId: id }, { skip: on !== "licence" });
  return { report, inspection, audit, regulation, licence }[on];
}
