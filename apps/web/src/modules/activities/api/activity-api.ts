import { analyticalApi } from "@/shared/api/generated/analytical";
import { productionApi } from "@/shared/api/generated/production";
import { settingsApi } from "@/shared/api/generated/settings";
import { warehouseApi } from "@/shared/api/generated/warehouse";
import { addTags } from "@/shared/api/add-tags";

const board = { type: "ActivityBoard" as const, id: "all" };
const records = (batchId: string | undefined) => [{ type: "BatchRecords" as const, id: batchId ?? "unknown" }];

export const activityApi = productionApi.enhanceEndpoints({
  endpoints: {
    getProductionStepRecords: (definition) => { definition.providesTags = addTags(definition.providesTags,
      (result, _error, arg) => [{ type: "Activity", id: arg.activityId }, ...records(result?.productionScheduleProductId)]); },
    getApiV1ProductionScheduleActivityOperationGrouped: (definition) => { definition.providesTags = addTags(definition.providesTags, [board]); },
    getApiV1ProductionScheduleActivityByProductionActivityId: (definition) => { definition.providesTags = addTags(definition.providesTags, (_result, _error, arg) => [{ type: "Activity", id: arg.productionActivityId }]); },
    // A status change moves the run on and can touch the batch's other records, so everything about runs is read again.
    putApiV1ProductionScheduleActivityStepByProductionStepIdStatus: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, (_result, error) => error ? [] : ["Activity", board, "BatchRecords", "ScheduleBatch", "StockOnShelves"]); },
    postApiV1ProductionScheduleReturnBeforeProduction: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, (_result, error) => error ? [] : ["Activity", board, "BatchRecords", "ScheduleBatch", "Schedule", "StockOnShelves", "Requisition", "StockIssue", "MaterialReturns", "production-schedule/material-return-note", { type: "ScheduleList", id: "all" }]); },
    postApiV1ProductionScheduleExtraPackingByProductionScheduleProductId: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, (_result, error, arg) => error ? [] : [...records(arg.productionScheduleProductId), "Activity"]); },
    // Repairing a run's procedure rewrites its upcoming steps, so the run and the board are read again.
    postApiV1ProductionScheduleActivityByProductionActivityIdRepairProcedure: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, (_result, error) => error ? [] : ["Activity", board, "BatchRecords"]); },
    applyProductionBomRepair: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, (_result, error, arg) => error ? [] : [
      { type: "Activity", id: arg.activityId }, board, "BatchRecords", "ScheduleBatch", "Requisition", "RequisitionList", "StockIssue", "PendingApprovals", "StockOnShelves", "MaterialList"]); },
    applyProductionPackagingRepair: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, (_result, error, arg) => error ? [] : [
      { type: "Activity", id: arg.activityId }, board, "BatchRecords", "ScheduleBatch", "Requisition", "RequisitionList", "StockIssue", "PendingApprovals", "StockOnShelves", "MaterialList"]); },
    postApiV1ProductionScheduleFinalPacking: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, (_result, error) => error ? [] : ["Activity", board, "BatchRecords", "ScheduleBatch"]); },
    recordRawMaterialReconciliation: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, (_result, error) => error ? [] : ["Activity", "BatchRecords", { type: "StepExceptions", id: "all" }]); },
    confirmRawMaterialReconciliation: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, (_result, error) => error ? [] : ["Activity", "BatchRecords", { type: "StepExceptions", id: "all" }]); },
    sendBackRawMaterialReconciliation: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, (_result, error) => error ? [] : ["Activity", "BatchRecords", { type: "StepExceptions", id: "all" }]); },
    postApiV1ProductionScheduleReturnAfterProduction: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, (_result, error) => error ? [] : ["BatchRecords", "ScheduleBatch"]); },
    postApiV1ProductionScheduleFinishedGoodsTransferNote: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, (_result, error) => error ? [] : ["Activity", board, "BatchRecords"]); },
    getApiV1ProductionScheduleFinishedGoodsTransferNoteBmrByBatchManufacturingRecordId: (definition) => { definition.providesTags = addTags(definition.providesTags, (_result, _error, arg) => records(arg.batchManufacturingRecordId)); },
    getApiV1ProductionScheduleFinalPackingProductByProductionScheduleProductId: (definition) => { definition.providesTags = addTags(definition.providesTags, (_result, _error, arg) => records(arg.productionScheduleProductId)); },
    getApiV1ProductionScheduleExtraPackingByProductByProductionScheduleProductId: (definition) => { definition.providesTags = addTags(definition.providesTags, (_result, _error, arg) => records(arg.productionScheduleProductId)); },
    getApiV1ProductionScheduleManufacturingProductByProductionScheduleProductId: (definition) => { definition.providesTags = addTags(definition.providesTags, (_result, _error, arg) => records(arg.productionScheduleProductId)); },
    getApiV1ProductionScheduleStockRequisitionRawByProductionScheduleProductId: (definition) => { definition.providesTags = addTags(definition.providesTags, (_result, _error, arg) => records(arg.productionScheduleProductId)); },
    getApiV1ProductionScheduleStockRequisitionPackageByProductionScheduleProductId: (definition) => { definition.providesTags = addTags(definition.providesTags, (_result, _error, arg) => records(arg.productionScheduleProductId)); },
  },
});

