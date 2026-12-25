import { ehsApi } from "@/shared/api/generated/ehs";
import { change, read } from "./report-api";

// Inspections share the tag of the other records: their findings, actions and files refresh them too.
const inspections = ehsApi.enhanceEndpoints({ endpoints: {
  getApiV1EhsInspections: read, getApiV1EhsInspectionsById: read, getApiV1EhsInspectionsByIdHistory: read, getApiV1EhsMyWorkInspections: read, getApiV1EhsMyWorkInspectionsById: read,
  postApiV1EhsInspections: change, putApiV1EhsInspectionsById: change, putApiV1EhsInspectionsByIdReturn: change, putApiV1EhsInspectionsByIdCancel: change, putApiV1EhsMyWorkInspectionsByIdAnswers: change, putApiV1EhsMyWorkInspectionsByIdSubmit: change,
  getApiV1EhsChecklists: read, getApiV1EhsChecklistsById: read, getApiV1EhsChecklistsByIdHistory: read, getApiV1EhsInspectionsChecklists: read, postApiV1EhsChecklists: change, putApiV1EhsChecklistsById: change, deleteApiV1EhsChecklistsById: change,
} });

export const {
  useGetApiV1EhsInspectionsQuery: useInspectionsQuery, useGetApiV1EhsInspectionsByIdQuery: useInspectionQuery, useGetApiV1EhsInspectionsByIdHistoryQuery: useInspectionHistoryQuery, useGetApiV1EhsInspectionsChecklistsQuery: useChecklistChoicesQuery,
  useGetApiV1EhsInspectionsPeopleQuery: useInspectorsQuery, usePostApiV1EhsInspectionsMutation: useGiveInspectionMutation, usePutApiV1EhsInspectionsByIdMutation: useEditInspectionMutation,
  usePutApiV1EhsInspectionsByIdReturnMutation: useReturnInspectionMutation, usePutApiV1EhsInspectionsByIdCancelMutation: useCancelInspectionMutation,
  useGetApiV1EhsMyWorkInspectionsQuery: useOwnInspectionsQuery, useGetApiV1EhsMyWorkInspectionsByIdQuery: useOwnInspectionQuery, usePutApiV1EhsMyWorkInspectionsByIdAnswersMutation: useSaveAnswersMutation, usePutApiV1EhsMyWorkInspectionsByIdSubmitMutation: useSubmitInspectionMutation,
  useGetApiV1EhsChecklistsQuery: useChecklistsQuery, useGetApiV1EhsChecklistsByIdQuery: useChecklistQuery, useGetApiV1EhsChecklistsByIdHistoryQuery: useChecklistHistoryQuery,
  usePostApiV1EhsChecklistsMutation: useAddChecklistMutation, usePutApiV1EhsChecklistsByIdMutation: useEditChecklistMutation, useDeleteApiV1EhsChecklistsByIdMutation: useRemoveChecklistMutation,
} = inspections;

/** What the activity log files the entry under. */
export const inspectionAudit = { module: "EHS", subModule: "Inspections" };
