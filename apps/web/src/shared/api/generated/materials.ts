import { api } from "../base-api";
const injectedRtkApi = api.injectEndpoints({
  endpoints: (build) => ({
    postApiV1Bom: build.mutation<PostApiV1BomApiResponse, PostApiV1BomApiArg>({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "bom", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/bom`,
        method: "POST",
        body: queryArg.domainEntitiesBillOfMaterialsRequestCreateBillOfMaterialRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          context: queryArg.context,
        },
      }),
    }),
    putApiV1BomByBillOfMaterialId: build.mutation<
      PutApiV1BomByBillOfMaterialIdApiResponse,
      PutApiV1BomByBillOfMaterialIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "bom", id: "LIST" }, { type: "bom", id: queryArg.billOfMaterialId }]),
      query: (queryArg) => ({
        url: `/api/v1/bom/${queryArg.billOfMaterialId}`,
        method: "PUT",
        body: queryArg.domainEntitiesProductsCreateProductBillOfMaterialRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          context: queryArg.context,
        },
      }),
    }),
    deleteApiV1BomByBillOfMaterialId: build.mutation<
      DeleteApiV1BomByBillOfMaterialIdApiResponse,
      DeleteApiV1BomByBillOfMaterialIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "bom", id: "LIST" }, { type: "bom", id: queryArg.billOfMaterialId }]),
      query: (queryArg) => ({
        url: `/api/v1/bom/${queryArg.billOfMaterialId}`,
        method: "DELETE",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          context: queryArg.context,
        },
      }),
    }),
    postApiV1Material: build.mutation<
      PostApiV1MaterialApiResponse,
      PostApiV1MaterialApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "material", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/material`,
        method: "POST",
        body: queryArg.domainEntitiesMaterialsCreateMaterialRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1Material: build.query<
      GetApiV1MaterialApiResponse,
      GetApiV1MaterialApiArg
    >({
      providesTags: [{ type: "material", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/material`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          kind: queryArg.kind,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
          asOfDate: queryArg.asOfDate,
        },
      }),
    }),
    getApiV1MaterialByMaterialId: build.query<
      GetApiV1MaterialByMaterialIdApiResponse,
      GetApiV1MaterialByMaterialIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "material", id: queryArg.materialId }],
      query: (queryArg) => ({
        url: `/api/v1/material/${queryArg.materialId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOfDate: queryArg.asOfDate,
        },
      }),
    }),
    putApiV1MaterialByMaterialId: build.mutation<
      PutApiV1MaterialByMaterialIdApiResponse,
      PutApiV1MaterialByMaterialIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "material", id: "LIST" }, { type: "material", id: queryArg.materialId }]),
      query: (queryArg) => ({
        url: `/api/v1/material/${queryArg.materialId}`,
        method: "PUT",
        body: queryArg.domainEntitiesMaterialsCreateMaterialRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    deleteApiV1MaterialByMaterialId: build.mutation<
      DeleteApiV1MaterialByMaterialIdApiResponse,
      DeleteApiV1MaterialByMaterialIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "material", id: "LIST" }, { type: "material", id: queryArg.materialId }]),
      query: (queryArg) => ({
        url: `/api/v1/material/${queryArg.materialId}`,
        method: "DELETE",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1MaterialNotLinkedToArds: build.query<
      GetApiV1MaterialNotLinkedToArdsApiResponse,
      GetApiV1MaterialNotLinkedToArdsApiArg
    >({
      providesTags: [{ type: "material/not-linked-to-ard", id: "LIST" }, { type: "material", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/material/not-linked-to-ards`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          kind: queryArg.kind,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
          analysisType: queryArg.analysisType,
        },
      }),
    }),
    getApiV1MaterialCategory: build.query<
      GetApiV1MaterialCategoryApiResponse,
      GetApiV1MaterialCategoryApiArg
    >({
      providesTags: [{ type: "material/category", id: "LIST" }, { type: "material", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/material/category`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          materialKind: queryArg.materialKind,
        },
      }),
    }),
    getApiV1MaterialAll: build.query<
      GetApiV1MaterialAllApiResponse,
      GetApiV1MaterialAllApiArg
    >({
      providesTags: [{ type: "material/all", id: "LIST" }, { type: "material", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/material/all`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOfDate: queryArg.asOfDate,
        },
      }),
    }),
    putApiV1MaterialByMaterialIdReorderLevel: build.mutation<
      PutApiV1MaterialByMaterialIdReorderLevelApiResponse,
      PutApiV1MaterialByMaterialIdReorderLevelApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "material", id: "LIST" }, { type: "material", id: queryArg.materialId }]),
      query: (queryArg) => ({
        url: `/api/v1/material/${queryArg.materialId}/reorder-level`,
        method: "PUT",
        body: queryArg.domainEntitiesMaterialsUpdateReOrderLevelRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1MaterialByMaterialIdStockLevel: build.query<
      GetApiV1MaterialByMaterialIdStockLevelApiResponse,
      GetApiV1MaterialByMaterialIdStockLevelApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "material", id: queryArg.materialId }],
      query: (queryArg) => ({
        url: `/api/v1/material/${queryArg.materialId}/stock-level`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1MaterialByMaterialIdBatches: build.query<
      GetApiV1MaterialByMaterialIdBatchesApiResponse,
      GetApiV1MaterialByMaterialIdBatchesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "material", id: queryArg.materialId }],
      query: (queryArg) => ({
        url: `/api/v1/material/${queryArg.materialId}/batches`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1MaterialByMaterialIdInTransit: build.query<
      GetApiV1MaterialByMaterialIdInTransitApiResponse,
      GetApiV1MaterialByMaterialIdInTransitApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "material", id: queryArg.materialId }],
      query: (queryArg) => ({
        url: `/api/v1/material/${queryArg.materialId}/in-transit`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1MaterialBatch: build.mutation<
      PostApiV1MaterialBatchApiResponse,
      PostApiV1MaterialBatchApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "material/batch", id: "LIST" }, { type: "material", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/material/batch`,
        method: "POST",
        body: queryArg.body,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1MaterialBatch: build.query<
      GetApiV1MaterialBatchApiResponse,
      GetApiV1MaterialBatchApiArg
    >({
      providesTags: [{ type: "material/batch", id: "LIST" }, { type: "material", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/material/batch`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    getApiV1MaterialBatchByBatchId: build.query<
      GetApiV1MaterialBatchByBatchIdApiResponse,
      GetApiV1MaterialBatchByBatchIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "material/batch", id: queryArg.batchId }],
      query: (queryArg) => ({
        url: `/api/v1/material/batch/${queryArg.batchId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1MaterialBatchByBatchIdApprove: build.mutation<
      PutApiV1MaterialBatchByBatchIdApproveApiResponse,
      PutApiV1MaterialBatchByBatchIdApproveApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "material/batch", id: "LIST" }, { type: "material", id: "LIST" }, { type: "material/batch", id: queryArg.batchId }]),
      query: (queryArg) => ({
        url: `/api/v1/material/batch/${queryArg.batchId}/approve`,
        method: "PUT",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1MaterialByMaterialIdStockAndWarehouseId: build.query<
      GetApiV1MaterialByMaterialIdStockAndWarehouseIdApiResponse,
      GetApiV1MaterialByMaterialIdStockAndWarehouseIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "material", id: queryArg.materialId }],
      query: (queryArg) => ({
        url: `/api/v1/material/${queryArg.materialId}/stock/${queryArg.warehouseId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1MaterialByMaterialIdStockAcrossWarehouses: build.query<
      GetApiV1MaterialByMaterialIdStockAcrossWarehousesApiResponse,
      GetApiV1MaterialByMaterialIdStockAcrossWarehousesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "material", id: queryArg.materialId }],
      query: (queryArg) => ({
        url: `/api/v1/material/${queryArg.materialId}/stock/across-warehouses`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          uomId: queryArg.uomId,
        },
      }),
    }),
    getApiV1MaterialByMaterialIdStockPipeline: build.query<
      GetApiV1MaterialByMaterialIdStockPipelineApiResponse,
      GetApiV1MaterialByMaterialIdStockPipelineApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "material", id: queryArg.materialId }],
      query: (queryArg) => ({
        url: `/api/v1/material/${queryArg.materialId}/stock/pipeline`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1MaterialByMaterialIdDepartmentStockAndQuantity: build.query<
      GetApiV1MaterialByMaterialIdDepartmentStockAndQuantityApiResponse,
      GetApiV1MaterialByMaterialIdDepartmentStockAndQuantityApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "material", id: queryArg.materialId }],
      query: (queryArg) => ({
        url: `/api/v1/material/${queryArg.materialId}/department-stock/${queryArg.quantity}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          uomId: queryArg.uomId,
        },
      }),
    }),
    putApiV1MaterialBatchStatus: build.mutation<
      PutApiV1MaterialBatchStatusApiResponse,
      PutApiV1MaterialBatchStatusApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "material/batch", id: "LIST" }, { type: "material", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/material/batch/status`,
        method: "PUT",
        body: queryArg.domainEntitiesMaterialsBatchUpdateBatchStatusRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1MaterialBatchByBatchIdRequestRetest: build.mutation<
      PostApiV1MaterialBatchByBatchIdRequestRetestApiResponse,
      PostApiV1MaterialBatchByBatchIdRequestRetestApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "material/batch", id: "LIST" }, { type: "material", id: "LIST" }, { type: "material/batch", id: queryArg.batchId }]),
      query: (queryArg) => ({
        url: `/api/v1/material/batch/${queryArg.batchId}/request-retest`,
        method: "POST",
        body: queryArg.domainEntitiesMaterialsBatchRequestRetestDto,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1MaterialBatchByBatchIdCompleteRetest: build.mutation<
      PostApiV1MaterialBatchByBatchIdCompleteRetestApiResponse,
      PostApiV1MaterialBatchByBatchIdCompleteRetestApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "material/batch", id: "LIST" }, { type: "material", id: "LIST" }, { type: "material/batch", id: queryArg.batchId }]),
      query: (queryArg) => ({
        url: `/api/v1/material/batch/${queryArg.batchId}/complete-retest`,
        method: "POST",
        body: queryArg.domainEntitiesMaterialsBatchCompleteRetestDto,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1MaterialBatchSupply: build.mutation<
      PostApiV1MaterialBatchSupplyApiResponse,
      PostApiV1MaterialBatchSupplyApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "material/batch", id: "LIST" }, { type: "material", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/material/batch/supply`,
        method: "POST",
        body: queryArg.domainEntitiesMaterialsBatchSupplyMaterialBatchRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1MaterialApprovedMaterials: build.query<
      GetApiV1MaterialApprovedMaterialsApiResponse,
      GetApiV1MaterialApprovedMaterialsApiArg
    >({
      providesTags: [{ type: "material/approved-material", id: "LIST" }, { type: "material", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/material/approved-materials`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          kind: queryArg.kind,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    getApiV1MaterialDepartmentApprovedMaterials: build.query<
      GetApiV1MaterialDepartmentApprovedMaterialsApiResponse,
      GetApiV1MaterialDepartmentApprovedMaterialsApiArg
    >({
      providesTags: [{ type: "material/department", id: "LIST" }, { type: "material", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/material/department/approved-materials`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          warehouseId: queryArg.warehouseId,
          departmentId: queryArg.departmentId,
          kind: queryArg.kind,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    getApiV1MaterialDepartmentApprovedMaterialsV2: build.query<
      GetApiV1MaterialDepartmentApprovedMaterialsV2ApiResponse,
      GetApiV1MaterialDepartmentApprovedMaterialsV2ApiArg
    >({
      providesTags: [{ type: "material/department", id: "LIST" }, { type: "material", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/material/department/approved-materials/v2`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          departmentId: queryArg.departmentId,
          kind: queryArg.kind,
          materialCategoryId: queryArg.materialCategoryId,
          asOfDate: queryArg.asOfDate,
        },
      }),
    }),
    getApiV1MaterialByMaterialIdBatchesV2AndDepartmentId: build.query<
      GetApiV1MaterialByMaterialIdBatchesV2AndDepartmentIdApiResponse,
      GetApiV1MaterialByMaterialIdBatchesV2AndDepartmentIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "material", id: queryArg.materialId }],
      query: (queryArg) => ({
        url: `/api/v1/material/${queryArg.materialId}/batches/v2/${queryArg.departmentId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    getApiV1MaterialByMaterialIdStockWarehouses: build.query<
      GetApiV1MaterialByMaterialIdStockWarehousesApiResponse,
      GetApiV1MaterialByMaterialIdStockWarehousesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "material", id: queryArg.materialId }],
      query: (queryArg) => ({
        url: `/api/v1/material/${queryArg.materialId}/stock/warehouses`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1MaterialByMaterialIdStockDepartments: build.query<
      GetApiV1MaterialByMaterialIdStockDepartmentsApiResponse,
      GetApiV1MaterialByMaterialIdStockDepartmentsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "material", id: queryArg.materialId }],
      query: (queryArg) => ({
        url: `/api/v1/material/${queryArg.materialId}/stock/departments`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1MaterialDepartment: build.mutation<
      PostApiV1MaterialDepartmentApiResponse,
      PostApiV1MaterialDepartmentApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "material/department", id: "LIST" }, { type: "material", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/material/department`,
        method: "POST",
        body: queryArg.body,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    deleteApiV1MaterialDepartment: build.mutation<
      DeleteApiV1MaterialDepartmentApiResponse,
      DeleteApiV1MaterialDepartmentApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "material/department", id: "LIST" }, { type: "material", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/material/department`,
        method: "DELETE",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          materialId: queryArg.materialId,
        },
      }),
    }),
    getApiV1MaterialDepartment: build.query<
      GetApiV1MaterialDepartmentApiResponse,
      GetApiV1MaterialDepartmentApiArg
    >({
      providesTags: [{ type: "material/department", id: "LIST" }, { type: "material", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/material/department`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
          kind: queryArg.kind,
          materialCategoryId: queryArg.materialCategoryId,
          sortLabel: queryArg.sortLabel,
          sortDirection: queryArg.sortDirection,
          productId: queryArg.productId,
          context: queryArg.context,
        },
      }),
    }),
    getApiV1MaterialDepartmentNotLinked: build.query<
      GetApiV1MaterialDepartmentNotLinkedApiResponse,
      GetApiV1MaterialDepartmentNotLinkedApiArg
    >({
      providesTags: [{ type: "material/department", id: "LIST" }, { type: "material", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/material/department/not-linked`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
          kind: queryArg.kind,
        },
      }),
    }),
    getApiV1MaterialByMaterialIdUom: build.query<
      GetApiV1MaterialByMaterialIdUomApiResponse,
      GetApiV1MaterialByMaterialIdUomApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "material", id: queryArg.materialId }],
      query: (queryArg) => ({
        url: `/api/v1/material/${queryArg.materialId}/uom`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          productId: queryArg.productId,
          context: queryArg.context,
        },
      }),
    }),
    getApiV1MaterialHolding: build.query<
      GetApiV1MaterialHoldingApiResponse,
      GetApiV1MaterialHoldingApiArg
    >({
      providesTags: [{ type: "material/holding", id: "LIST" }, { type: "material", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/material/holding`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          withProcessed: queryArg.withProcessed,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
          kind: queryArg.kind,
        },
      }),
    }),
    postApiV1MaterialBatchesImport: build.mutation<
      PostApiV1MaterialBatchesImportApiResponse,
      PostApiV1MaterialBatchesImportApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "material/batch", id: "LIST" }, { type: "material", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/material/batches/import`,
        method: "POST",
        body: queryArg.body,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1MaterialBatchesExpired: build.query<
      GetApiV1MaterialBatchesExpiredApiResponse,
      GetApiV1MaterialBatchesExpiredApiArg
    >({
      providesTags: [{ type: "material/batch", id: "LIST" }, { type: "material", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/material/batches/expired`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          startDate: queryArg.startDate,
          endDate: queryArg.endDate,
          warehouseIds: queryArg.warehouseIds,
          materialKind: queryArg.materialKind,
          pageSize: queryArg.pageSize,
          page: queryArg.page,
          sortLabel: queryArg.sortLabel,
          sortDirection: queryArg.sortDirection,
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    getApiV1MaterialBatchesAboutToExpire: build.query<
      GetApiV1MaterialBatchesAboutToExpireApiResponse,
      GetApiV1MaterialBatchesAboutToExpireApiArg
    >({
      providesTags: [{ type: "material/batch", id: "LIST" }, { type: "material", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/material/batches/about-to-expire`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          startDate: queryArg.startDate,
          endDate: queryArg.endDate,
          warehouseIds: queryArg.warehouseIds,
          materialKind: queryArg.materialKind,
          pageSize: queryArg.pageSize,
          page: queryArg.page,
          sortLabel: queryArg.sortLabel,
          sortDirection: queryArg.sortDirection,
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    getApiV1MaterialMaterialSpecsNotLinked: build.query<
      GetApiV1MaterialMaterialSpecsNotLinkedApiResponse,
      GetApiV1MaterialMaterialSpecsNotLinkedApiArg
    >({
      providesTags: [{ type: "material/material-spec", id: "LIST" }, { type: "material", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/material/material-specs/not-linked`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          materialKind: queryArg.materialKind,
        },
      }),
    }),
    getApiV1MaterialRejects: build.query<
      GetApiV1MaterialRejectsApiResponse,
      GetApiV1MaterialRejectsApiArg
    >({
      providesTags: [{ type: "material/reject", id: "LIST" }, { type: "material", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/material/rejects`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
          materialKind: queryArg.materialKind,
        },
      }),
    }),
    getApiV1MaterialByMaterialIdShelf: build.query<
      GetApiV1MaterialByMaterialIdShelfApiResponse,
      GetApiV1MaterialByMaterialIdShelfApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "material", id: queryArg.materialId }],
      query: (queryArg) => ({
        url: `/api/v1/material/${queryArg.materialId}/shelf`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          departmentId: queryArg.departmentId,
          onlyAboutToExpire: queryArg.onlyAboutToExpire,
        },
      }),
    }),
    getApiV1MaterialShelf: build.query<
      GetApiV1MaterialShelfApiResponse,
      GetApiV1MaterialShelfApiArg
    >({
      providesTags: [{ type: "material/shelf", id: "LIST" }, { type: "material", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/material/shelf`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    postApiV1MaterialDistributeMaterialMoveBatch: build.mutation<
      PostApiV1MaterialDistributeMaterialMoveBatchApiResponse,
      PostApiV1MaterialDistributeMaterialMoveBatchApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "material/distribute-material", id: "LIST" }, { type: "material", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/material/distribute-material/move-batch`,
        method: "POST",
        body: queryArg.domainEntitiesMaterialsBatchSupplyMaterialBatchFromHMaterialDistribute,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1MaterialByMaterialIdReserved: build.query<
      GetApiV1MaterialByMaterialIdReservedApiResponse,
      GetApiV1MaterialByMaterialIdReservedApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "material", id: queryArg.materialId }],
      query: (queryArg) => ({
        url: `/api/v1/material/${queryArg.materialId}/reserved`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          departmentId: queryArg.departmentId,
        },
      }),
    }),
    getApiV1MaterialDownloadStock: build.query<
      GetApiV1MaterialDownloadStockApiResponse,
      GetApiV1MaterialDownloadStockApiArg
    >({
      providesTags: [{ type: "material/download", id: "LIST" }, { type: "material", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/material/download/stock`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          departmentId: queryArg.departmentId,
          kind: queryArg.kind,
        },
      }),
    }),
    getApiV1MaterialBatchesDistinctByWarehouseId: build.query<
      GetApiV1MaterialBatchesDistinctByWarehouseIdApiResponse,
      GetApiV1MaterialBatchesDistinctByWarehouseIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "material/batch", id: queryArg.warehouseId }],
      query: (queryArg) => ({
        url: `/api/v1/material/batches/distinct/${queryArg.warehouseId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          materialId: queryArg.materialId,
          materialKind: queryArg.materialKind,
          departmentId: queryArg.departmentId,
        },
      }),
    }),
    getApiV1MaterialBatchesDepartments: build.query<
      GetApiV1MaterialBatchesDepartmentsApiResponse,
      GetApiV1MaterialBatchesDepartmentsApiArg
    >({
      providesTags: [{ type: "material/batch", id: "LIST" }, { type: "material", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/material/batches/departments`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          departmentId: queryArg.departmentId,
          kind: queryArg.kind,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    getApiV1MaterialDiagnosticsInconsistencies: build.query<
      GetApiV1MaterialDiagnosticsInconsistenciesApiResponse,
      GetApiV1MaterialDiagnosticsInconsistenciesApiArg
    >({
      providesTags: [{ type: "material/diagnostic", id: "LIST" }, { type: "material", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/material/diagnostics/inconsistencies`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1MaterialByMaterialIdPurchaseUnits: build.query<
      GetApiV1MaterialByMaterialIdPurchaseUnitsApiResponse,
      GetApiV1MaterialByMaterialIdPurchaseUnitsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "material", id: queryArg.materialId }],
      query: (queryArg) => ({
        url: `/api/v1/material/${queryArg.materialId}/purchase-units`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1StockMigrations: build.mutation<
      PostApiV1StockMigrationsApiResponse,
      PostApiV1StockMigrationsApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "stock-migration", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/stock-migrations`,
        method: "POST",
        body: queryArg.body,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          departmentId: queryArg.departmentId,
          massUnit: queryArg.massUnit,
          volumeUnit: queryArg.volumeUnit,
        },
      }),
    }),
    getApiV1StockMigrations: build.query<
      GetApiV1StockMigrationsApiResponse,
      GetApiV1StockMigrationsApiArg
    >({
      providesTags: [{ type: "stock-migration", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/stock-migrations`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          departmentId: queryArg.departmentId,
        },
      }),
    }),
    getApiV1StockMigrationsById: build.query<
      GetApiV1StockMigrationsByIdApiResponse,
      GetApiV1StockMigrationsByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "stock-migration", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/stock-migrations/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    deleteApiV1StockMigrationsById: build.mutation<
      DeleteApiV1StockMigrationsByIdApiResponse,
      DeleteApiV1StockMigrationsByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "stock-migration", id: "LIST" }, { type: "stock-migration", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/stock-migrations/${queryArg.id}`,
        method: "DELETE",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1StockMigrationsByIdLines: build.query<
      GetApiV1StockMigrationsByIdLinesApiResponse,
      GetApiV1StockMigrationsByIdLinesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "stock-migration", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/stock-migrations/${queryArg.id}/lines`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          search: queryArg.search,
          sheet: queryArg.sheet,
          status: queryArg.status,
        },
      }),
    }),
    putApiV1StockMigrationsByIdLines: build.mutation<
      PutApiV1StockMigrationsByIdLinesApiResponse,
      PutApiV1StockMigrationsByIdLinesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "stock-migration", id: "LIST" }, { type: "stock-migration", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/stock-migrations/${queryArg.id}/lines`,
        method: "PUT",
        body: queryArg.domainEntitiesMaterialsStockMigrationsBulkUpdateStockMigrationLinesRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1StockMigrationsByIdLinesAndLineId: build.mutation<
      PutApiV1StockMigrationsByIdLinesAndLineIdApiResponse,
      PutApiV1StockMigrationsByIdLinesAndLineIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "stock-migration", id: "LIST" }, { type: "stock-migration", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/stock-migrations/${queryArg.id}/lines/${queryArg.lineId}`,
        method: "PUT",
        body: queryArg.domainEntitiesMaterialsStockMigrationsUpdateStockMigrationLineRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1StockMigrationsByIdUnits: build.mutation<
      PutApiV1StockMigrationsByIdUnitsApiResponse,
      PutApiV1StockMigrationsByIdUnitsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "stock-migration", id: "LIST" }, { type: "stock-migration", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/stock-migrations/${queryArg.id}/units`,
        method: "PUT",
        body: queryArg.domainEntitiesMaterialsStockMigrationsUpdateStockMigrationUnitsRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1StockMigrationsByIdRecheck: build.mutation<
      PostApiV1StockMigrationsByIdRecheckApiResponse,
      PostApiV1StockMigrationsByIdRecheckApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "stock-migration", id: "LIST" }, { type: "stock-migration", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/stock-migrations/${queryArg.id}/recheck`,
        method: "POST",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1StockMigrationsByIdComparison: build.query<
      GetApiV1StockMigrationsByIdComparisonApiResponse,
      GetApiV1StockMigrationsByIdComparisonApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "stock-migration", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/stock-migrations/${queryArg.id}/comparison`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1StockMigrationsByIdApprove: build.mutation<
      PostApiV1StockMigrationsByIdApproveApiResponse,
      PostApiV1StockMigrationsByIdApproveApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "stock-migration", id: "LIST" }, { type: "stock-migration", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/stock-migrations/${queryArg.id}/approve`,
        method: "POST",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1MaterialBatchByBatchIdMigrationRetestDate: build.mutation<
      PutApiV1MaterialBatchByBatchIdMigrationRetestDateApiResponse,
      PutApiV1MaterialBatchByBatchIdMigrationRetestDateApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "material/batch", id: "LIST" }, { type: "material", id: "LIST" }, { type: "material/batch", id: queryArg.batchId }]),
      query: (queryArg) => ({
        url: `/api/v1/material/batch/${queryArg.batchId}/migration-retest-date`,
        method: "PUT",
        body: queryArg.domainEntitiesMaterialsBatchUpdateMigrationRetestDate,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1StockMigrationsTopUpsUpload: build.mutation<
      PostApiV1StockMigrationsTopUpsUploadApiResponse,
      PostApiV1StockMigrationsTopUpsUploadApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "stock-migration/top-up", id: "LIST" }, { type: "stock-migration", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/stock-migrations/top-ups/upload`,
        method: "POST",
        body: queryArg.body,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          departmentId: queryArg.departmentId,
          reason: queryArg.reason,
          massUnit: queryArg.massUnit,
          volumeUnit: queryArg.volumeUnit,
        },
      }),
    }),
    postApiV1StockMigrationsTopUps: build.mutation<
      PostApiV1StockMigrationsTopUpsApiResponse,
      PostApiV1StockMigrationsTopUpsApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "stock-migration/top-up", id: "LIST" }, { type: "stock-migration", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/stock-migrations/top-ups`,
        method: "POST",
        body: queryArg.domainEntitiesMaterialsStockMigrationsCreateStockTopUpRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1MaterialBatchesStockReport: build.query<
      GetApiV1MaterialBatchesStockReportApiResponse,
      GetApiV1MaterialBatchesStockReportApiArg
    >({
      providesTags: [{ type: "material/batch", id: "LIST" }, { type: "material", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/material/batches/stock-report`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          departmentId: queryArg.departmentId,
          materialKind: queryArg.materialKind,
          expiredOnly: queryArg.expiredOnly,
        },
      }),
    }),
    getWhitePlaceboWorkspace: build.query<
      GetWhitePlaceboWorkspaceApiResponse,
      GetWhitePlaceboWorkspaceApiArg
    >({
      providesTags: [{ type: "white-placebo/workspace", id: "LIST" }, { type: "white-placebo", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/white-placebo/workspace`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    saveWhitePlaceboRecipe: build.mutation<
      SaveWhitePlaceboRecipeApiResponse,
      SaveWhitePlaceboRecipeApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "white-placebo/recipe", id: "LIST" }, { type: "white-placebo", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/white-placebo/recipe`,
        method: "PUT",
        body: queryArg.domainEntitiesMaterialsWhitePlaceboSaveWhitePlaceboRecipe,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    listWhitePlaceboPreparations: build.query<
      ListWhitePlaceboPreparationsApiResponse,
      ListWhitePlaceboPreparationsApiArg
    >({
      providesTags: [{ type: "white-placebo", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/white-placebo`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          search: queryArg.search,
        },
      }),
    }),
    createWhitePlaceboPreparation: build.mutation<
      CreateWhitePlaceboPreparationApiResponse,
      CreateWhitePlaceboPreparationApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "white-placebo", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/white-placebo`,
        method: "POST",
        body: queryArg.domainEntitiesMaterialsWhitePlaceboCreateWhitePlaceboPreparation,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getWhitePlaceboPreparation: build.query<
      GetWhitePlaceboPreparationApiResponse,
      GetWhitePlaceboPreparationApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "white-placebo", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/white-placebo/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    issueWhitePlaceboIngredients: build.mutation<
      IssueWhitePlaceboIngredientsApiResponse,
      IssueWhitePlaceboIngredientsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "white-placebo", id: "LIST" }, { type: "white-placebo", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/white-placebo/${queryArg.id}/issue`,
        method: "POST",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    recordWhitePlaceboOutput: build.mutation<
      RecordWhitePlaceboOutputApiResponse,
      RecordWhitePlaceboOutputApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "white-placebo", id: "LIST" }, { type: "white-placebo", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/white-placebo/${queryArg.id}/output`,
        method: "POST",
        body: queryArg.domainEntitiesMaterialsWhitePlaceboRecordWhitePlaceboOutput,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    previewStockMigrationMaterialLinks: build.query<
      PreviewStockMigrationMaterialLinksApiResponse,
      PreviewStockMigrationMaterialLinksApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "stock-migration", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/stock-migrations/${queryArg.id}/material-links/${queryArg.kind}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    createStockMigrationMaterialLinks: build.mutation<
      CreateStockMigrationMaterialLinksApiResponse,
      CreateStockMigrationMaterialLinksApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "stock-migration", id: "LIST" }, { type: "stock-migration", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/stock-migrations/${queryArg.id}/material-links/${queryArg.kind}`,
        method: "POST",
        body: queryArg.domainEntitiesMaterialsStockMigrationsCreateStockMigrationMaterialLinksRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1MaterialBatchByBatchIdMigrationDetails: build.mutation<
      PutApiV1MaterialBatchByBatchIdMigrationDetailsApiResponse,
      PutApiV1MaterialBatchByBatchIdMigrationDetailsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "material/batch", id: "LIST" }, { type: "material", id: "LIST" }, { type: "material/batch", id: queryArg.batchId }]),
      query: (queryArg) => ({
        url: `/api/v1/material/batch/${queryArg.batchId}/migration-details`,
        method: "PUT",
        body: queryArg.domainEntitiesMaterialsBatchUpdateMigrationBatchDetails,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    previewRawUnstartReservations: build.query<
      PreviewRawUnstartReservationsApiResponse,
      PreviewRawUnstartReservationsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "unstart-reservation", id: queryArg.materialId }],
      query: (queryArg) => ({
        url: `/api/v1/unstart-reservations/${queryArg.materialId}/raw`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    releaseRawUnstartReservations: build.mutation<
      ReleaseRawUnstartReservationsApiResponse,
      ReleaseRawUnstartReservationsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "unstart-reservation", id: "LIST" }, { type: "unstart-reservation", id: queryArg.materialId }]),
      query: (queryArg) => ({
        url: `/api/v1/unstart-reservations/${queryArg.materialId}/raw`,
        method: "POST",
        body: queryArg.domainEntitiesProductsProductionReleaseUnstartReservationsRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    previewPackagingUnstartReservations: build.query<
      PreviewPackagingUnstartReservationsApiResponse,
      PreviewPackagingUnstartReservationsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "unstart-reservation", id: queryArg.materialId }],
      query: (queryArg) => ({
        url: `/api/v1/unstart-reservations/${queryArg.materialId}/packaging`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    releasePackagingUnstartReservations: build.mutation<
      ReleasePackagingUnstartReservationsApiResponse,
      ReleasePackagingUnstartReservationsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "unstart-reservation", id: "LIST" }, { type: "unstart-reservation", id: queryArg.materialId }]),
      query: (queryArg) => ({
        url: `/api/v1/unstart-reservations/${queryArg.materialId}/packaging`,
        method: "POST",
        body: queryArg.domainEntitiesProductsProductionReleaseUnstartReservationsRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    clearRawMaterialDensity: build.mutation<
      ClearRawMaterialDensityApiResponse,
      ClearRawMaterialDensityApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "material/raw", id: "LIST" }, { type: "material", id: "LIST" }, { type: "material/raw", id: queryArg.materialId }]),
      query: (queryArg) => ({
        url: `/api/v1/material/raw/${queryArg.materialId}/density`,
        method: "DELETE",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    clearPackagingMaterialDensity: build.mutation<
      ClearPackagingMaterialDensityApiResponse,
      ClearPackagingMaterialDensityApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "material/packaging", id: "LIST" }, { type: "material", id: "LIST" }, { type: "material/packaging", id: queryArg.materialId }]),
      query: (queryArg) => ({
        url: `/api/v1/material/packaging/${queryArg.materialId}/density`,
        method: "DELETE",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getRawMaterialStockTrace: build.query<
      GetRawMaterialStockTraceApiResponse,
      GetRawMaterialStockTraceApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "material-stock-trace/raw", id: queryArg.materialId }],
      query: (queryArg) => ({
        url: `/api/v1/material-stock-trace/raw/${queryArg.materialId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          departmentId: queryArg.departmentId,
          since: queryArg.since,
        },
      }),
    }),
    getPackagingMaterialStockTrace: build.query<
      GetPackagingMaterialStockTraceApiResponse,
      GetPackagingMaterialStockTraceApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "material-stock-trace/packaging", id: queryArg.materialId }],
      query: (queryArg) => ({
        url: `/api/v1/material-stock-trace/packaging/${queryArg.materialId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          departmentId: queryArg.departmentId,
          since: queryArg.since,
        },
      }),
    }),
    getRawMaterialStockTracePrint: build.query<
      GetRawMaterialStockTracePrintApiResponse,
      GetRawMaterialStockTracePrintApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "material-stock-trace/raw", id: queryArg.materialId }],
      query: (queryArg) => ({
        url: `/api/v1/material-stock-trace/raw/${queryArg.materialId}/print`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          departmentId: queryArg.departmentId,
          since: queryArg.since,
        },
      }),
    }),
    getPackagingMaterialStockTracePrint: build.query<
      GetPackagingMaterialStockTracePrintApiResponse,
      GetPackagingMaterialStockTracePrintApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "material-stock-trace/packaging", id: queryArg.materialId }],
      query: (queryArg) => ({
        url: `/api/v1/material-stock-trace/packaging/${queryArg.materialId}/print`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          departmentId: queryArg.departmentId,
          since: queryArg.since,
        },
      }),
    }),
    previewRawMaterialCountingUnit: build.query<
      PreviewRawMaterialCountingUnitApiResponse,
      PreviewRawMaterialCountingUnitApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "material/raw", id: queryArg.materialId }],
      query: (queryArg) => ({
        url: `/api/v1/material/raw/${queryArg.materialId}/counting-unit/preview`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          unitId: queryArg.unitId,
        },
      }),
    }),
    previewPackagingMaterialCountingUnit: build.query<
      PreviewPackagingMaterialCountingUnitApiResponse,
      PreviewPackagingMaterialCountingUnitApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "material/packaging", id: queryArg.materialId }],
      query: (queryArg) => ({
        url: `/api/v1/material/packaging/${queryArg.materialId}/counting-unit/preview`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          unitId: queryArg.unitId,
        },
      }),
    }),
    changeRawMaterialCountingUnit: build.mutation<
      ChangeRawMaterialCountingUnitApiResponse,
      ChangeRawMaterialCountingUnitApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "material/raw", id: "LIST" }, { type: "material", id: "LIST" }, { type: "material/raw", id: queryArg.materialId }]),
      query: (queryArg) => ({
        url: `/api/v1/material/raw/${queryArg.materialId}/counting-unit`,
        method: "POST",
        body: queryArg.domainEntitiesMaterialsChangeMaterialCountingUnit,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    changePackagingMaterialCountingUnit: build.mutation<
      ChangePackagingMaterialCountingUnitApiResponse,
      ChangePackagingMaterialCountingUnitApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "material/packaging", id: "LIST" }, { type: "material", id: "LIST" }, { type: "material/packaging", id: queryArg.materialId }]),
      query: (queryArg) => ({
        url: `/api/v1/material/packaging/${queryArg.materialId}/counting-unit`,
        method: "POST",
        body: queryArg.domainEntitiesMaterialsChangeMaterialCountingUnit,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
  }),
  overrideExisting: false,
});
export { injectedRtkApi as materialsApi };
export type PostApiV1BomApiResponse = /** status 201 Created */ string;
export type PostApiV1BomApiArg = {
  context?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  /** The CreateBillOfMaterialRequest object. */
  domainEntitiesBillOfMaterialsRequestCreateBillOfMaterialRequest: DomainEntitiesBillOfMaterialsRequestCreateBillOfMaterialRequest;
};
export type PutApiV1BomByBillOfMaterialIdApiResponse = void;
export type PutApiV1BomByBillOfMaterialIdApiArg = {
  /** The ID of the Bill of Material to be updated. */
  billOfMaterialId: string;
  context?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  /** The CreateProductBillOfMaterialRequest object containing updated data. */
  domainEntitiesProductsCreateProductBillOfMaterialRequest: DomainEntitiesProductsCreateProductBillOfMaterialRequest;
};
export type DeleteApiV1BomByBillOfMaterialIdApiResponse = void;
export type DeleteApiV1BomByBillOfMaterialIdApiArg = {
  /** The ID of the Bill of Material to be deleted. */
  billOfMaterialId: string;
  context?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1MaterialApiResponse = /** status 200 OK */ string;
export type PostApiV1MaterialApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  /** The CreateMaterialRequest object. */
  domainEntitiesMaterialsCreateMaterialRequest: DomainEntitiesMaterialsCreateMaterialRequest;
};
export type GetApiV1MaterialApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsMaterialDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1MaterialApiArg = {
  /** The kind of material being requested */
  kind?: DomainEntitiesMaterialsMaterialKind;
  /** The current page number. */
  page?: number;
  /** The number of items per page. */
  pageSize?: number;
  /** Search query for filtering results. */
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  /** Recorded historical state at this UTC instant. Today is capped at the current instant; pre-coverage dates return 409. */
  asOfDate?: string | null;
};
export type GetApiV1MaterialByMaterialIdApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsMaterialDto;
export type GetApiV1MaterialByMaterialIdApiArg = {
  /** The ID of the material. */
  materialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  /** Recorded historical state at this UTC instant. Today is capped at the current instant; pre-coverage dates return 409. */
  asOfDate?: string | null;
};
export type PutApiV1MaterialByMaterialIdApiResponse = void;
export type PutApiV1MaterialByMaterialIdApiArg = {
  /** The ID of the material to be updated. */
  materialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  /** The UpdateMaterialRequest object containing updated material data. */
  domainEntitiesMaterialsCreateMaterialRequest: DomainEntitiesMaterialsCreateMaterialRequest;
};
export type DeleteApiV1MaterialByMaterialIdApiResponse = void;
export type DeleteApiV1MaterialByMaterialIdApiArg = {
  /** The ID of the material to be deleted. */
  materialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1MaterialNotLinkedToArdsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsMaterialDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1MaterialNotLinkedToArdsApiArg = {
  /** The kind of material being requested */
  kind?: DomainEntitiesMaterialsMaterialKind;
  /** The current page number. */
  page?: number;
  /** The number of items per page. */
  pageSize?: number;
  /** Search query for filtering results. */
  searchQuery?: string;
  /** The analysis type the ARD is being created for. */
  analysisType?: DomainEntitiesQualityRoutinesAnalysisType;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1MaterialCategoryApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsMaterialCategoryDto[];
export type GetApiV1MaterialCategoryApiArg = {
  /** The kind of material being requested */
  materialKind?: DomainEntitiesMaterialsMaterialKind;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1MaterialAllApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsMaterialDto[];
export type GetApiV1MaterialAllApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  /** Recorded historical state at this UTC instant. Today is capped at the current instant; pre-coverage dates return 409. */
  asOfDate?: string | null;
};
export type PutApiV1MaterialByMaterialIdReorderLevelApiResponse = void;
export type PutApiV1MaterialByMaterialIdReorderLevelApiArg = {
  /** The ID of the material to be updated. */
  materialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  /** The new ReOrderLevel value. */
  domainEntitiesMaterialsUpdateReOrderLevelRequest: DomainEntitiesMaterialsUpdateReOrderLevelRequest;
};
export type GetApiV1MaterialByMaterialIdStockLevelApiResponse =
  /** status 200 OK */ number;
export type GetApiV1MaterialByMaterialIdStockLevelApiArg = {
  /** The ID of the material. */
  materialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1MaterialByMaterialIdBatchesApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsBatchMaterialBatchDtoRead[];
export type GetApiV1MaterialByMaterialIdBatchesApiArg = {
  /** The ID of the material. */
  materialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1MaterialByMaterialIdInTransitApiResponse =
  /** status 200 OK */ number;
export type GetApiV1MaterialByMaterialIdInTransitApiArg = {
  /** The ID of the material. */
  materialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1MaterialBatchApiResponse = void;
export type PostApiV1MaterialBatchApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  /** The CreateMaterialBatchRequest object. */
  body: DomainEntitiesMaterialsBatchCreateMaterialBatchRequest[];
};
export type GetApiV1MaterialBatchApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsBatchMaterialBatchDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798ERead;
export type GetApiV1MaterialBatchApiArg = {
  /** The current page number. */
  page?: number;
  /** The number of items per page. */
  pageSize?: number;
  /** Search query for filtering results. */
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1MaterialBatchByBatchIdApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsBatchMaterialBatchDtoRead;
export type GetApiV1MaterialBatchByBatchIdApiArg = {
  /** The ID of the material batch. */
  batchId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1MaterialBatchByBatchIdApproveApiResponse = void;
export type PutApiV1MaterialBatchByBatchIdApproveApiArg = {
  batchId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1MaterialByMaterialIdStockAndWarehouseIdApiResponse =
  /** status 200 OK */ number;
export type GetApiV1MaterialByMaterialIdStockAndWarehouseIdApiArg = {
  /** The ID of the material. */
  materialId: string;
  /** The ID of the warehouse. */
  warehouseId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1MaterialByMaterialIdStockAcrossWarehousesApiResponse =
  /** status 200 OK */ DomainEntitiesWarehousesWarehouseStockDto[];
export type GetApiV1MaterialByMaterialIdStockAcrossWarehousesApiArg = {
  /** The id of the material */
  materialId: string;
  uomId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1MaterialByMaterialIdStockPipelineApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsMaterialPipelineStockDto[];
export type GetApiV1MaterialByMaterialIdStockPipelineApiArg = {
  materialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1MaterialByMaterialIdDepartmentStockAndQuantityApiResponse =
  /** status 200 OK */ DomainEntitiesDepartmentsDepartmentDto[];
export type GetApiV1MaterialByMaterialIdDepartmentStockAndQuantityApiArg = {
  /** The id of the material */
  materialId: string;
  /** The minimum quantity of the stock the department should have. */
  quantity: number;
  /** The unit the quantity is in; defaults to the caller's department unit for the material. Each department's free stock is converted to it with the material's verified density. */
  uomId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1MaterialBatchStatusApiResponse = void;
export type PutApiV1MaterialBatchStatusApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  /** The UpdateBatchStatusRequest object. */
  domainEntitiesMaterialsBatchUpdateBatchStatusRequest: DomainEntitiesMaterialsBatchUpdateBatchStatusRequest;
};
export type PostApiV1MaterialBatchByBatchIdRequestRetestApiResponse = void;
export type PostApiV1MaterialBatchByBatchIdRequestRetestApiArg = {
  batchId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesMaterialsBatchRequestRetestDto: DomainEntitiesMaterialsBatchRequestRetestDto;
};
export type PostApiV1MaterialBatchByBatchIdCompleteRetestApiResponse = void;
export type PostApiV1MaterialBatchByBatchIdCompleteRetestApiArg = {
  batchId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesMaterialsBatchCompleteRetestDto: DomainEntitiesMaterialsBatchCompleteRetestDto;
};
export type PostApiV1MaterialBatchSupplyApiResponse = void;
export type PostApiV1MaterialBatchSupplyApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  /** The SupplyMaterialBatchRequest object. */
  domainEntitiesMaterialsBatchSupplyMaterialBatchRequest: DomainEntitiesMaterialsBatchSupplyMaterialBatchRequest;
};
export type GetApiV1MaterialApprovedMaterialsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsMaterialDetailsDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1MaterialApprovedMaterialsApiArg = {
  /** The kind of material needed. */
  kind?: DomainEntitiesMaterialsMaterialKind;
  /** The current page number. */
  page?: number;
  /** The number of items per page. */
  pageSize?: number;
  /** Search query for filtering results. */
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1MaterialDepartmentApprovedMaterialsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsMaterialDetailsDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1MaterialDepartmentApprovedMaterialsApiArg = {
  /** The warehouse id for filtering results. */
  warehouseId?: string;
  /** The department id for filtering results. */
  departmentId?: string;
  /** The kind of material needed. */
  kind?: DomainEntitiesMaterialsMaterialKind;
  /** The current page number. */
  page?: number;
  /** The number of items per page. */
  pageSize?: number;
  /** Search query for filtering results. */
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1MaterialDepartmentApprovedMaterialsV2ApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsMaterialDetailsDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1MaterialDepartmentApprovedMaterialsV2ApiArg = {
  /** The department id for filtering results. */
  departmentId?: string;
  /** The kind of material needed. */
  kind?: DomainEntitiesMaterialsMaterialKind;
  /** The material category id. */
  materialCategoryId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  /** Recorded historical state at this UTC instant. Today is capped at the current instant; pre-coverage dates return 409. */
  asOfDate?: string | null;
};
export type GetApiV1MaterialByMaterialIdBatchesV2AndDepartmentIdApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesWarehousesShelfMaterialBatchDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798ERead;
export type GetApiV1MaterialByMaterialIdBatchesV2AndDepartmentIdApiArg = {
  /** The ID of the material. */
  materialId: string;
  departmentId: string;
  /** The current page number. */
  page?: number;
  /** The number of items per page. */
  pageSize?: number;
  /** Search material */
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1MaterialByMaterialIdStockWarehousesApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsBatchMaterialStockByWarehouseDto[];
export type GetApiV1MaterialByMaterialIdStockWarehousesApiArg = {
  /** The ID of the material. */
  materialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1MaterialByMaterialIdStockDepartmentsApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsBatchMaterialStockByDepartmentDto[];
export type GetApiV1MaterialByMaterialIdStockDepartmentsApiArg = {
  /** The ID of the material. */
  materialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1MaterialDepartmentApiResponse = void;
export type PostApiV1MaterialDepartmentApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  /** The list of material departments to create. */
  body: DomainEntitiesMaterialsCreateMaterialDepartment[];
};
export type DeleteApiV1MaterialDepartmentApiResponse = void;
export type DeleteApiV1MaterialDepartmentApiArg = {
  /** The material you want to unlink from your department */
  materialId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1MaterialDepartmentApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsMaterialDepartmentWithWarehouseStockDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1MaterialDepartmentApiArg = {
  /** The current page number. */
  page?: number;
  /** The number of items per page. */
  pageSize?: number;
  /** Search query for filtering results. */
  searchQuery?: string;
  /** The material kind to filter */
  kind?: DomainEntitiesMaterialsMaterialKind;
  /** The material category */
  materialCategoryId?: string;
  /** The label to which to sort by. Options are 'materialcode' 'categoryname'
                and 'materialname' " */
  sortLabel?: string;
  /** The direction to sort the results. 1 for Ascending, 2 for Descending */
  sortDirection?: SharedSortDirection;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  productId?: string;
  context?: string;
};
export type GetApiV1MaterialDepartmentNotLinkedApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsMaterialWithWarehouseStockDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1MaterialDepartmentNotLinkedApiArg = {
  /** The current page number. */
  page?: number;
  /** The number of items per page. */
  pageSize?: number;
  /** Search material */
  searchQuery?: string;
  /** The material kind to filter */
  kind?: DomainEntitiesMaterialsMaterialKind;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1MaterialByMaterialIdUomApiResponse =
  /** status 200 OK */ DomainEntitiesBaseUnitOfMeasureDto[];
export type GetApiV1MaterialByMaterialIdUomApiArg = {
  /** The material Id for which you need the uom */
  materialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  productId?: string;
  context?: string;
};
export type GetApiV1MaterialHoldingApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsHoldingMaterialTransferDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798ERead;
export type GetApiV1MaterialHoldingApiArg = {
  /** Filter to include transferred holding materials */
  withProcessed?: boolean;
  /** The current page number. */
  page?: number;
  /** The number of items per page. */
  pageSize?: number;
  /** Search query for filtering results. */
  searchQuery?: string;
  /** The material kind you want */
  kind?: DomainEntitiesMaterialsMaterialKind;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1MaterialBatchesImportApiResponse = void;
export type PostApiV1MaterialBatchesImportApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  body: {
    file?: Blob;
  };
};
export type GetApiV1MaterialBatchesExpiredApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsBatchMaterialBatchDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798ERead;
export type GetApiV1MaterialBatchesExpiredApiArg = {
  startDate?: string;
  endDate?: string;
  warehouseIds?: string[];
  materialKind?: DomainEntitiesMaterialsMaterialKind;
  pageSize?: number;
  page?: number;
  sortLabel?: string;
  sortDirection?: SharedSortDirection;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  searchQuery?: string;
};
export type GetApiV1MaterialBatchesAboutToExpireApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsBatchMaterialBatchDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798ERead;
export type GetApiV1MaterialBatchesAboutToExpireApiArg = {
  startDate?: string;
  endDate?: string;
  warehouseIds?: string[];
  materialKind?: DomainEntitiesMaterialsMaterialKind;
  pageSize?: number;
  page?: number;
  sortLabel?: string;
  sortDirection?: SharedSortDirection;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  searchQuery?: string;
};
export type GetApiV1MaterialMaterialSpecsNotLinkedApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsMaterialDto[];
export type GetApiV1MaterialMaterialSpecsNotLinkedApiArg = {
  materialKind?: DomainEntitiesMaterialsMaterialKind;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1MaterialRejectsApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsMaterialDto[];
export type GetApiV1MaterialRejectsApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  materialKind?: DomainEntitiesMaterialsMaterialKind;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1MaterialByMaterialIdShelfApiResponse =
  /** status 200 OK */ DomainEntitiesWarehousesShelfMaterialBatchDtoRead[];
export type GetApiV1MaterialByMaterialIdShelfApiArg = {
  /** The ID of the material. */
  materialId: string;
  /** Optional department Id */
  departmentId?: string;
  /** Flag to include if only about to expire */
  onlyAboutToExpire?: boolean;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1MaterialShelfApiResponse =
  /** status 200 OK */ DomainEntitiesWarehousesShelfMaterialBatchDtoRead[];
export type GetApiV1MaterialShelfApiArg = {
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1MaterialDistributeMaterialMoveBatchApiResponse = void;
export type PostApiV1MaterialDistributeMaterialMoveBatchApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  /** The request containing batch supply details. */
  domainEntitiesMaterialsBatchSupplyMaterialBatchFromHMaterialDistribute: DomainEntitiesMaterialsBatchSupplyMaterialBatchFromHMaterialDistribute;
};
export type GetApiV1MaterialByMaterialIdReservedApiResponse =
  /** status 200 OK */ DomainEntitiesReportsWarehouseReservedMaterialReportDto[];
export type GetApiV1MaterialByMaterialIdReservedApiArg = {
  materialId: string;
  departmentId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1MaterialDownloadStockApiResponse =
  /** status 200 OK */ string;
export type GetApiV1MaterialDownloadStockApiArg = {
  departmentId?: string;
  kind?: DomainEntitiesMaterialsMaterialKind;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1MaterialBatchesDistinctByWarehouseIdApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsBatchMaterialBatchCountDto;
export type GetApiV1MaterialBatchesDistinctByWarehouseIdApiArg = {
  /** The warehouse Id. */
  warehouseId: string;
  materialId?: string;
  materialKind?: DomainEntitiesMaterialsMaterialKind;
  departmentId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1MaterialBatchesDepartmentsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsMaterialBatchDepartmentDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798ERead;
export type GetApiV1MaterialBatchesDepartmentsApiArg = {
  /** The department id for filtering results. */
  departmentId?: string;
  /** The kind of material needed. */
  kind?: DomainEntitiesMaterialsMaterialKind;
  /** The current page number. */
  page?: number;
  /** The number of items per page. */
  pageSize?: number;
  /** Search query for filtering results. */
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1MaterialDiagnosticsInconsistenciesApiResponse =
  /** status 200 OK */ SharedBatchInconsistencyReportRead[];
export type GetApiV1MaterialDiagnosticsInconsistenciesApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1MaterialByMaterialIdPurchaseUnitsApiResponse =
  /** status 200 OK */ DomainEntitiesBaseUnitOfMeasureDto[];
export type GetApiV1MaterialByMaterialIdPurchaseUnitsApiArg = {
  materialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1StockMigrationsApiResponse = /** status 200 OK */ string;
export type PostApiV1StockMigrationsApiArg = {
  /** The department whose stores the stock belongs to. */
  departmentId?: string;
  /** The unit the sheet's weights are written in: kg, g or mg. */
  massUnit?: string;
  /** The unit the sheet's liquids are written in: L or ml. */
  volumeUnit?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  body: {
    file?: Blob;
  };
};
export type GetApiV1StockMigrationsApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsStockMigrationsStockMigrationDto[];
export type GetApiV1StockMigrationsApiArg = {
  departmentId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1StockMigrationsByIdApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsStockMigrationsStockMigrationDto;
export type GetApiV1StockMigrationsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type DeleteApiV1StockMigrationsByIdApiResponse = void;
export type DeleteApiV1StockMigrationsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1StockMigrationsByIdLinesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsStockMigrationsStockMigrationLineDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1StockMigrationsByIdLinesApiArg = {
  id: string;
  page?: number;
  pageSize?: number;
  search?: string;
  sheet?: string;
  status?: DomainEntitiesMaterialsStockMigrationsStockMigrationLineStatus;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1StockMigrationsByIdLinesApiResponse = void;
export type PutApiV1StockMigrationsByIdLinesApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesMaterialsStockMigrationsBulkUpdateStockMigrationLinesRequest: DomainEntitiesMaterialsStockMigrationsBulkUpdateStockMigrationLinesRequest;
};
export type PutApiV1StockMigrationsByIdLinesAndLineIdApiResponse = void;
export type PutApiV1StockMigrationsByIdLinesAndLineIdApiArg = {
  id: string;
  lineId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesMaterialsStockMigrationsUpdateStockMigrationLineRequest: DomainEntitiesMaterialsStockMigrationsUpdateStockMigrationLineRequest;
};
export type PutApiV1StockMigrationsByIdUnitsApiResponse = void;
export type PutApiV1StockMigrationsByIdUnitsApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesMaterialsStockMigrationsUpdateStockMigrationUnitsRequest: DomainEntitiesMaterialsStockMigrationsUpdateStockMigrationUnitsRequest;
};
export type PostApiV1StockMigrationsByIdRecheckApiResponse = void;
export type PostApiV1StockMigrationsByIdRecheckApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1StockMigrationsByIdComparisonApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsStockMigrationsStockMigrationComparisonDto[];
export type GetApiV1StockMigrationsByIdComparisonApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1StockMigrationsByIdApproveApiResponse = void;
export type PostApiV1StockMigrationsByIdApproveApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1MaterialBatchByBatchIdMigrationRetestDateApiResponse = void;
export type PutApiV1MaterialBatchByBatchIdMigrationRetestDateApiArg = {
  batchId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesMaterialsBatchUpdateMigrationRetestDate: DomainEntitiesMaterialsBatchUpdateMigrationRetestDate;
};
export type PostApiV1StockMigrationsTopUpsUploadApiResponse =
  /** status 200 OK */ string;
export type PostApiV1StockMigrationsTopUpsUploadApiArg = {
  departmentId?: string;
  reason: string;
  massUnit?: string;
  volumeUnit?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  body: {
    file?: Blob;
  };
};
export type PostApiV1StockMigrationsTopUpsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1StockMigrationsTopUpsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesMaterialsStockMigrationsCreateStockTopUpRequest: DomainEntitiesMaterialsStockMigrationsCreateStockTopUpRequest;
};
export type GetApiV1MaterialBatchesStockReportApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsBatchMaterialStockReportDto;
export type GetApiV1MaterialBatchesStockReportApiArg = {
  departmentId?: string;
  materialKind?: DomainEntitiesMaterialsMaterialKind;
  expiredOnly?: boolean;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetWhitePlaceboWorkspaceApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsWhitePlaceboWhitePlaceboWorkspaceDto;
export type GetWhitePlaceboWorkspaceApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type SaveWhitePlaceboRecipeApiResponse = void;
export type SaveWhitePlaceboRecipeApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesMaterialsWhitePlaceboSaveWhitePlaceboRecipe: DomainEntitiesMaterialsWhitePlaceboSaveWhitePlaceboRecipe;
};
export type ListWhitePlaceboPreparationsApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsWhitePlaceboWhitePlaceboPreparationPageDto;
export type ListWhitePlaceboPreparationsApiArg = {
  page?: number;
  pageSize?: number;
  search?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type CreateWhitePlaceboPreparationApiResponse =
  /** status 200 OK */ string;
export type CreateWhitePlaceboPreparationApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesMaterialsWhitePlaceboCreateWhitePlaceboPreparation: DomainEntitiesMaterialsWhitePlaceboCreateWhitePlaceboPreparation;
};
export type GetWhitePlaceboPreparationApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsWhitePlaceboWhitePlaceboPreparationDto;
export type GetWhitePlaceboPreparationApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type IssueWhitePlaceboIngredientsApiResponse = void;
export type IssueWhitePlaceboIngredientsApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type RecordWhitePlaceboOutputApiResponse = void;
export type RecordWhitePlaceboOutputApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesMaterialsWhitePlaceboRecordWhitePlaceboOutput: DomainEntitiesMaterialsWhitePlaceboRecordWhitePlaceboOutput;
};
export type PreviewStockMigrationMaterialLinksApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsStockMigrationsStockMigrationMaterialLinkDto[];
export type PreviewStockMigrationMaterialLinksApiArg = {
  id: string;
  kind: DomainEntitiesMaterialsMaterialKind;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type CreateStockMigrationMaterialLinksApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsStockMigrationsStockMigrationMaterialLinksResult;
export type CreateStockMigrationMaterialLinksApiArg = {
  id: string;
  kind: DomainEntitiesMaterialsMaterialKind;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesMaterialsStockMigrationsCreateStockMigrationMaterialLinksRequest: DomainEntitiesMaterialsStockMigrationsCreateStockMigrationMaterialLinksRequest;
};
export type PutApiV1MaterialBatchByBatchIdMigrationDetailsApiResponse = void;
export type PutApiV1MaterialBatchByBatchIdMigrationDetailsApiArg = {
  batchId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesMaterialsBatchUpdateMigrationBatchDetails: DomainEntitiesMaterialsBatchUpdateMigrationBatchDetails;
};
export type PreviewRawUnstartReservationsApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionUnstartReservationPreviewDto;
export type PreviewRawUnstartReservationsApiArg = {
  materialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type ReleaseRawUnstartReservationsApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionReleaseUnstartReservationsResultDto;
export type ReleaseRawUnstartReservationsApiArg = {
  materialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductsProductionReleaseUnstartReservationsRequest: DomainEntitiesProductsProductionReleaseUnstartReservationsRequest;
};
export type PreviewPackagingUnstartReservationsApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionUnstartReservationPreviewDto;
export type PreviewPackagingUnstartReservationsApiArg = {
  materialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type ReleasePackagingUnstartReservationsApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionReleaseUnstartReservationsResultDto;
export type ReleasePackagingUnstartReservationsApiArg = {
  materialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductsProductionReleaseUnstartReservationsRequest: DomainEntitiesProductsProductionReleaseUnstartReservationsRequest;
};
export type ClearRawMaterialDensityApiResponse = void;
export type ClearRawMaterialDensityApiArg = {
  materialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type ClearPackagingMaterialDensityApiResponse = void;
export type ClearPackagingMaterialDensityApiArg = {
  materialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetRawMaterialStockTraceApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsBatchMaterialStockTraceDto;
export type GetRawMaterialStockTraceApiArg = {
  materialId: string;
  departmentId?: string;
  since?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetPackagingMaterialStockTraceApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsBatchMaterialStockTraceDto;
export type GetPackagingMaterialStockTraceApiArg = {
  materialId: string;
  departmentId?: string;
  since?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetRawMaterialStockTracePrintApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsBatchMaterialStockTraceDto;
export type GetRawMaterialStockTracePrintApiArg = {
  materialId: string;
  departmentId?: string;
  since?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetPackagingMaterialStockTracePrintApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsBatchMaterialStockTraceDto;
export type GetPackagingMaterialStockTracePrintApiArg = {
  materialId: string;
  departmentId?: string;
  since?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PreviewRawMaterialCountingUnitApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsMaterialCountingUnitPreview;
export type PreviewRawMaterialCountingUnitApiArg = {
  materialId: string;
  unitId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PreviewPackagingMaterialCountingUnitApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsMaterialCountingUnitPreview;
export type PreviewPackagingMaterialCountingUnitApiArg = {
  materialId: string;
  unitId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type ChangeRawMaterialCountingUnitApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsMaterialCountingUnitResult;
export type ChangeRawMaterialCountingUnitApiArg = {
  materialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesMaterialsChangeMaterialCountingUnit: DomainEntitiesMaterialsChangeMaterialCountingUnit;
};
export type ChangePackagingMaterialCountingUnitApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsMaterialCountingUnitResult;
export type ChangePackagingMaterialCountingUnitApiArg = {
  materialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesMaterialsChangeMaterialCountingUnit: DomainEntitiesMaterialsChangeMaterialCountingUnit;
};
export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue | undefined };
export type MicrosoftAspNetCoreMvcProblemDetails = {
  type?: string | null;
  title?: string | null;
  status?: number | null;
  detail?: string | null;
  instance?: string | null;
  [key: string]: JsonValue | undefined;
};
export type DomainEntitiesBillOfMaterialsRequestCreateBoMSubstituteRequest = {
  materialId?: string;
  baseQuantity?: number;
  baseUoMId?: string | null;
  prescribedQuantity?: number;
};
export type DomainEntitiesBillOfMaterialsRequestCreateBoMItemsRequest = {
  materialId?: string;
  uoMId?: string | null;
  isSubstitutable?: boolean;
  grade?: string | null;
  casNumber?: string | null;
  baseQuantity?: number;
  baseUoMId?: string | null;
  order?: number;
  prescribedQuantity?: number;
  substituteMaterialIds?: string[] | null;
  useDensityConversion?: boolean;
  substitutes?:
    DomainEntitiesBillOfMaterialsRequestCreateBoMSubstituteRequest[] | null;
};
export type DomainEntitiesBillOfMaterialsRequestCreateBillOfMaterialRequest = {
  productId?: string;
  items?: DomainEntitiesBillOfMaterialsRequestCreateBoMItemsRequest[] | null;
};
export type DomainEntitiesProductsCreateProductBillOfMaterialRequest = {
  componentMaterialId?: string | null;
  componentProductId?: string | null;
  quantity?: number;
  uoMId?: string;
  isSubstitutable?: boolean;
  substituteMaterialIds?: string[] | null;
};
export type DomainEntitiesMaterialsMaterialKind = 0 | 1;
export type DomainEntitiesMaterialsCreateMaterialRequest = {
  code?: string | null;
  name?: string | null;
  pharmacopoeia?: string | null;
  description?: string | null;
  alphabet?: string | null;
  materialCategoryId?: string | null;
  kind?: DomainEntitiesMaterialsMaterialKind;
  reOrderLevel?: number;
};
export type SharedDepartmentType = 0 | 1 | 2;
export type DomainEntitiesProductsDivision = 0 | 1;
export type SharedCollectionItemDto = {
  id?: string | null;
  name?: string | null;
  code?: string | null;
  description?: string | null;
  symbol?: string | null;
  uom?: string | null;
  linkedDepartmentId?: string | null;
  linkedDepartmentName?: string | null;
};
export type DomainEntitiesDepartmentsDepartmentListDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  code?: string | null;
  name?: string | null;
  type?: SharedDepartmentType;
  description?: string | null;
  division?: DomainEntitiesProductsDivision;
  parentDepartment?: SharedCollectionItemDto;
};
export type DomainEntitiesUsersUserDto = {
  id?: string;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  isDisabled?: boolean;
  avatar?: string | null;
  createdAt?: string;
  signature?: string | null;
  department?: DomainEntitiesDepartmentsDepartmentListDto;
};
export type DomainEntitiesMaterialsMaterialCategoryDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  name?: string | null;
  description?: string | null;
  materialKind?: DomainEntitiesMaterialsMaterialKind;
};
export type DomainEntitiesMaterialSpecificationsMaterialSpecificationReducedDto =
  {
    id?: string;
    specificationNumber?: string | null;
  };
export type DomainEntitiesCountriesCountryDto = {
  id?: string;
  name?: string | null;
  nationality?: string | null;
  code?: string | null;
};
export type DomainEntitiesCurrenciesCurrencyDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  name?: string | null;
  symbol?: string | null;
  description?: string | null;
  isBaseCurrency?: boolean;
};
export type DomainEntitiesProcurementSuppliersSupplierType = 0 | 1;
export type DomainEntitiesProcurementSuppliersSupplierStatus = 0 | 1 | 2;
export type DomainEntitiesProcurementSuppliersSupplierListDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  name?: string | null;
  email?: string | null;
  address?: string | null;
  contactPerson?: string | null;
  contactNumber?: string | null;
  country?: DomainEntitiesCountriesCountryDto;
  currency?: DomainEntitiesCurrenciesCurrencyDto;
  type?: DomainEntitiesProcurementSuppliersSupplierType;
  status?: DomainEntitiesProcurementSuppliersSupplierStatus;
  approvedAt?: string | null;
  requalificationDueDate?: string | null;
};
export type DomainEntitiesProcurementManufacturersManufacturerListDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  name?: string | null;
  address?: string | null;
  email?: string | null;
  approvedAt?: string | null;
  validityDate?: string | null;
  country?: DomainEntitiesCountriesCountryDto;
};
export type DomainEntitiesMaterialsMaterialDto = {
  id?: string;
  code?: string | null;
  pharmacopoeia?: string | null;
  name?: string | null;
  description?: string | null;
  alphabet?: string | null;
  kind?: DomainEntitiesMaterialsMaterialKind;
  isUnlimited?: boolean;
  materialCategory?: DomainEntitiesMaterialsMaterialCategoryDto;
  specification?: DomainEntitiesMaterialSpecificationsMaterialSpecificationReducedDto;
  totalStock?: number;
  reservedStock?: number;
  suppliers?: DomainEntitiesProcurementSuppliersSupplierListDto[] | null;
  manufacturers?:
    DomainEntitiesProcurementManufacturersManufacturerListDto[] | null;
  isWhitePlacebo?: boolean;
  densityGramsPerMilliliter?: number | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsMaterialDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesMaterialsMaterialDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesQualityRoutinesAnalysisType = 0 | 1;
export type DomainEntitiesMaterialsUpdateReOrderLevelRequest = {
  reOrderLevel?: number;
};
export type DomainEntitiesShipmentsShipmentInvoiceKind = 0 | 1;
export type DomainEntitiesShipmentsShipmentInvoiceListDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  code?: string | null;
  supplier?: DomainEntitiesProcurementSuppliersSupplierListDto;
  totalCost?: number;
  currency?: DomainEntitiesCurrenciesCurrencyDto;
  paidAt?: string | null;
  dueDate?: string | null;
  amountPaid?: number;
  outstandingBalance?: number;
  isUsed?: boolean;
  kind?: DomainEntitiesShipmentsShipmentInvoiceKind;
};
export type DomainEntitiesBaseUnitOfMeasureType = 0 | 1 | 2 | 3;
export type DomainEntitiesBaseUnitOfMeasureCategory = 0 | 1 | 2 | 3 | 4;
export type DomainEntitiesBaseUnitOfMeasureDto = {
  id?: string;
  name?: string | null;
  symbol?: string | null;
  description?: string | null;
  isScalable?: boolean;
  isRawMaterial?: boolean;
  type?: DomainEntitiesBaseUnitOfMeasureType;
  category?: DomainEntitiesBaseUnitOfMeasureCategory;
  createdAt?: string;
};
export type DomainEntitiesShipmentsShipmentInvoiceItemDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  material?: DomainEntitiesMaterialsMaterialDto;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  manufacturer?: SharedCollectionItemDto;
  purchaseOrder?: SharedCollectionItemDto;
  expectedQuantity?: number;
  receivedQuantity?: number;
  price?: number;
  priceUoM?: string | null;
  totalCost?: number;
  currency?: DomainEntitiesCurrenciesCurrencyDto;
  reason?: string | null;
  fulfillsDiscrepancyItemId?: string | null;
};
export type DomainEntitiesProcurementDistributionMaterialItemDistributionDto = {
  shipmentInvoiceItem?: DomainEntitiesShipmentsShipmentInvoiceItemDto;
  quantity?: number;
};
export type DomainEntitiesWarehousesDistributedRequisitionMaterialStatus =
  0 | 1 | 2 | 3 | 4;
export type DomainEntitiesBasePackageStyleDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  name?: string | null;
  description?: string | null;
};
export type DomainEntitiesMaterialsBatchBatchStatus =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export type DomainEntitiesMaterialsBatchSrDto = {
  srNumber?: string | null;
  grossWeight?: number;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
};
export type DomainEntitiesMaterialsBatchDistributedMaterialBatchDto = {
  id?: string;
  material?: SharedCollectionItemDto;
  code?: string | null;
  batchNumber?: string | null;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  numberOfContainers?: number;
  containerPackageStyle?: DomainEntitiesBasePackageStyleDto;
  quantityPerContainer?: number;
  status?: DomainEntitiesMaterialsBatchBatchStatus;
  dateReceived?: string;
  dateApproved?: string | null;
  quantityAssigned?: number;
  quantityUnassigned?: number;
  totalQuantity?: number;
  consumedQuantity?: number;
  remainingQuantity?: number;
  expiryDate?: string | null;
  manufacturingDate?: string | null;
  retestDate?: string | null;
  quantityDistributed?: number;
  sampleWeights?: DomainEntitiesMaterialsBatchSrDto[] | null;
  reservedQuantity?: number;
  effectiveExpiryDate?: string | null;
};
export type DomainEntitiesChecklistsDistributedChecklistDto = {
  materialBatches?:
    DomainEntitiesMaterialsBatchDistributedMaterialBatchDto[] | null;
};
export type DomainEntitiesRequisitionsRequestStatus = 0 | 1 | 2 | 3 | 4;
export type DomainEntitiesRequisitionsRequisitionItemListDto = {
  id?: string;
  material?: SharedCollectionItemDto;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  quantity?: number;
  quantityReceived?: number;
  status?: DomainEntitiesRequisitionsRequestStatus;
};
export type DomainEntitiesWarehousesWarehouseType = 0 | 1 | 2 | 3;
export type DomainEntitiesWarehousesWarehouseWithoutLocationDto = {
  id?: string;
  name?: string | null;
  description?: string | null;
  type?: DomainEntitiesWarehousesWarehouseType;
};
export type DomainEntitiesWarehousesDistributedRequisitionItemDto = {
  id?: string;
  requisitionItem?: DomainEntitiesRequisitionsRequisitionItemListDto;
  uom?: DomainEntitiesBaseUnitOfMeasureDto;
  warehouse?: DomainEntitiesWarehousesWarehouseWithoutLocationDto;
  quantity?: number;
  quantityDistributed?: number;
};
export type DomainEntitiesWarehousesDistributedRequisitionItemDtoRead = {
  id?: string;
  requisitionItem?: DomainEntitiesRequisitionsRequisitionItemListDto;
  uom?: DomainEntitiesBaseUnitOfMeasureDto;
  warehouse?: DomainEntitiesWarehousesWarehouseWithoutLocationDto;
  quantity?: number;
  quantityDistributed?: number;
  fullyDistributed?: boolean;
};
export type DomainEntitiesWarehousesDistributedRequisitionMaterialDto = {
  id?: string;
  material?: DomainEntitiesMaterialsMaterialDto;
  shipmentInvoice?: DomainEntitiesShipmentsShipmentInvoiceListDto;
  quantity?: number;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  arrivedAt?: string | null;
  checkedAt?: string | null;
  distributedAt?: string | null;
  grnGeneratedAt?: string | null;
  materialItemDistributions?:
    DomainEntitiesProcurementDistributionMaterialItemDistributionDto[] | null;
  status?: DomainEntitiesWarehousesDistributedRequisitionMaterialStatus;
  checklists?: DomainEntitiesChecklistsDistributedChecklistDto[] | null;
  distributedRequisitionItems?:
    DomainEntitiesWarehousesDistributedRequisitionItemDto[] | null;
  department?: DomainEntitiesDepartmentsDepartmentListDto;
};
export type DomainEntitiesWarehousesDistributedRequisitionMaterialDtoRead = {
  id?: string;
  material?: DomainEntitiesMaterialsMaterialDto;
  shipmentInvoice?: DomainEntitiesShipmentsShipmentInvoiceListDto;
  quantity?: number;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  arrivedAt?: string | null;
  checkedAt?: string | null;
  distributedAt?: string | null;
  grnGeneratedAt?: string | null;
  materialItemDistributions?:
    DomainEntitiesProcurementDistributionMaterialItemDistributionDto[] | null;
  status?: DomainEntitiesWarehousesDistributedRequisitionMaterialStatus;
  checklists?: DomainEntitiesChecklistsDistributedChecklistDto[] | null;
  distributedRequisitionItems?:
    DomainEntitiesWarehousesDistributedRequisitionItemDtoRead[] | null;
  department?: DomainEntitiesDepartmentsDepartmentListDto;
};
export type DomainEntitiesProcurementManufacturersQuantityType = 0 | 1 | 2;
export type DomainEntitiesProcurementManufacturersQuantityPerPackOption = {
  type?: DomainEntitiesProcurementManufacturersQuantityType;
  min?: number | null;
  max?: number | null;
  values?: number[] | null;
};
export type DomainEntitiesProcurementManufacturersManufacturerMaterialDto = {
  material?: DomainEntitiesMaterialsMaterialDto;
  quantityType?: DomainEntitiesProcurementManufacturersQuantityType;
  quantityPerPackOption?: DomainEntitiesProcurementManufacturersQuantityPerPackOption;
};
export type DomainEntitiesProcurementManufacturersManufacturerDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  name?: string | null;
  address?: string | null;
  email?: string | null;
  approvedAt?: string | null;
  validityDate?: string | null;
  country?: DomainEntitiesCountriesCountryDto;
  materials?:
    DomainEntitiesProcurementManufacturersManufacturerMaterialDto[] | null;
};
export type DomainEntitiesProcurementSuppliersSupplierManufacturerDto = {
  manufacturer?: DomainEntitiesProcurementManufacturersManufacturerDto;
  material?: DomainEntitiesMaterialsMaterialDto;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  purchaseUnit?: string | null;
  pendingPurchaseUnit?: string | null;
  default?: boolean;
};
export type DomainEntitiesProcurementSuppliersSupplierDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  name?: string | null;
  email?: string | null;
  address?: string | null;
  contactPerson?: string | null;
  contactNumber?: string | null;
  country?: DomainEntitiesCountriesCountryDto;
  currency?: DomainEntitiesCurrenciesCurrencyDto;
  type?: DomainEntitiesProcurementSuppliersSupplierType;
  status?: DomainEntitiesProcurementSuppliersSupplierStatus;
  approvedAt?: string | null;
  requalificationDueDate?: string | null;
  associatedManufacturers?:
    DomainEntitiesProcurementSuppliersSupplierManufacturerDto[] | null;
};
export type DomainEntitiesReviewsDocumentSignerRole = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type DomainEntitiesReviewsDocumentSignerDto = {
  role?: DomainEntitiesReviewsDocumentSignerRole;
  name?: string | null;
  signature?: string | null;
  signedAt?: string | null;
};
export type DomainEntitiesShipmentsShipmentInvoiceDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  code?: string | null;
  supplier?: DomainEntitiesProcurementSuppliersSupplierDto;
  items?: DomainEntitiesShipmentsShipmentInvoiceItemDto[] | null;
  totalCost?: number;
  currency?: DomainEntitiesCurrenciesCurrencyDto;
  paidAt?: string | null;
  dueDate?: string | null;
  amountPaid?: number;
  outstandingBalance?: number;
  isUsed?: boolean;
  kind?: DomainEntitiesShipmentsShipmentInvoiceKind;
  signers?: DomainEntitiesReviewsDocumentSignerDto[] | null;
};
export type DomainEntitiesChecklistsIntactness = 0 | 1;
export type DomainEntitiesChecklistsConsignmentCarrier = 0 | 1 | 2 | 3 | 4 | 5;
export type DomainEntitiesMaterialsBatchBatchChecklistDto = {
  distributedRequisitionMaterial?: DomainEntitiesWarehousesDistributedRequisitionMaterialDto;
  material?: DomainEntitiesMaterialsMaterialDto;
  checkedAt?: string | null;
  shipmentInvoice?: DomainEntitiesShipmentsShipmentInvoiceDto;
  supplier?: DomainEntitiesProcurementSuppliersSupplierDto;
  manufacturer?: DomainEntitiesProcurementManufacturersManufacturerDto;
  certificateOfAnalysisDelivered?: boolean;
  visibleLabelling?: boolean;
  intactnessStatus?: DomainEntitiesChecklistsIntactness;
  consignmentCarrierStatus?: DomainEntitiesChecklistsConsignmentCarrier;
};
export type DomainEntitiesMaterialsBatchBatchChecklistDtoRead = {
  distributedRequisitionMaterial?: DomainEntitiesWarehousesDistributedRequisitionMaterialDtoRead;
  material?: DomainEntitiesMaterialsMaterialDto;
  checkedAt?: string | null;
  shipmentInvoice?: DomainEntitiesShipmentsShipmentInvoiceDto;
  supplier?: DomainEntitiesProcurementSuppliersSupplierDto;
  manufacturer?: DomainEntitiesProcurementManufacturersManufacturerDto;
  certificateOfAnalysisDelivered?: boolean;
  visibleLabelling?: boolean;
  intactnessStatus?: DomainEntitiesChecklistsIntactness;
  consignmentCarrierStatus?: DomainEntitiesChecklistsConsignmentCarrier;
};
export type DomainEntitiesProductionSchedulesStockTransfersStockTransferStatus =
  0 | 1 | 2 | 3;
export type DomainEntitiesProductionSchedulesStockTransfersMaterialBatchStockTransferDto =
  {
    id?: string;
    createdBy?: DomainEntitiesUsersUserDto;
    createdAt?: string;
    code?: string | null;
    material?: DomainEntitiesMaterialsMaterialDto;
    uoM?: DomainEntitiesBaseUnitOfMeasureDto;
    product?: SharedCollectionItemDto;
    productionSchedule?: SharedCollectionItemDto;
    reason?: string | null;
    requiredQuantity?: number;
    status?: DomainEntitiesProductionSchedulesStockTransfersStockTransferStatus;
  };
export type DomainEntitiesMaterialsBatchCurrentLocationDto = {
  location?: SharedCollectionItemDto;
  quantityAtLocation?: number;
};
export type DomainEntitiesWarehousesWareHouseLocationDto = {
  id?: string;
  name?: string | null;
  floorName?: string | null;
  description?: string | null;
  warehouse?: SharedCollectionItemDto;
};
export type DomainEntitiesWarehousesWareHouseLocationRackDto = {
  id?: string;
  warehouseLocation?: DomainEntitiesWarehousesWareHouseLocationDto;
  name?: string | null;
  description?: string | null;
};
export type DomainEntitiesWarehousesMaterialWarehouseLocationShelfDto = {
  id?: string;
  warehouseLocationRack?: DomainEntitiesWarehousesWareHouseLocationRackDto;
  code?: string | null;
  name?: string | null;
  description?: string | null;
};
export type DomainEntitiesMaterialsBatchMaterialBatchReducedDto = {
  id?: string;
  material?: DomainEntitiesMaterialsMaterialDto;
  batchNumber?: string | null;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  numberOfContainers?: number;
  containerPackageStyle?: DomainEntitiesBasePackageStyleDto;
  quantityPerContainer?: number;
  status?: DomainEntitiesMaterialsBatchBatchStatus;
  dateReceived?: string;
  dateApproved?: string | null;
  quantityAssigned?: number;
  quantityUnassigned?: number;
  totalQuantity?: number;
  consumedQuantity?: number;
  remainingQuantity?: number;
  sampledQuantity?: number;
  quantityDistributed?: number;
  expiryDate?: string | null;
  manufacturingDate?: string | null;
  retestDate?: string | null;
  issueNumber?: string | null;
  issuedBy?: SharedCollectionItemDto;
  issuedAt?: string | null;
  supplierName?: string | null;
  manufacturerName?: string | null;
  arNumber?: string | null;
  sampledBy?: string | null;
  sampledOn?: string | null;
  sampleQuantity?: number;
  analysedBy?: string | null;
  analysedDate?: string | null;
  effectiveExpiryDate?: string | null;
};
export type DomainEntitiesMaterialsBatchMaterialBatchReducedDtoRead = {
  id?: string;
  material?: DomainEntitiesMaterialsMaterialDto;
  batchNumber?: string | null;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  numberOfContainers?: number;
  containerPackageStyle?: DomainEntitiesBasePackageStyleDto;
  quantityPerContainer?: number;
  status?: DomainEntitiesMaterialsBatchBatchStatus;
  dateReceived?: string;
  dateApproved?: string | null;
  quantityAssigned?: number;
  quantityUnassigned?: number;
  totalQuantity?: number;
  consumedQuantity?: number;
  remainingQuantity?: number;
  sampledQuantity?: number;
  quantityDistributed?: number;
  expiryDate?: string | null;
  manufacturingDate?: string | null;
  retestDate?: string | null;
  aboutToExpire?: boolean;
  expired?: boolean;
  issueNumber?: string | null;
  issuedBy?: SharedCollectionItemDto;
  issuedAt?: string | null;
  supplierName?: string | null;
  manufacturerName?: string | null;
  arNumber?: string | null;
  sampledBy?: string | null;
  sampledOn?: string | null;
  sampleQuantity?: number;
  analysedBy?: string | null;
  analysedDate?: string | null;
  effectiveExpiryDate?: string | null;
};
export type DomainEntitiesWarehousesShelfMaterialBatchDto = {
  id?: string;
  warehouseLocationShelf?: DomainEntitiesWarehousesMaterialWarehouseLocationShelfDto;
  materialBatch?: DomainEntitiesMaterialsBatchMaterialBatchReducedDto;
  quantity?: number;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  note?: string | null;
  warehouseQuantity?: number | null;
  warehouseUoM?: DomainEntitiesBaseUnitOfMeasureDto;
};
export type DomainEntitiesWarehousesShelfMaterialBatchDtoRead = {
  id?: string;
  warehouseLocationShelf?: DomainEntitiesWarehousesMaterialWarehouseLocationShelfDto;
  materialBatch?: DomainEntitiesMaterialsBatchMaterialBatchReducedDtoRead;
  quantity?: number;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  note?: string | null;
  warehouseQuantity?: number | null;
  warehouseUoM?: DomainEntitiesBaseUnitOfMeasureDto;
};
export type DomainEntitiesChecklistsMaterialBatchChecklistDto = {
  checkedAt?: string | null;
  shipmentInvoice?: DomainEntitiesShipmentsShipmentInvoiceDto;
  supplier?: DomainEntitiesProcurementSuppliersSupplierDto;
  manufacturer?: DomainEntitiesProcurementManufacturersManufacturerDto;
  certificateOfAnalysisDelivered?: boolean;
  visibleLabelling?: boolean;
  intactnessStatus?: DomainEntitiesChecklistsIntactness;
  consignmentCarrierStatus?: DomainEntitiesChecklistsConsignmentCarrier;
};
export type DomainEntitiesMaterialsBatchMaterialBatchListDto = {
  id?: string;
  material?: SharedCollectionItemDto;
  batchNumber?: string | null;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  numberOfContainers?: number;
  containerPackageStyle?: DomainEntitiesBasePackageStyleDto;
  quantityPerContainer?: number;
  status?: DomainEntitiesMaterialsBatchBatchStatus;
  dateReceived?: string;
  dateApproved?: string | null;
  quantityAssigned?: number;
  quantityUnassigned?: number;
  totalQuantity?: number;
  consumedQuantity?: number;
  remainingQuantity?: number;
  sampledQuantity?: number;
  quantityDistributed?: number;
  expiryDate?: string | null;
  manufacturingDate?: string | null;
  retestDate?: string | null;
  checklist?: DomainEntitiesChecklistsMaterialBatchChecklistDto;
  returnDate?: string | null;
  issueNumber?: string | null;
  supplierName?: string | null;
  manufacturerName?: string | null;
  arNumber?: string | null;
  sampledBy?: string | null;
  sampledOn?: string | null;
  sampleQuantity?: number;
  analysedBy?: string | null;
  analysedDate?: string | null;
  issuedBy?: SharedCollectionItemDto;
  issuedAt?: string | null;
  effectiveExpiryDate?: string | null;
};
export type DomainEntitiesMaterialsBatchMaterialBatchListDtoRead = {
  id?: string;
  material?: SharedCollectionItemDto;
  batchNumber?: string | null;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  numberOfContainers?: number;
  containerPackageStyle?: DomainEntitiesBasePackageStyleDto;
  quantityPerContainer?: number;
  status?: DomainEntitiesMaterialsBatchBatchStatus;
  dateReceived?: string;
  dateApproved?: string | null;
  quantityAssigned?: number;
  quantityUnassigned?: number;
  totalQuantity?: number;
  consumedQuantity?: number;
  remainingQuantity?: number;
  sampledQuantity?: number;
  quantityDistributed?: number;
  expiryDate?: string | null;
  manufacturingDate?: string | null;
  retestDate?: string | null;
  checklist?: DomainEntitiesChecklistsMaterialBatchChecklistDto;
  aboutToExpire?: boolean;
  expired?: boolean;
  returnDate?: string | null;
  isReturn?: boolean;
  issueNumber?: string | null;
  supplierName?: string | null;
  manufacturerName?: string | null;
  arNumber?: string | null;
  sampledBy?: string | null;
  sampledOn?: string | null;
  sampleQuantity?: number;
  analysedBy?: string | null;
  analysedDate?: string | null;
  issuedBy?: SharedCollectionItemDto;
  issuedAt?: string | null;
  effectiveExpiryDate?: string | null;
};
export type DomainEntitiesWarehousesWarehouseLocationShelfDto = {
  id?: string;
  warehouseLocationRack?: DomainEntitiesWarehousesWareHouseLocationRackDto;
  code?: string | null;
  name?: string | null;
  description?: string | null;
  materialBatches?: DomainEntitiesWarehousesShelfMaterialBatchDto[] | null;
};
export type DomainEntitiesWarehousesWarehouseLocationShelfDtoRead = {
  id?: string;
  warehouseLocationRack?: DomainEntitiesWarehousesWareHouseLocationRackDto;
  code?: string | null;
  name?: string | null;
  description?: string | null;
  materialBatches?: DomainEntitiesWarehousesShelfMaterialBatchDtoRead[] | null;
};
export type DomainEntitiesMaterialsBatchMaterialBatchReservedQuantityDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  materialBatch?: DomainEntitiesMaterialsBatchMaterialBatchListDto;
  warehouse?: SharedCollectionItemDto;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  warehouseLocationShelf?: DomainEntitiesWarehousesWarehouseLocationShelfDto;
  quantity?: number;
};
export type DomainEntitiesMaterialsBatchMaterialBatchReservedQuantityDtoRead = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  materialBatch?: DomainEntitiesMaterialsBatchMaterialBatchListDtoRead;
  warehouse?: SharedCollectionItemDto;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  warehouseLocationShelf?: DomainEntitiesWarehousesWarehouseLocationShelfDtoRead;
  quantity?: number;
};
export type DomainEntitiesMaterialsBatchMaterialBatchDto = {
  id?: string;
  material?: SharedCollectionItemDto;
  batchNumber?: string | null;
  checklist?: DomainEntitiesMaterialsBatchBatchChecklistDto;
  stockTransfer?: DomainEntitiesProductionSchedulesStockTransfersMaterialBatchStockTransferDto;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  numberOfContainers?: number;
  containerPackageStyle?: DomainEntitiesBasePackageStyleDto;
  quantityPerContainer?: number;
  status?: DomainEntitiesMaterialsBatchBatchStatus;
  dateReceived?: string;
  dateApproved?: string | null;
  quantityAssigned?: number;
  quantityUnassigned?: number;
  totalQuantity?: number;
  consumedQuantity?: number;
  remainingQuantity?: number;
  sampledQuantity?: number;
  quantityDistributed?: number;
  expiryDate?: string | null;
  manufacturingDate?: string | null;
  retestDate?: string | null;
  sampleWeights?: DomainEntitiesMaterialsBatchSrDto[] | null;
  locations?: DomainEntitiesMaterialsBatchCurrentLocationDto[] | null;
  shelves?: DomainEntitiesWarehousesShelfMaterialBatchDto[] | null;
  reservedQuantities?:
    DomainEntitiesMaterialsBatchMaterialBatchReservedQuantityDto[] | null;
  reservedQuantity?: number;
  returnDate?: string | null;
  issueNumber?: string | null;
  supplierName?: string | null;
  manufacturerName?: string | null;
  arNumber?: string | null;
  sampledBy?: string | null;
  sampledOn?: string | null;
  sampleQuantity?: number;
  analysedBy?: string | null;
  analysedDate?: string | null;
  issuedBy?: DomainEntitiesUsersUserDto;
  issuedAt?: string | null;
  effectiveExpiryDate?: string | null;
  isOpeningBalanceBatch?: boolean;
  stockDepartments?: SharedCollectionItemDto[] | null;
  migrationGrnNumber?: string | null;
};
export type DomainEntitiesMaterialsBatchMaterialBatchDtoRead = {
  id?: string;
  material?: SharedCollectionItemDto;
  batchNumber?: string | null;
  checklist?: DomainEntitiesMaterialsBatchBatchChecklistDtoRead;
  stockTransfer?: DomainEntitiesProductionSchedulesStockTransfersMaterialBatchStockTransferDto;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  numberOfContainers?: number;
  containerPackageStyle?: DomainEntitiesBasePackageStyleDto;
  quantityPerContainer?: number;
  status?: DomainEntitiesMaterialsBatchBatchStatus;
  dateReceived?: string;
  dateApproved?: string | null;
  quantityAssigned?: number;
  quantityUnassigned?: number;
  totalQuantity?: number;
  consumedQuantity?: number;
  remainingQuantity?: number;
  sampledQuantity?: number;
  quantityDistributed?: number;
  expiryDate?: string | null;
  manufacturingDate?: string | null;
  retestDate?: string | null;
  sampleWeights?: DomainEntitiesMaterialsBatchSrDto[] | null;
  locations?: DomainEntitiesMaterialsBatchCurrentLocationDto[] | null;
  shelves?: DomainEntitiesWarehousesShelfMaterialBatchDtoRead[] | null;
  reservedQuantities?:
    DomainEntitiesMaterialsBatchMaterialBatchReservedQuantityDtoRead[] | null;
  reservedQuantity?: number;
  returnDate?: string | null;
  aboutToExpire?: boolean;
  expired?: boolean;
  issueNumber?: string | null;
  supplierName?: string | null;
  manufacturerName?: string | null;
  arNumber?: string | null;
  sampledBy?: string | null;
  sampledOn?: string | null;
  sampleQuantity?: number;
  analysedBy?: string | null;
  analysedDate?: string | null;
  issuedBy?: DomainEntitiesUsersUserDto;
  issuedAt?: string | null;
  effectiveExpiryDate?: string | null;
  isOpeningBalanceBatch?: boolean;
  stockDepartments?: SharedCollectionItemDto[] | null;
  migrationGrnNumber?: string | null;
};
export type DomainEntitiesMaterialsBatchCreateSrRequest = {
  srNumber?: string | null;
  grossWeight?: number;
  uoMId?: string | null;
};
export type DomainEntitiesMaterialsBatchCreateMaterialBatchRequest = {
  materialId?: string;
  totalQuantity?: number;
  batchNumber?: string | null;
  manufacturingDate?: string | null;
  numberOfContainers?: number;
  containerPackageStyleId?: string | null;
  quantityPerContainer?: number;
  checklistId?: string | null;
  uoMId?: string | null;
  dateReceived?: string;
  expiryDate?: string;
  sampleWeights?: DomainEntitiesMaterialsBatchCreateSrRequest[] | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsBatchMaterialBatchDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesMaterialsBatchMaterialBatchDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsBatchMaterialBatchDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798ERead =
  {
    data?: DomainEntitiesMaterialsBatchMaterialBatchDtoRead[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesWarehousesWarehouseDto = {
  id?: string;
  name?: string | null;
  description?: string | null;
  type?: DomainEntitiesWarehousesWarehouseType;
  division?: DomainEntitiesProductsDivision;
  locations?: SharedCollectionItemDto[] | null;
};
export type DomainEntitiesWarehousesWarehouseStockDto = {
  warehouse?: DomainEntitiesWarehousesWarehouseDto;
  stockQuantity?: number;
  expiredQuantity?: number;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
};
export type DomainEntitiesMaterialsMaterialPipelineStage =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;
export type DomainEntitiesRequisitionsProcurementSource = 0 | 1;
export type DomainEntitiesMaterialsMaterialStockLotDto = {
  materialBatchId?: string;
  batchNumber?: string | null;
  arNumber?: string | null;
  quantity?: number;
  unit?: string | null;
};
export type DomainEntitiesMaterialsMaterialPipelineStockDto = {
  id?: string;
  reference?: string | null;
  stage?: DomainEntitiesMaterialsMaterialPipelineStage;
  status?: string | null;
  quantity?: number;
  uom?: DomainEntitiesBaseUnitOfMeasureDto;
  route?: DomainEntitiesRequisitionsProcurementSource;
  supplierName?: string | null;
  expectedAvailabilityDate?: string | null;
  lastUpdatedAt?: string;
  departments?: string[] | null;
  lots?: DomainEntitiesMaterialsMaterialStockLotDto[] | null;
};
export type DomainEntitiesDepartmentsDepartmentDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  code?: string | null;
  name?: string | null;
  type?: SharedDepartmentType;
  description?: string | null;
  warehouses?: DomainEntitiesWarehousesWarehouseDto[] | null;
  division?: DomainEntitiesProductsDivision;
  parentDepartment?: SharedCollectionItemDto;
  isSeeded?: boolean;
};
export type DomainEntitiesMaterialsBatchUpdateBatchStatusRequest = {
  status?: string | null;
  materialBatchIds?: string[] | null;
};
export type DomainEntitiesMaterialsBatchRequestRetestDto = {
  reason?: string | null;
};
export type DomainEntitiesMaterialsBatchCompleteRetestDto = {
  extendedExpiryDate: string;
  notes?: string | null;
};
export type DomainEntitiesMaterialsBatchCreateShelfMaterialBatch = {
  warehouseLocationShelfId?: string;
  quantity?: number;
  uomId?: string | null;
  note?: string | null;
};
export type DomainEntitiesMaterialsBatchSupplyMaterialBatchRequest = {
  materialBatchId?: string;
  materialReturnNoteId?: string | null;
  shelfMaterialBatches?:
    DomainEntitiesMaterialsBatchCreateShelfMaterialBatch[] | null;
};
export type DomainEntitiesMaterialsMaterialDetailsDto = {
  material?: DomainEntitiesMaterialsMaterialDto;
  unitOfMeasure?: DomainEntitiesBaseUnitOfMeasureDto;
  totalAvailableQuantity?: number;
  reservedQuantity?: number;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsMaterialDetailsDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesMaterialsMaterialDetailsDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesWarehousesShelfMaterialBatchDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesWarehousesShelfMaterialBatchDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesWarehousesShelfMaterialBatchDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798ERead =
  {
    data?: DomainEntitiesWarehousesShelfMaterialBatchDtoRead[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesMaterialsBatchMaterialStockByWarehouseDto = {
  warehouse?: SharedCollectionItemDto;
  totalQuantity?: number;
};
export type DomainEntitiesMaterialsBatchMaterialStockByDepartmentDto = {
  department?: SharedCollectionItemDto;
  totalQuantity?: number;
};
export type DomainEntitiesMaterialsCreateMaterialDepartment = {
  materialId?: string;
  uoMId?: string;
  density?: number;
  densityUoMId?: string | null;
  reOrderLevel?: number;
  minimumStockLevel?: number;
  maximumStockLevel?: number;
};
export type DomainEntitiesMaterialsMaterialDepartmentWithWarehouseStockDto = {
  material?: DomainEntitiesMaterialsMaterialDto;
  department?: SharedCollectionItemDto;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  density?: number;
  densityUoM?: DomainEntitiesBaseUnitOfMeasureDto;
  reOrderLevel?: number;
  minimumStockLevel?: number;
  maximumStockLevel?: number;
  warehouseStock?: number;
  pendingStockTransferQuantity?: number;
  reservedQuantity?: number;
  expiredQuantity?: number;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsMaterialDepartmentWithWarehouseStockDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?:
      DomainEntitiesMaterialsMaterialDepartmentWithWarehouseStockDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type SharedSortDirection = 0 | 1 | 2;
export type DomainEntitiesMaterialsMaterialWithWarehouseStockDto = {
  id?: string;
  code?: string | null;
  pharmacopoeia?: string | null;
  name?: string | null;
  description?: string | null;
  alphabet?: string | null;
  kind?: DomainEntitiesMaterialsMaterialKind;
  isUnlimited?: boolean;
  materialCategory?: DomainEntitiesMaterialsMaterialCategoryDto;
  specification?: DomainEntitiesMaterialSpecificationsMaterialSpecificationReducedDto;
  totalStock?: number;
  reservedStock?: number;
  suppliers?: DomainEntitiesProcurementSuppliersSupplierListDto[] | null;
  manufacturers?:
    DomainEntitiesProcurementManufacturersManufacturerListDto[] | null;
  warehouseStock?: number;
  isWhitePlacebo?: boolean;
  densityGramsPerMilliliter?: number | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsMaterialWithWarehouseStockDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesMaterialsMaterialWithWarehouseStockDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesMaterialsHoldingMaterialTransferStatus = 0 | 1;
export type DomainEntitiesMaterialsHoldingMaterialTransferBatchDto = {
  materialBatch?: DomainEntitiesMaterialsBatchMaterialBatchListDto;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  quantity?: number;
  sourceWarehouse?: SharedCollectionItemDto;
  destinationWarehouse?: SharedCollectionItemDto;
  destinationQuantity?: number | null;
  destinationUoM?: DomainEntitiesBaseUnitOfMeasureDto;
  receivedAt?: string | null;
};
export type DomainEntitiesMaterialsHoldingMaterialTransferBatchDtoRead = {
  materialBatch?: DomainEntitiesMaterialsBatchMaterialBatchListDtoRead;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  quantity?: number;
  sourceWarehouse?: SharedCollectionItemDto;
  destinationWarehouse?: SharedCollectionItemDto;
  destinationQuantity?: number | null;
  destinationUoM?: DomainEntitiesBaseUnitOfMeasureDto;
  receivedAt?: string | null;
};
export type DomainEntitiesMaterialsHoldingMaterialTransferDto = {
  id?: string;
  status?: DomainEntitiesMaterialsHoldingMaterialTransferStatus;
  batches?: DomainEntitiesMaterialsHoldingMaterialTransferBatchDto[] | null;
};
export type DomainEntitiesMaterialsHoldingMaterialTransferDtoRead = {
  id?: string;
  status?: DomainEntitiesMaterialsHoldingMaterialTransferStatus;
  batches?: DomainEntitiesMaterialsHoldingMaterialTransferBatchDtoRead[] | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsHoldingMaterialTransferDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesMaterialsHoldingMaterialTransferDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsHoldingMaterialTransferDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798ERead =
  {
    data?: DomainEntitiesMaterialsHoldingMaterialTransferDtoRead[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesMaterialsBatchSupplyMaterialBatchFromHMaterialDistribute =
  {
    materialBatchId?: string;
    distributeMaterialId?: string;
    shelfMaterialBatches?:
      DomainEntitiesMaterialsBatchCreateShelfMaterialBatch[] | null;
  };
export type DomainEntitiesReportsWarehouseReservedMaterialReportDto = {
  materialName?: string | null;
  materialCode?: string | null;
  reservedQuantity?: number;
  uomSymbol?: string | null;
  productName?: string | null;
  productCode?: string | null;
  warehouseName?: string | null;
  departmentName?: string | null;
  dateTime?: string;
  schedule?: string | null;
  productBatchNumber?: string | null;
  arNumber?: string | null;
  manufacturingDate?: string | null;
  expiryDate?: string | null;
  balanceQuantity?: number;
  materialBatchNumber?: string | null;
  effectiveExpiryDate?: string | null;
  rackName?: string | null;
  shelfName?: string | null;
};
export type DomainEntitiesMaterialsBatchMaterialBatchCountDto = {
  warehouseId?: string;
  warehouse?: DomainEntitiesWarehousesWarehouseDto;
  batchCount?: number;
};
export type DomainEntitiesMaterialsMaterialDepartmentDto = {
  material?: DomainEntitiesMaterialsMaterialDto;
  department?: SharedCollectionItemDto;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  density?: number;
  densityUoM?: DomainEntitiesBaseUnitOfMeasureDto;
  reOrderLevel?: number;
  minimumStockLevel?: number;
  maximumStockLevel?: number;
};
export type DomainEntitiesMaterialsMaterialBatchDepartmentDto = {
  material?: DomainEntitiesMaterialsMaterialDto;
  batches?: DomainEntitiesMaterialsBatchMaterialBatchDto[] | null;
  productionDepartments?: DomainEntitiesMaterialsMaterialDepartmentDto[] | null;
};
export type DomainEntitiesMaterialsMaterialBatchDepartmentDtoRead = {
  material?: DomainEntitiesMaterialsMaterialDto;
  batches?: DomainEntitiesMaterialsBatchMaterialBatchDtoRead[] | null;
  productionDepartments?: DomainEntitiesMaterialsMaterialDepartmentDto[] | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsMaterialBatchDepartmentDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesMaterialsMaterialBatchDepartmentDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsMaterialBatchDepartmentDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798ERead =
  {
    data?: DomainEntitiesMaterialsMaterialBatchDepartmentDtoRead[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type SharedBatchInconsistencyReport = {
  batchId?: string;
  batchNumber?: string | null;
  status?: string | null;
  warehouseId?: string | null;
  warehouseName?: string | null;
  globalTotalQuantity?: number;
  globalConsumedQuantity?: number;
  globalQuantityAssigned?: number;
  actualShelfQuantity?: number;
  actualConsumedQuantity?: number;
  unassignedQuantity?: number;
  hasStatusMismatch?: boolean;
};
export type SharedBatchInconsistencyReportRead = {
  batchId?: string;
  batchNumber?: string | null;
  status?: string | null;
  warehouseId?: string | null;
  warehouseName?: string | null;
  globalTotalQuantity?: number;
  globalConsumedQuantity?: number;
  globalQuantityAssigned?: number;
  actualShelfQuantity?: number;
  actualConsumedQuantity?: number;
  unassignedQuantity?: number;
  isOverAssigned?: boolean;
  hasStatusMismatch?: boolean;
};
export type DomainEntitiesMaterialsStockMigrationsStockMigrationStatus =
  0 | 1 | 2;
export type DomainEntitiesMaterialsStockMigrationsStockMigrationMode = 0 | 1;
export type DomainEntitiesMaterialsStockMigrationsStockMigrationShelfDto = {
  id?: string;
  name?: string | null;
  code?: string | null;
};
export type DomainEntitiesMaterialsStockMigrationsStockMigrationWarehouseDto = {
  id?: string;
  name?: string | null;
  type?: DomainEntitiesWarehousesWarehouseType;
  willBeWiped?: boolean;
  shelves?:
    DomainEntitiesMaterialsStockMigrationsStockMigrationShelfDto[] | null;
};
export type DomainEntitiesMaterialsStockMigrationsStockMigrationDto = {
  id?: string;
  departmentId?: string;
  departmentName?: string | null;
  fileName?: string | null;
  status?: DomainEntitiesMaterialsStockMigrationsStockMigrationStatus;
  mode?: DomainEntitiesMaterialsStockMigrationsStockMigrationMode;
  reason?: string | null;
  massUnit?: string | null;
  volumeUnit?: string | null;
  createdAt?: string;
  createdBy?: string | null;
  approvedAt?: string | null;
  approvedBy?: string | null;
  total?: number;
  ok?: number;
  warning?: number;
  blocked?: number;
  skipped?: number;
  excluded?: number;
  writtenOff?: number;
  sheets?: string[] | null;
  warehouses?:
    DomainEntitiesMaterialsStockMigrationsStockMigrationWarehouseDto[] | null;
};
export type DomainEntitiesMaterialsStockMigrationsStockMigrationLineStatus =
  0 | 1 | 2 | 3 | 4;
export type DomainEntitiesMaterialsStockMigrationsStockMigrationMaterialChoiceDto =
  {
    id?: string;
    code?: string | null;
    name?: string | null;
  };
export type DomainEntitiesMaterialsStockMigrationsStockMigrationLineDto = {
  id?: string;
  importedBatchId?: string | null;
  sheet?: string | null;
  rowNumber?: number;
  sheetWarehouse?: string | null;
  sheetShelf?: string | null;
  sheetMaterialCode?: string | null;
  sheetMaterialName?: string | null;
  sheetBatchNumber?: string | null;
  sheetUnit?: string | null;
  sheetQuantity?: string | null;
  sheetManufacturingDate?: string | null;
  sheetExpiryDate?: string | null;
  grn?: string | null;
  arNumber?: string | null;
  materialCode?: string | null;
  materialId?: string | null;
  warehouseName?: string | null;
  shelfName?: string | null;
  shelfId?: string | null;
  batchNumber?: string | null;
  unitSymbol?: string | null;
  quantityInSheet?: number | null;
  manufacturingDate?: string | null;
  expiryDate?: string | null;
  retestDate?: string | null;
  exactDates?: boolean;
  excluded?: boolean;
  resolvedMaterialId?: string | null;
  resolvedMaterialCode?: string | null;
  resolvedMaterialName?: string | null;
  kind?: DomainEntitiesMaterialsMaterialKind;
  resolvedShelfId?: string | null;
  resolvedShelf?: string | null;
  resolvedWarehouse?: string | null;
  quantity?: number | null;
  unit?: string | null;
  status?: DomainEntitiesMaterialsStockMigrationsStockMigrationLineStatus;
  blockers?: string[] | null;
  warnings?: string[] | null;
  corrections?: string[] | null;
  materialChoices?:
    | DomainEntitiesMaterialsStockMigrationsStockMigrationMaterialChoiceDto[]
    | null;
  manufacturerName?: string | null;
  supplierName?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsStockMigrationsStockMigrationLineDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesMaterialsStockMigrationsStockMigrationLineDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesMaterialsStockMigrationsBulkUpdateStockMigrationLinesRequest =
  {
    lineIds: string[];
    shelfId?: string | null;
    excluded?: boolean | null;
  };
export type DomainEntitiesMaterialsStockMigrationsUpdateStockMigrationLineRequest =
  {
    grn?: string | null;
    arNumber?: string | null;
    materialCode?: string | null;
    materialId?: string | null;
    warehouseName?: string | null;
    shelfName?: string | null;
    shelfId?: string | null;
    batchNumber?: string | null;
    unitSymbol?: string | null;
    quantityInSheet?: number | null;
    manufacturingDate?: string | null;
    expiryDate?: string | null;
    /** The lot's retest date. On a correction, empty keeps the saved date; see DOMAIN.Entities.Materials.StockMigrations.UpdateStockMigrationLineRequest.ClearRetestDate. */
    retestDate?: string | null;
    /** On a correction, removes the saved retest date. */
    clearRetestDate?: boolean;
    excluded?: boolean;
  };
export type DomainEntitiesMaterialsStockMigrationsUpdateStockMigrationUnitsRequest =
  {
    massUnit: string;
    volumeUnit: string;
  };
export type DomainEntitiesMaterialsStockMigrationsStockMigrationComparisonDto =
  {
    materialId?: string;
    code?: string | null;
    name?: string | null;
    kind?: DomainEntitiesMaterialsMaterialKind;
    unit?: string | null;
    current?: number;
    new?: number;
    added?: number;
    currentBatches?: number;
    newBatches?: number;
  };
export type DomainEntitiesMaterialsBatchUpdateMigrationRetestDate = {
  retestDate?: string | null;
  expectedRetestDate?: string | null;
  expectedExpiryDate?: string | null;
  arNumber?: string | null;
  expectedArNumber?: string | null;
  batchNumber?: string | null;
  expectedBatchNumber?: string | null;
  reason: string;
};
export type DomainEntitiesMaterialsStockMigrationsCreateStockTopUpLineRequest =
  {
    grn?: string | null;
    arNumber?: string | null;
    materialCode?: string | null;
    materialId?: string | null;
    warehouseName?: string | null;
    shelfName?: string | null;
    shelfId?: string | null;
    batchNumber?: string | null;
    unitSymbol?: string | null;
    quantityInSheet?: number | null;
    manufacturingDate?: string | null;
    expiryDate?: string | null;
    /** The lot's retest date. On a correction, empty keeps the saved date; see DOMAIN.Entities.Materials.StockMigrations.UpdateStockMigrationLineRequest.ClearRetestDate. */
    retestDate?: string | null;
    /** On a correction, removes the saved retest date. */
    clearRetestDate?: boolean;
    excluded?: boolean;
    manufacturerName?: string | null;
    supplierName?: string | null;
  };
export type DomainEntitiesMaterialsStockMigrationsCreateStockTopUpRequest = {
  departmentId: string;
  reason: string;
  massUnit: string;
  volumeUnit: string;
  /** The rows carry full manufacturing, expiry and retest dates rather than months. */
  exactDates?: boolean;
  lines: DomainEntitiesMaterialsStockMigrationsCreateStockTopUpLineRequest[];
};
export type DomainEntitiesMaterialsBatchMaterialStockReportRow = {
  batchId?: string;
  departmentId?: string | null;
  departmentName?: string | null;
  uoMId?: string;
  materialName?: string | null;
  materialCode?: string | null;
  batchNumber?: string | null;
  arNumber?: string | null;
  manufacturerName?: string | null;
  supplierName?: string | null;
  manufacturingDate?: string | null;
  expiryDate?: string | null;
  retestDate?: string | null;
  quantity?: number;
  uoM?: string | null;
  grnNumber?: string | null;
};
export type DomainEntitiesMaterialsBatchMaterialStockReportDto = {
  generatedAt?: string;
  departmentId?: string | null;
  departmentName?: string | null;
  materialKind?: DomainEntitiesMaterialsMaterialKind;
  expiredOnly?: boolean;
  rows?: DomainEntitiesMaterialsBatchMaterialStockReportRow[] | null;
};
export type DomainEntitiesMaterialsWhitePlaceboWhitePlaceboIngredientDto = {
  materialId?: string;
  name?: string | null;
  code?: string | null;
  uoMId?: string;
  unitSymbol?: string | null;
  quantity?: number;
};
export type DomainEntitiesMaterialsWhitePlaceboWhitePlaceboRecipeDto = {
  materialId?: string;
  materialName?: string | null;
  unitSymbol?: string | null;
  revision?: number;
  reference?: string | null;
  instructions?: string | null;
  storageConditions?: string | null;
  holdHours?: number;
  expectedQuantity?: number;
  ingredients?:
    DomainEntitiesMaterialsWhitePlaceboWhitePlaceboIngredientDto[] | null;
};
export type DomainEntitiesMaterialsWhitePlaceboWhitePlaceboMaterialDto = {
  id?: string;
  name?: string | null;
  code?: string | null;
  uoMId?: string;
  unitSymbol?: string | null;
  isWhitePlacebo?: boolean;
};
export type DomainEntitiesMaterialsWhitePlaceboWhitePlaceboStockDto = {
  id?: string;
  materialId?: string;
  materialName?: string | null;
  batchNumber?: string | null;
  shelf?: string | null;
  unitSymbol?: string | null;
  quantity?: number;
  expiryDate?: string | null;
  rack?: string | null;
};
export type DomainEntitiesMaterialsWhitePlaceboWhitePlaceboWorkspaceDto = {
  recipe?: DomainEntitiesMaterialsWhitePlaceboWhitePlaceboRecipeDto;
  materials?:
    DomainEntitiesMaterialsWhitePlaceboWhitePlaceboMaterialDto[] | null;
  stock?: DomainEntitiesMaterialsWhitePlaceboWhitePlaceboStockDto[] | null;
};
export type DomainEntitiesMaterialsWhitePlaceboWhitePlaceboIngredientRequest = {
  materialId?: string;
  quantity?: number;
};
export type DomainEntitiesMaterialsWhitePlaceboSaveWhitePlaceboRecipe = {
  materialId?: string;
  revision?: number;
  reference: string;
  instructions: string;
  storageConditions: string;
  holdHours?: number;
  expectedQuantity?: number;
  ingredients?:
    DomainEntitiesMaterialsWhitePlaceboWhitePlaceboIngredientRequest[] | null;
};
export type DomainEntitiesMaterialsWhitePlaceboWhitePlaceboInputDto = {
  id?: string;
  materialId?: string;
  materialBatchId?: string;
  materialName?: string | null;
  materialCode?: string | null;
  batchNumber?: string | null;
  unitSymbol?: string | null;
  recipeQuantity?: number;
  quantity?: number;
  warehouseLocationShelf?: DomainEntitiesWarehousesMaterialWarehouseLocationShelfDto;
};
export type DomainEntitiesMaterialsWhitePlaceboWhitePlaceboPreparationDto = {
  id?: string;
  batchNumber?: string | null;
  materialName?: string | null;
  unitSymbol?: string | null;
  recipeRevision?: number;
  recipeReference?: string | null;
  instructions?: string | null;
  storageConditions?: string | null;
  holdHours?: number;
  expectedQuantity?: number;
  actualQuantity?: number | null;
  notes?: string | null;
  outputNotes?: string | null;
  requisitionId?: string;
  approved?: boolean;
  rejected?: boolean;
  createdAt?: string;
  issuedById?: string | null;
  issuedAt?: string | null;
  recordedById?: string | null;
  recordedAt?: string | null;
  preparedAt?: string | null;
  outputBatchId?: string | null;
  grnId?: string | null;
  qualityStatus?: DomainEntitiesMaterialsBatchBatchStatus;
  useBy?: string | null;
  inputs?: DomainEntitiesMaterialsWhitePlaceboWhitePlaceboInputDto[] | null;
  issuedByName?: string | null;
  recordedByName?: string | null;
};
export type DomainEntitiesMaterialsWhitePlaceboWhitePlaceboPreparationPageDto =
  {
    items?:
      DomainEntitiesMaterialsWhitePlaceboWhitePlaceboPreparationDto[] | null;
    totalRows?: number;
  };
export type DomainEntitiesMaterialsWhitePlaceboWhitePlaceboInputRequest = {
  shelfMaterialBatchId?: string;
  quantity?: number;
};
export type DomainEntitiesMaterialsWhitePlaceboCreateWhitePlaceboPreparation = {
  id?: string;
  recipeRevision?: number;
  batchNumber: string;
  expectedQuantity?: number;
  notes?: string | null;
  inputs?: DomainEntitiesMaterialsWhitePlaceboWhitePlaceboInputRequest[] | null;
};
export type DomainEntitiesMaterialsWhitePlaceboRecordWhitePlaceboOutput = {
  quantity?: number;
  preparedAt?: string;
  notes: string;
};
export type DomainEntitiesMaterialsStockMigrationsStockMigrationMaterialLinkDto =
  {
    materialId?: string;
    code?: string | null;
    name?: string | null;
    kind?: DomainEntitiesMaterialsMaterialKind;
    uoMId?: string | null;
    unitName?: string | null;
    unitSymbol?: string | null;
    minimumStockLevel?: number;
    reOrderLevel?: number;
    maximumStockLevel?: number;
    issue?: string | null;
  };
export type DomainEntitiesMaterialsStockMigrationsStockMigrationMaterialLinksResult =
  {
    created?: number;
    alreadyLinked?: number;
  };
export type DomainEntitiesMaterialsStockMigrationsCreateStockMigrationMaterialLinksRequest =
  {
    materials: DomainEntitiesMaterialsStockMigrationsStockMigrationMaterialLinkDto[];
  };
export type DomainEntitiesMaterialsBatchUpdateMigrationBatchDetails = {
  manufacturingDate: string | null;
  expiryDate: string | null;
  grnNumber: string | null;
  expectedManufacturingDate: string | null;
  expectedExpiryDate: string | null;
  expectedGrnNumber: string | null;
  reason: string;
};
export type DomainEntitiesProductsProductionUnstartReservationRowDto = {
  reservationId?: string;
  unstartRepairId?: string;
  product?: string | null;
  productBatch?: string | null;
  materialBatch?: string | null;
  quantity?: number;
  unit?: string | null;
  unstartedAt?: string;
  blockers?: string[] | null;
};
export type DomainEntitiesProductsProductionUnstartReservationPreviewDto = {
  previewToken?: string | null;
  reservations?:
    DomainEntitiesProductsProductionUnstartReservationRowDto[] | null;
};
export type DomainEntitiesProductsProductionReleaseUnstartReservationsResultDto =
  {
    repairId?: string;
    releasedCount?: number;
    alreadyApplied?: boolean;
  };
export type DomainEntitiesProductsProductionReleaseUnstartReservationsRequest =
  {
    requestId?: string;
    previewToken: string;
    reason: string;
    reservationIds: string[];
  };
export type DomainEntitiesMaterialsBatchMaterialStockTraceState =
  0 | 1 | 2 | 3 | 4;
export type DomainEntitiesMaterialsBatchMaterialStockTraceRow = {
  id?: string;
  materialBatchId?: string;
  materialBatchNumber?: string | null;
  state?: DomainEntitiesMaterialsBatchMaterialStockTraceState;
  quantity?: number;
  unit?: string | null;
  warehouse?: string | null;
  shelf?: string | null;
  reference?: string | null;
  product?: string | null;
  productBatchNumber?: string | null;
  occurredAt?: string | null;
  actor?: string | null;
  evidence?: string | null;
  arNumber?: string | null;
  manufacturingDate?: string | null;
  expiryDate?: string | null;
  effectiveExpiryDate?: string | null;
};
export type DomainEntitiesMaterialsBatchMaterialStockTraceLedgerRow = {
  id?: string;
  materialBatchId?: string;
  materialBatchNumber?: string | null;
  occurredAt?: string;
  description?: string | null;
  reference?: string | null;
  arNumber?: string | null;
  warehouse?: string | null;
  product?: string | null;
  productBatchNumber?: string | null;
  unit?: string | null;
  received?: number;
  issued?: number;
  balance?: number;
};
export type DomainEntitiesMaterialsBatchMaterialStockTraceDto = {
  materialId?: string;
  materialCode?: string | null;
  materialName?: string | null;
  materialKind?: DomainEntitiesMaterialsMaterialKind;
  category?: string | null;
  pharmacopoeia?: string | null;
  departmentId?: string;
  departmentName?: string | null;
  unit?: string | null;
  periodStart?: string;
  generatedAt?: string;
  openingBalance?: number;
  received?: number;
  issued?: number;
  ledgerClosing?: number;
  storeStock?: number;
  reservedStock?: number;
  freeStock?: number;
  expiredStock?: number;
  unavailableStock?: number;
  productionFloorStock?: number;
  consumedStock?: number;
  inTransitStock?: number;
  ledgerGap?: number;
  gaps?: string[] | null;
  rows?: DomainEntitiesMaterialsBatchMaterialStockTraceRow[] | null;
  ledgerRows?: DomainEntitiesMaterialsBatchMaterialStockTraceLedgerRow[] | null;
};
export type DomainEntitiesMaterialsCountingUnitValue = {
  label?: string | null;
  before?: number;
  beforeUnit?: string | null;
  after?: number;
  afterUnit?: string | null;
};
export type DomainEntitiesMaterialsCountingUnitRecord = {
  id?: string;
  reference?: string | null;
  values?: DomainEntitiesMaterialsCountingUnitValue[] | null;
};
export type DomainEntitiesMaterialsMaterialCountingUnitPreview = {
  materialId?: string;
  material?: string | null;
  code?: string | null;
  departmentId?: string;
  fromUnitId?: string;
  fromUnit?: string | null;
  toUnitId?: string;
  toUnit?: string | null;
  densityGramsPerMilliliter?: number | null;
  previewHash?: string | null;
  hasChanges?: boolean;
  levels?: DomainEntitiesMaterialsCountingUnitValue[] | null;
  stock?: DomainEntitiesMaterialsCountingUnitValue;
  reserved?: DomainEntitiesMaterialsCountingUnitValue;
  batches?: DomainEntitiesMaterialsCountingUnitRecord[] | null;
  requisitions?: DomainEntitiesMaterialsCountingUnitRecord[] | null;
  extraRequests?: DomainEntitiesMaterialsCountingUnitRecord[] | null;
  packaging?: DomainEntitiesMaterialsCountingUnitRecord[] | null;
  blockers?: string[] | null;
};
export type DomainEntitiesMaterialsMaterialCountingUnitResult = {
  changeId?: string;
  changed?: boolean;
};
export type DomainEntitiesMaterialsChangeMaterialCountingUnit = {
  unitId?: string;
  previewHash: string;
  reason: string;
};
export const {
  usePostApiV1BomMutation,
  usePutApiV1BomByBillOfMaterialIdMutation,
  useDeleteApiV1BomByBillOfMaterialIdMutation,
  usePostApiV1MaterialMutation,
  useGetApiV1MaterialQuery,
  useLazyGetApiV1MaterialQuery,
  useGetApiV1MaterialByMaterialIdQuery,
  useLazyGetApiV1MaterialByMaterialIdQuery,
  usePutApiV1MaterialByMaterialIdMutation,
  useDeleteApiV1MaterialByMaterialIdMutation,
  useGetApiV1MaterialNotLinkedToArdsQuery,
  useLazyGetApiV1MaterialNotLinkedToArdsQuery,
  useGetApiV1MaterialCategoryQuery,
  useLazyGetApiV1MaterialCategoryQuery,
  useGetApiV1MaterialAllQuery,
  useLazyGetApiV1MaterialAllQuery,
  usePutApiV1MaterialByMaterialIdReorderLevelMutation,
  useGetApiV1MaterialByMaterialIdStockLevelQuery,
  useLazyGetApiV1MaterialByMaterialIdStockLevelQuery,
  useGetApiV1MaterialByMaterialIdBatchesQuery,
  useLazyGetApiV1MaterialByMaterialIdBatchesQuery,
  useGetApiV1MaterialByMaterialIdInTransitQuery,
  useLazyGetApiV1MaterialByMaterialIdInTransitQuery,
  usePostApiV1MaterialBatchMutation,
  useGetApiV1MaterialBatchQuery,
  useLazyGetApiV1MaterialBatchQuery,
  useGetApiV1MaterialBatchByBatchIdQuery,
  useLazyGetApiV1MaterialBatchByBatchIdQuery,
  usePutApiV1MaterialBatchByBatchIdApproveMutation,
  useGetApiV1MaterialByMaterialIdStockAndWarehouseIdQuery,
  useLazyGetApiV1MaterialByMaterialIdStockAndWarehouseIdQuery,
  useGetApiV1MaterialByMaterialIdStockAcrossWarehousesQuery,
  useLazyGetApiV1MaterialByMaterialIdStockAcrossWarehousesQuery,
  useGetApiV1MaterialByMaterialIdStockPipelineQuery,
  useLazyGetApiV1MaterialByMaterialIdStockPipelineQuery,
  useGetApiV1MaterialByMaterialIdDepartmentStockAndQuantityQuery,
  useLazyGetApiV1MaterialByMaterialIdDepartmentStockAndQuantityQuery,
  usePutApiV1MaterialBatchStatusMutation,
  usePostApiV1MaterialBatchByBatchIdRequestRetestMutation,
  usePostApiV1MaterialBatchByBatchIdCompleteRetestMutation,
  usePostApiV1MaterialBatchSupplyMutation,
  useGetApiV1MaterialApprovedMaterialsQuery,
  useLazyGetApiV1MaterialApprovedMaterialsQuery,
  useGetApiV1MaterialDepartmentApprovedMaterialsQuery,
  useLazyGetApiV1MaterialDepartmentApprovedMaterialsQuery,
  useGetApiV1MaterialDepartmentApprovedMaterialsV2Query,
  useLazyGetApiV1MaterialDepartmentApprovedMaterialsV2Query,
  useGetApiV1MaterialByMaterialIdBatchesV2AndDepartmentIdQuery,
  useLazyGetApiV1MaterialByMaterialIdBatchesV2AndDepartmentIdQuery,
  useGetApiV1MaterialByMaterialIdStockWarehousesQuery,
  useLazyGetApiV1MaterialByMaterialIdStockWarehousesQuery,
  useGetApiV1MaterialByMaterialIdStockDepartmentsQuery,
  useLazyGetApiV1MaterialByMaterialIdStockDepartmentsQuery,
  usePostApiV1MaterialDepartmentMutation,
  useDeleteApiV1MaterialDepartmentMutation,
  useGetApiV1MaterialDepartmentQuery,
  useLazyGetApiV1MaterialDepartmentQuery,
  useGetApiV1MaterialDepartmentNotLinkedQuery,
  useLazyGetApiV1MaterialDepartmentNotLinkedQuery,
  useGetApiV1MaterialByMaterialIdUomQuery,
  useLazyGetApiV1MaterialByMaterialIdUomQuery,
  useGetApiV1MaterialHoldingQuery,
  useLazyGetApiV1MaterialHoldingQuery,
  usePostApiV1MaterialBatchesImportMutation,
  useGetApiV1MaterialBatchesExpiredQuery,
  useLazyGetApiV1MaterialBatchesExpiredQuery,
  useGetApiV1MaterialBatchesAboutToExpireQuery,
  useLazyGetApiV1MaterialBatchesAboutToExpireQuery,
  useGetApiV1MaterialMaterialSpecsNotLinkedQuery,
  useLazyGetApiV1MaterialMaterialSpecsNotLinkedQuery,
  useGetApiV1MaterialRejectsQuery,
  useLazyGetApiV1MaterialRejectsQuery,
  useGetApiV1MaterialByMaterialIdShelfQuery,
  useLazyGetApiV1MaterialByMaterialIdShelfQuery,
  useGetApiV1MaterialShelfQuery,
  useLazyGetApiV1MaterialShelfQuery,
  usePostApiV1MaterialDistributeMaterialMoveBatchMutation,
  useGetApiV1MaterialByMaterialIdReservedQuery,
  useLazyGetApiV1MaterialByMaterialIdReservedQuery,
  useGetApiV1MaterialDownloadStockQuery,
  useLazyGetApiV1MaterialDownloadStockQuery,
  useGetApiV1MaterialBatchesDistinctByWarehouseIdQuery,
  useLazyGetApiV1MaterialBatchesDistinctByWarehouseIdQuery,
  useGetApiV1MaterialBatchesDepartmentsQuery,
  useLazyGetApiV1MaterialBatchesDepartmentsQuery,
  useGetApiV1MaterialDiagnosticsInconsistenciesQuery,
  useLazyGetApiV1MaterialDiagnosticsInconsistenciesQuery,
  useGetApiV1MaterialByMaterialIdPurchaseUnitsQuery,
  useLazyGetApiV1MaterialByMaterialIdPurchaseUnitsQuery,
  usePostApiV1StockMigrationsMutation,
  useGetApiV1StockMigrationsQuery,
  useLazyGetApiV1StockMigrationsQuery,
  useGetApiV1StockMigrationsByIdQuery,
  useLazyGetApiV1StockMigrationsByIdQuery,
  useDeleteApiV1StockMigrationsByIdMutation,
  useGetApiV1StockMigrationsByIdLinesQuery,
  useLazyGetApiV1StockMigrationsByIdLinesQuery,
  usePutApiV1StockMigrationsByIdLinesMutation,
  usePutApiV1StockMigrationsByIdLinesAndLineIdMutation,
  usePutApiV1StockMigrationsByIdUnitsMutation,
  usePostApiV1StockMigrationsByIdRecheckMutation,
  useGetApiV1StockMigrationsByIdComparisonQuery,
  useLazyGetApiV1StockMigrationsByIdComparisonQuery,
  usePostApiV1StockMigrationsByIdApproveMutation,
  usePutApiV1MaterialBatchByBatchIdMigrationRetestDateMutation,
  usePostApiV1StockMigrationsTopUpsUploadMutation,
  usePostApiV1StockMigrationsTopUpsMutation,
  useGetApiV1MaterialBatchesStockReportQuery,
  useLazyGetApiV1MaterialBatchesStockReportQuery,
  useGetWhitePlaceboWorkspaceQuery,
  useLazyGetWhitePlaceboWorkspaceQuery,
  useSaveWhitePlaceboRecipeMutation,
  useListWhitePlaceboPreparationsQuery,
  useLazyListWhitePlaceboPreparationsQuery,
  useCreateWhitePlaceboPreparationMutation,
  useGetWhitePlaceboPreparationQuery,
  useLazyGetWhitePlaceboPreparationQuery,
  useIssueWhitePlaceboIngredientsMutation,
  useRecordWhitePlaceboOutputMutation,
  usePreviewStockMigrationMaterialLinksQuery,
  useLazyPreviewStockMigrationMaterialLinksQuery,
  useCreateStockMigrationMaterialLinksMutation,
  usePutApiV1MaterialBatchByBatchIdMigrationDetailsMutation,
  usePreviewRawUnstartReservationsQuery,
  useLazyPreviewRawUnstartReservationsQuery,
  useReleaseRawUnstartReservationsMutation,
  usePreviewPackagingUnstartReservationsQuery,
  useLazyPreviewPackagingUnstartReservationsQuery,
  useReleasePackagingUnstartReservationsMutation,
  useClearRawMaterialDensityMutation,
  useClearPackagingMaterialDensityMutation,
  useGetRawMaterialStockTraceQuery,
  useLazyGetRawMaterialStockTraceQuery,
  useGetPackagingMaterialStockTraceQuery,
  useLazyGetPackagingMaterialStockTraceQuery,
  useGetRawMaterialStockTracePrintQuery,
  useLazyGetRawMaterialStockTracePrintQuery,
  useGetPackagingMaterialStockTracePrintQuery,
  useLazyGetPackagingMaterialStockTracePrintQuery,
  usePreviewRawMaterialCountingUnitQuery,
  useLazyPreviewRawMaterialCountingUnitQuery,
  usePreviewPackagingMaterialCountingUnitQuery,
  useLazyPreviewPackagingMaterialCountingUnitQuery,
  useChangeRawMaterialCountingUnitMutation,
  useChangePackagingMaterialCountingUnitMutation,
} = injectedRtkApi;
