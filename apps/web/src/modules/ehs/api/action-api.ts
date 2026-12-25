import { ehsApi } from "@/shared/api/generated/ehs";
import { change, read } from "./report-api";

// Findings and actions show on the record, in the lists and in the history, so they refresh together with the reports.
const actions = ehsApi.enhanceEndpoints({ endpoints: {
  getApiV1EhsFindingsOfReportByReportId: read, postApiV1EhsFindings: change, putApiV1EhsFindingsById: change, deleteApiV1EhsFindingsById: change,
  getApiV1EhsActions: read, getApiV1EhsActionsOfReportByReportId: read, getApiV1EhsActionsById: read, getApiV1EhsMyWorkActions: read,
  postApiV1EhsActions: change, putApiV1EhsActionsById: change, putApiV1EhsActionsByIdClose: change, putApiV1EhsActionsByIdReturn: change, putApiV1EhsActionsByIdCancel: change, postApiV1EhsActionsByIdComments: change,
  putApiV1EhsMyWorkActionsByIdStart: change, putApiV1EhsMyWorkActionsByIdDone: change, postApiV1EhsMyWorkActionsByIdComments: change,
} });

export const {
  useGetApiV1EhsFindingsOfReportByReportIdQuery: useFindingsQuery, usePostApiV1EhsFindingsMutation: useAddFindingMutation, usePutApiV1EhsFindingsByIdMutation: useEditFindingMutation, useDeleteApiV1EhsFindingsByIdMutation: useRemoveFindingMutation,
  useGetApiV1EhsActionsQuery: useActionsQuery, useGetApiV1EhsActionsOfReportByReportIdQuery: useReportActionsQuery, useGetApiV1EhsActionsByIdQuery: useActionQuery, useGetApiV1EhsActionsPeopleQuery: useActionPeopleQuery, useGetApiV1EhsMyWorkActionsQuery: useOwnActionsQuery,
  usePostApiV1EhsActionsMutation: useGiveActionMutation, usePutApiV1EhsActionsByIdMutation: useEditActionMutation, usePutApiV1EhsActionsByIdCloseMutation: useCloseActionMutation, usePutApiV1EhsActionsByIdReturnMutation: useReturnActionMutation,
  usePutApiV1EhsActionsByIdCancelMutation: useCancelActionMutation, usePostApiV1EhsActionsByIdCommentsMutation: useCommentAsTeamMutation, usePutApiV1EhsMyWorkActionsByIdStartMutation: useStartActionMutation,
  usePutApiV1EhsMyWorkActionsByIdDoneMutation: useFinishActionMutation, usePostApiV1EhsMyWorkActionsByIdCommentsMutation: useCommentOnOwnMutation,
} = actions;
