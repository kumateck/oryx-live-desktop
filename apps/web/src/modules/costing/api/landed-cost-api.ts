import { salesApi } from "@/shared/api/generated/sales";

// Every change refreshes the costed list, the waiting list and the batch costs through the tags generated from their addresses.
export const {
  useGetApiV1CostingLandedCostsQuery: useLandedCostsQuery,
  useGetApiV1CostingLandedCostsPendingQuery: usePendingLandedCostsQuery,
  useGetApiV1CostingLandedCostsByIdQuery: useLandedCostQuery,
  useGetApiV1CostingMaterialBatchCostsQuery: useMaterialBatchCostsQuery,
  useGetApiV1CostingMaterialCostScheduleQuery: useMaterialCostScheduleQuery,
  useGetApiV1CostingProductCostingScheduleQuery: useProductCostingScheduleQuery,
  useGetApiV1CostingFreeZonesRatesQuery: useFreeZonesRatesQuery,
  usePostApiV1CostingLandedCostsPreviewMutation: usePreviewLandedCostMutation,
  usePostApiV1CostingLandedCostsMutation: usePostLandedCostMutation,
  usePostApiV1CostingLandedCostsByIdTopUpsMutation: usePostTopUpMutation,
  usePostApiV1CostingLandedCostsByIdCancelMutation: useCancelLandedCostMutation,
  usePostApiV1CostingFreeZonesRatesMutation: useSetFreeZonesRateMutation,
} = salesApi;
