import { salesApi } from "@/shared/api/generated/sales";

// The URL-derived tags already move packing lists between the pending queue and the transactions list on
// consolidate and cancel. The cost-list preview is a POST that saves nothing, so it refreshes nothing.
export const commercialTransactionApi = salesApi.enhanceEndpoints({ endpoints: {
  postApiV1CommercialTransactionsPreview: (definition) => { definition.invalidatesTags = []; },
} });

export const {
  useGetApiV1CommercialTransactionsPendingCustomersQuery: usePendingCustomersQuery,
  useGetApiV1CommercialTransactionsPendingPackingListsQuery: usePendingPackingListsQuery,
  usePostApiV1CommercialTransactionsPreviewMutation: useCostListMutation,
  usePostApiV1CommercialTransactionsMutation: useConsolidateMutation,
  useGetApiV1CommercialTransactionsQuery: useCommercialTransactionsQuery,
  useGetApiV1CommercialTransactionsByIdQuery: useCommercialTransactionQuery,
  usePostApiV1CommercialTransactionsByIdCancelMutation: useCancelCommercialTransactionMutation,
} = commercialTransactionApi;
