import { productionApi } from "@/shared/api/generated/production";
import { identityApi } from "@/shared/api/generated/identity";
import { salesApi } from "@/shared/api/generated/sales";
import { addTags } from "@/shared/api/add-tags";

const list = { type: "ProductionOrders" as const, id: "all" };
const goods = { type: "FinishedGoods" as const, id: "all" };
const changed = (_result: unknown, error: unknown) => error ? [] : [list, goods];

/** The Packing Lists page: the list read with its filters, the request picker, and saving a list. */
export const packingListApi = productionApi.enhanceEndpoints({ endpoints: {
  getApiV1ProductionOrdersAllocateRequests: (definition) => { definition.providesTags = addTags(definition.providesTags, [list, goods]); },
  postApiV1ProductionOrdersAllocate: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
  putApiV1ProductionOrdersAllocateByAllocateProductionOrderId: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
  postApiV1FinishedGoodsAllocationsByIdCancel: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
} });
export const { useGetApiV1ProductionOrdersAllocateRequestsQuery, usePostApiV1ProductionOrdersAllocateMutation, usePutApiV1ProductionOrdersAllocateByAllocateProductionOrderIdMutation,
  usePostApiV1FinishedGoodsAllocationsByIdCancelMutation: useCancelPackingListMutation } = packingListApi;
export const { useGetApiV1CustomersQuery } = salesApi;
export const { useGetApiV1DepartmentQuery } = identityApi;
