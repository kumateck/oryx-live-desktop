import { ehsApi } from "@/shared/api/generated/ehs";

// A list is read by its number, so its generated tag is that number; a change of any choice must refresh it too.
const listsApi = ehsApi.enhanceEndpoints({ endpoints: { getApiV1EhsListsByKind: { providesTags: [{ type: "ehs/list", id: "LIST" }] } } });

export const {
  useGetApiV1EhsListsByKindQuery: useEhsListQuery,
  usePostApiV1EhsListsMutation: useAddEhsChoiceMutation,
  usePutApiV1EhsListsItemsByIdMutation: useEditEhsChoiceMutation,
  useDeleteApiV1EhsListsItemsByIdMutation: useDeleteEhsChoiceMutation,
  useGetApiV1EhsRulesQuery: useEhsRulesQuery,
  usePutApiV1EhsRulesMutation: useSaveEhsRulesMutation,
} = listsApi;

/** What the activity log files the entry under. */
export const ehsAudit = { module: "EHS", subModule: "Set-up" };
