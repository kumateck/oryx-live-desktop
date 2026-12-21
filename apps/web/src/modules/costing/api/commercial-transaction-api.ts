import { api } from "@/shared/api/base-api";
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
  useLazyGetApiV1CommercialTransactionsByIdQuery: useLazyCommercialTransactionQuery,
  usePostApiV1CommercialTransactionsByIdCancelMutation: useCancelCommercialTransactionMutation,
  usePostApiV1CommercialTransactionsByIdPfiMutation: useGeneratePfiMutation,
  usePostApiV1CommercialTransactionsByIdInvoiceMutation: useGenerateInvoiceMutation,
  usePostApiV1CommercialTransactionsByIdSendPfiMutation: useSendPfiMutation,
  usePostApiV1CommercialTransactionsByIdRecostMutation: useRecostMutation,
  usePostApiV1CommercialTransactionsByIdCustomerPoMutation: useRecordCustomerPoMutation,
  usePostApiV1CommercialTransactionsByIdApproveMutation: useApproveCustomerOrderMutation,
  usePostApiV1CommercialTransactionsByIdRejectMutation: useRejectCustomerOrderMutation,
  useGetApiV1CommercialTransactionsCustomerOrdersQuery: useCustomerOrdersQuery,
} = commercialTransactionApi;

/** Attaching the customer's PO file is multipart, so it is declared here; the server answers with no body. */
export const { useAttachCustomerPoMutation } = api.injectEndpoints({ endpoints: (build) => ({
  attachCustomerPo: build.mutation<void, { id: string; file: File; module: string; subModule: string }>({
    query: ({ id, file, module, subModule }) => {
      const body = new FormData(); body.append("files", file, file.name);
      return { url: `/api/v1/file/CommercialTransaction/${encodeURIComponent(id)}`, method: "POST", body, headers: { Module: module, SubModule: subModule } };
    },
    invalidatesTags: (_result, error, arg) => error ? [] : [{ type: "commercial-transaction" as const, id: arg.id }],
  }),
}) });
