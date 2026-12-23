import { productionApi } from "@/shared/api/generated/production";
import { addTags } from "@/shared/api/add-tags";

// Setting packs aside, deciding them and sending them back change the store's stock, the department's repackaging records and the recall.
const goods = { type: "FinishedGoods" as const, id: "all" };
const changed = (_result: unknown, error: unknown) => error ? [] : [goods];

export const exceptionsApi = productionApi.enhanceEndpoints({ endpoints: {
  getApiV1FinishedGoodsExceptions: (definition) => { definition.providesTags = addTags(definition.providesTags, [goods]); },
  getApiV1FinishedGoodsExceptionsBatchesByBatchId: (definition) => { definition.providesTags = addTags(definition.providesTags, [goods]); },
  getApiV1FinishedGoodsExceptionsReady: (definition) => { definition.providesTags = addTags(definition.providesTags, [goods]); },
  postApiV1FinishedGoodsExceptions: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
  putApiV1FinishedGoodsExceptionsByIdCancel: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
  putApiV1FinishedGoodsExceptionsByIdRepackage: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
  putApiV1FinishedGoodsExceptionsByIdRework: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
  putApiV1FinishedGoodsExceptionsByIdDestroy: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
  postApiV1FinishedGoodsExceptionsShipments: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
  putApiV1FinishedGoodsExceptionsShipmentsByIdUnload: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
  putApiV1FinishedGoodsExceptionsShipmentsByIdDispatch: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
  putApiV1FinishedGoodsExceptionsShipmentsByIdDeliver: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
} });
export const { useGetApiV1FinishedGoodsExceptionsQuery: useExceptionsQuery, useLazyGetApiV1FinishedGoodsExceptionsBatchesQuery: useLazyBatchesQuery,
  useGetApiV1FinishedGoodsExceptionsBatchesByBatchIdQuery: useBatchHistoryQuery, useGetApiV1FinishedGoodsExceptionsReadyQuery: useReadyQuery, useGetApiV1FinishedGoodsExceptionsShipmentsQuery: useShipmentsQuery,
  usePostApiV1FinishedGoodsExceptionsMutation: useLogExceptionMutation, usePutApiV1FinishedGoodsExceptionsByIdCancelMutation: useCancelExceptionMutation,
  usePutApiV1FinishedGoodsExceptionsByIdRepackageMutation: useRepackageMutation, usePutApiV1FinishedGoodsExceptionsByIdReworkMutation: useReworkMutation,
  usePutApiV1FinishedGoodsExceptionsByIdDestroyMutation: useDestroyMutation, usePostApiV1FinishedGoodsExceptionsShipmentsMutation: useLoadReturnMutation,
  usePutApiV1FinishedGoodsExceptionsShipmentsByIdUnloadMutation: useUnloadReturnMutation, usePutApiV1FinishedGoodsExceptionsShipmentsByIdDispatchMutation: useDispatchReturnMutation,
  usePutApiV1FinishedGoodsExceptionsShipmentsByIdDeliverMutation: useDeliverReturnMutation } = exceptionsApi;
