import { productionApi } from "@/shared/api/generated/production";
import { addTags } from "@/shared/api/add-tags";

const lists = { type: "ProductionOrders" as const, id: "all" };
const goods = { type: "FinishedGoods" as const, id: "all" };
// Loading, dispatch, delivery and an approved substitution also change the packing lists and the stock behind them.
const changed = (_result: unknown, error: unknown) => error ? [] : [lists, goods];

export const shippingApi = productionApi.enhanceEndpoints({ endpoints: {
  postApiV1ShippingLoadingRecords: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
  putApiV1ShippingLoadingRecordsByIdUnload: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
  putApiV1ShippingWaybillsByIdDispatch: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
  putApiV1ShippingWaybillsByIdPod: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
  putApiV1ShippingBatchSubstitutionsByIdApprove: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
} });
export const { useGetApiV1ShippingReadyForLoadingQuery, useGetApiV1ShippingLoadingRecordsQuery, usePostApiV1ShippingLoadingRecordsMutation, usePutApiV1ShippingLoadingRecordsByIdUnloadMutation,
  useGetApiV1ShippingWaybillsQuery, usePostApiV1ShippingWaybillsMutation, usePutApiV1ShippingWaybillsByIdDispatchMutation, usePutApiV1ShippingWaybillsByIdPodMutation,
  useGetApiV1ShippingBatchSubstitutionsQuery, usePostApiV1ShippingBatchSubstitutionsMutation, useGetApiV1ShippingBatchSubstitutionsCandidatesQuery, useLazyGetApiV1ShippingLoadingSupervisorsQuery,
  usePutApiV1ShippingBatchSubstitutionsByIdApproveMutation, usePutApiV1ShippingBatchSubstitutionsByIdRejectMutation } = shippingApi;
