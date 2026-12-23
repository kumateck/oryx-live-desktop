import { comparisonApi } from "@/modules/price-comparison/api/comparison-api";
import { procurementApi } from "@/shared/api/generated/procurement";
import { addTags } from "@/shared/api/add-tags";

const list = { type: "PurchaseOrderList" as const, id: "all" };
const one = (id: string) => ({ type: "PurchaseOrder" as const, id });
// Finalising, checking and revising an order also move its review (its check), so the review panel and pending reviews refresh.
const changed = (_result: unknown, error: unknown, arg: { purchaseOrderId: string }) => error ? [] : [list, one(arg.purchaseOrderId),
  { type: "DocumentReview" as const, id: `PurchaseOrder:${arg.purchaseOrderId}` }, { type: "PendingReviews" as const, id: "all" }];

export const orderApi = procurementApi.enhanceEndpoints({
  endpoints: {
    getApiV1ProcurementPurchaseOrderByPurchaseOrderId: (definition) => { definition.providesTags = addTags(definition.providesTags, (_result, _error, arg) => [one(arg.purchaseOrderId)]); },
    putApiV1ProcurementPurchaseOrderByPurchaseOrderId: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
    putApiV1ProcurementPurchaseOrderCheckByPurchaseOrderId: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
    putApiV1ProcurementPurchaseOrderByPurchaseOrderIdRevise: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
    deleteApiV1ProcurementPurchaseOrderByPurchaseOrderIdCancel: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
    // Refreshed even when it fails: the server marks the order as sent before it emails it.
    postApiV1ProcurementPurchaseOrderByPurchaseOrderId: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, (_result, _error, arg) => [list, one(arg.purchaseOrderId)]); },
    postApiV1ProcurementPurchaseOrderByPurchaseOrderIdWithoutEmail: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
  },
});
export const { useGetApiV1ProcurementPurchaseOrderByPurchaseOrderIdQuery, usePutApiV1ProcurementPurchaseOrderByPurchaseOrderIdMutation,
  usePutApiV1ProcurementPurchaseOrderCheckByPurchaseOrderIdMutation, usePutApiV1ProcurementPurchaseOrderByPurchaseOrderIdReviseMutation, usePostApiV1ProcurementPurchaseOrderByPurchaseOrderIdMutation,
  usePostApiV1ProcurementPurchaseOrderByPurchaseOrderIdWithoutEmailMutation,
  useDeleteApiV1ProcurementPurchaseOrderByPurchaseOrderIdCancelMutation } = orderApi;

/** The other suppliers' quotes for one material of an order. Read fresh each time: what it lists changes as lines are moved. */
export const { useGetApiV1RequisitionSourceMaterialPriceComparisonByMaterialQuery, useGetApiV1RequisitionSourceMaterialPriceComparisonQuery,
  usePostApiV1RequisitionSourceQuotationProcessPurchaseOrderMutation } = comparisonApi;
export const { useGetApiV1ProcurementSupplierBySupplierIdMaterialQuery, useGetApiV1ProcurementPurchaseOrderRequisitionByPurchaseOrderIdAndMaterialIdQuery } = orderApi;