/** The generated status call has no body, so the reason for signing off shift or untrained goes through this one. */
export const signingApi = activityApi.injectEndpoints({
  endpoints: (build) => ({
    signProductionStep: build.mutation<void, { productionStepId: string; status: 0 | 1 | 2; reason: string }>({
      query: ({ productionStepId, status, reason }) => ({ url: `/api/v1/production-schedule/activity-step/${encodeURIComponent(productionStepId)}/status`, method: "PUT", params: { status }, body: { reason },
        headers: { Module: "Production", SubModule: "Steps" } }),
      invalidatesTags: (_result, error) => error ? [] : ["Activity", board, "BatchRecords", "ScheduleBatch", "StockOnShelves", { type: "StepExceptions", id: "all" }],
    }),
  }),
});

export const {
  usePostApiV1ProductionScheduleActivityByProductionActivityIdRepairProcedureMutation,
  useGetProductionStepRecordsQuery,
  useRecordRawMaterialReconciliationMutation, useConfirmRawMaterialReconciliationMutation, useSendBackRawMaterialReconciliationMutation,
  useGetApiV1ProductionScheduleActivityOperationGroupedQuery, useGetApiV1ProductionScheduleActivityByProductionActivityIdQuery,
  usePutApiV1ProductionScheduleActivityStepByProductionStepIdStatusMutation, usePostApiV1ProductionScheduleReturnBeforeProductionMutation,
  usePostApiV1ProductionScheduleExtraPackingByProductionScheduleProductIdMutation,
  usePostApiV1ProductionScheduleFinalPackingMutation, usePostApiV1ProductionScheduleReturnAfterProductionMutation,
  usePostApiV1ProductionScheduleFinishedGoodsTransferNoteMutation, useGetApiV1ProductionScheduleFinishedGoodsTransferNoteBmrByBatchManufacturingRecordIdQuery,
  useGetApiV1ProductionScheduleFinalPackingProductByProductionScheduleProductIdQuery,
  useGetApiV1ProductionScheduleExtraPackingByProductByProductionScheduleProductIdQuery, useGetApiV1ProductionScheduleManufacturingProductByProductionScheduleProductIdQuery,
  useGetApiV1ProductionScheduleStockRequisitionRawByProductionScheduleProductIdQuery, useGetApiV1ProductionScheduleStockRequisitionPackageByProductionScheduleProductIdQuery,
} = activityApi;

export const requisitionApi = warehouseApi.enhanceEndpoints({
  endpoints: {
    postApiV1Requisition: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, (_result, error, arg) => error ? [] : ["Activity", board, ...records(arg.domainEntitiesRequisitionsRequestCreateRequisitionRequest.productionScheduleProductId ?? undefined)]); },
  },
});
export const { usePostApiV1RequisitionMutation } = requisitionApi;
const atr = { type: "BatchRecords" as const, id: "atr" };
export const testRequestApi = analyticalApi.enhanceEndpoints({
  endpoints: {
    getApiV1QaAnalyticalTestsActivityStepByActivityStepId: (definition) => { definition.providesTags = addTags(definition.providesTags, [atr]); },
    postApiV1QaAnalyticalTests: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, (_result, error) => error ? [] : [atr, "Activity"]); },
  },
});
export const { useGetApiV1QaAnalyticalTestsActivityStepByActivityStepIdQuery, usePostApiV1QaAnalyticalTestsMutation } = testRequestApi;
export const { usePostApiV1CollectionMutation } = settingsApi;
