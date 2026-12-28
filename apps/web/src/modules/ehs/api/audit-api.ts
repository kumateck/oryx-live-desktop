import { ehsApi } from "@/shared/api/generated/ehs";
import { change, read } from "./report-api";

// Audits share the tag of the other records: their findings, actions and files refresh them too.
const audits = ehsApi.enhanceEndpoints({ endpoints: {
  getApiV1EhsAudits: read, getApiV1EhsAuditsById: read, getApiV1EhsAuditsByIdHistory: read, getApiV1EhsAuditsChecklists: read, getApiV1EhsMyWorkAudits: read, getApiV1EhsMyWorkAuditsById: read,
  postApiV1EhsAudits: change, putApiV1EhsAuditsById: change, putApiV1EhsAuditsByIdReturn: change, putApiV1EhsMyWorkAuditsByIdAnswers: change, putApiV1EhsMyWorkAuditsByIdSubmit: change,
} });

export const {
  useGetApiV1EhsAuditsQuery: useAuditsQuery, useGetApiV1EhsAuditsByIdQuery: useAuditQuery, useGetApiV1EhsAuditsByIdHistoryQuery: useAuditHistoryQuery,
  useGetApiV1EhsAuditsChecklistsQuery: useAuditChecklistsQuery, useGetApiV1EhsAuditsPeopleQuery: useAuditorsQuery,
  usePostApiV1EhsAuditsMutation: usePlanAuditMutation, usePutApiV1EhsAuditsByIdMutation: useEditAuditMutation, usePutApiV1EhsAuditsByIdReturnMutation: useReturnAuditMutation,
  useGetApiV1EhsMyWorkAuditsQuery: useOwnAuditsQuery, useGetApiV1EhsMyWorkAuditsByIdQuery: useOwnAuditQuery,
  usePutApiV1EhsMyWorkAuditsByIdAnswersMutation: useSaveAuditAnswersMutation, usePutApiV1EhsMyWorkAuditsByIdSubmitMutation: useSubmitAuditMutation,
} = audits;

/** What the activity log files the entry under. */
export const auditAudit = { module: "EHS", subModule: "Audits" };
