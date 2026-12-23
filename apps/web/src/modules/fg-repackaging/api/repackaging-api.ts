import { productionApi } from "@/shared/api/generated/production";
import { addTags } from "@/shared/api/add-tags";

// Receiving, adjusting or returning a transfer note, and loading, all change what waits for repackaging.
const goods = { type: "FinishedGoods" as const, id: "all" };
export const repackagingApi = productionApi.enhanceEndpoints({ endpoints: {
  getApiV1FinishedGoodsRepackaging: (definition) => { definition.providesTags = addTags(definition.providesTags, [goods, "BatchRecords"]); },
  getApiV1FinishedGoodsRepackagingById: (definition) => { definition.providesTags = addTags(definition.providesTags, [goods, "BatchRecords"]); },
  postApiV1ProductionScheduleFinishedGoodsTransferNote: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, (_result, error) => error ? [] : [goods]); },
  putApiV1FinishedGoodsRepackagingByIdComplete: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, (_result, error) => error ? [] : [goods]); },
} });
export const { useGetApiV1FinishedGoodsRepackagingQuery, useGetApiV1FinishedGoodsRepackagingByIdQuery,
  usePostApiV1ProductionScheduleFinishedGoodsTransferNoteMutation: useResendMutation, usePutApiV1FinishedGoodsRepackagingByIdCompleteMutation: useFinishRepackagingMutation } = repackagingApi;
