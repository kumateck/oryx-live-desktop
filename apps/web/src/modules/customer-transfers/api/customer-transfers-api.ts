import { productionApi } from "@/shared/api/generated/production";
import { addTags } from "@/shared/api/add-tags";

// A transfer changes who has a batch, which its history and its recall show.
const goods = { type: "FinishedGoods" as const, id: "all" };
export const customerTransfersApi = productionApi.enhanceEndpoints({ endpoints: {
  postApiV1CustomerStockTransfers: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, (_result, error) => error ? [] : [goods]); },
} });
export const { useGetApiV1CustomerStockTransfersQuery: useCustomerTransfersQuery, useLazyGetApiV1CustomerStockTransfersHoldingsQuery: useLazyHoldingsQuery,
  useLazyGetApiV1CustomerStockTransfersCustomersQuery: useLazyTransferCustomersQuery, usePostApiV1CustomerStockTransfersMutation: useLogCustomerTransferMutation } = customerTransfersApi;
