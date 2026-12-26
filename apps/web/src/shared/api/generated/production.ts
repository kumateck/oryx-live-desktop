import { api } from "../base-api";
const injectedRtkApi = api.injectEndpoints({
  endpoints: (build) => ({
    postApiV1ProductionOrders: build.mutation<
      PostApiV1ProductionOrdersApiResponse,
      PostApiV1ProductionOrdersApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "production-order", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/production-orders`,
        method: "POST",
        body: queryArg.domainEntitiesProductionOrdersCreateProductionOrderRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1ProductionOrders: build.query<
      GetApiV1ProductionOrdersApiResponse,
      GetApiV1ProductionOrdersApiArg
    >({
      providesTags: [{ type: "production-order", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-orders`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
          status: queryArg.status,
        },
      }),
    }),
    getApiV1ProductionOrdersById: build.query<
      GetApiV1ProductionOrdersByIdApiResponse,
      GetApiV1ProductionOrdersByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "production-order", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/production-orders/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1ProductionOrdersById: build.mutation<
      PutApiV1ProductionOrdersByIdApiResponse,
      PutApiV1ProductionOrdersByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-order", id: "LIST" }, { type: "production-order", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/production-orders/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesProductionOrdersCreateProductionOrderRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    deleteApiV1ProductionOrdersById: build.mutation<
      DeleteApiV1ProductionOrdersByIdApiResponse,
      DeleteApiV1ProductionOrdersByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-order", id: "LIST" }, { type: "production-order", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/production-orders/${queryArg.id}`,
        method: "DELETE",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1ProductionOrdersProformaInvoice: build.mutation<
      PostApiV1ProductionOrdersProformaInvoiceApiResponse,
      PostApiV1ProductionOrdersProformaInvoiceApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "production-order/proforma-invoice", id: "LIST" }, { type: "production-order", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/production-orders/proforma-invoice`,
        method: "POST",
        body: queryArg.domainEntitiesProformaInvoicesCreateProformaInvoice,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1ProductionOrdersProformaInvoice: build.query<
      GetApiV1ProductionOrdersProformaInvoiceApiResponse,
      GetApiV1ProductionOrdersProformaInvoiceApiArg
    >({
      providesTags: [{ type: "production-order/proforma-invoice", id: "LIST" }, { type: "production-order", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-orders/proforma-invoice`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          proformaInvoiceStatus: queryArg.proformaInvoiceStatus,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
          approved: queryArg.approved,
        },
      }),
    }),
    postApiV1ProductionOrdersProformaInvoiceByProformaInvoiceIdCustomer:
      build.mutation<
        PostApiV1ProductionOrdersProformaInvoiceByProformaInvoiceIdCustomerApiResponse,
        PostApiV1ProductionOrdersProformaInvoiceByProformaInvoiceIdCustomerApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-orders/proforma-invoice/${queryArg.proformaInvoiceId}/customer`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1ProductionOrdersProformaInvoiceByProformaInvoiceId: build.query<
      GetApiV1ProductionOrdersProformaInvoiceByProformaInvoiceIdApiResponse,
      GetApiV1ProductionOrdersProformaInvoiceByProformaInvoiceIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "production-order/proforma-invoice", id: queryArg.proformaInvoiceId }],
      query: (queryArg) => ({
        url: `/api/v1/production-orders/proforma-invoice/${queryArg.proformaInvoiceId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1ProductionOrdersProformaInvoiceById: build.mutation<
      PutApiV1ProductionOrdersProformaInvoiceByIdApiResponse,
      PutApiV1ProductionOrdersProformaInvoiceByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-order/proforma-invoice", id: "LIST" }, { type: "production-order", id: "LIST" }, { type: "production-order/proforma-invoice", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/production-orders/proforma-invoice/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesProformaInvoicesCreateProformaInvoice,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    deleteApiV1ProductionOrdersProformaInvoiceById: build.mutation<
      DeleteApiV1ProductionOrdersProformaInvoiceByIdApiResponse,
      DeleteApiV1ProductionOrdersProformaInvoiceByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-order/proforma-invoice", id: "LIST" }, { type: "production-order", id: "LIST" }, { type: "production-order/proforma-invoice", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/production-orders/proforma-invoice/${queryArg.id}`,
        method: "DELETE",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1ProductionOrdersInvoice: build.mutation<
      PostApiV1ProductionOrdersInvoiceApiResponse,
      PostApiV1ProductionOrdersInvoiceApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "production-order/invoice", id: "LIST" }, { type: "production-order", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/production-orders/invoice`,
        method: "POST",
        body: queryArg.domainEntitiesInvoicesCreateInvoice,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1ProductionOrdersInvoice: build.query<
      GetApiV1ProductionOrdersInvoiceApiResponse,
      GetApiV1ProductionOrdersInvoiceApiArg
    >({
      providesTags: [{ type: "production-order/invoice", id: "LIST" }, { type: "production-order", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-orders/invoice`,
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
    getApiV1ProductionOrdersInvoiceById: build.query<
      GetApiV1ProductionOrdersInvoiceByIdApiResponse,
      GetApiV1ProductionOrdersInvoiceByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "production-order/invoice", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/production-orders/invoice/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1ProductionOrdersInvoiceById: build.mutation<
      PutApiV1ProductionOrdersInvoiceByIdApiResponse,
      PutApiV1ProductionOrdersInvoiceByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-order/invoice", id: "LIST" }, { type: "production-order", id: "LIST" }, { type: "production-order/invoice", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/production-orders/invoice/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesInvoicesCreateInvoice,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    deleteApiV1ProductionOrdersInvoiceById: build.mutation<
      DeleteApiV1ProductionOrdersInvoiceByIdApiResponse,
      DeleteApiV1ProductionOrdersInvoiceByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-order/invoice", id: "LIST" }, { type: "production-order", id: "LIST" }, { type: "production-order/invoice", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/production-orders/invoice/${queryArg.id}`,
        method: "DELETE",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1ProductionOrdersAllocate: build.mutation<
      PostApiV1ProductionOrdersAllocateApiResponse,
      PostApiV1ProductionOrdersAllocateApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "production-order/allocate", id: "LIST" }, { type: "production-order", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/production-orders/allocate`,
        method: "POST",
        body: queryArg.domainEntitiesProductionOrdersAllocateProductionOrderRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1ProductionOrdersAllocate: build.query<
      GetApiV1ProductionOrdersAllocateApiResponse,
      GetApiV1ProductionOrdersAllocateApiArg
    >({
      providesTags: [{ type: "production-order/allocate", id: "LIST" }, { type: "production-order", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-orders/allocate`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
          productionOrderId: queryArg.productionOrderId,
          approved: queryArg.approved,
          customerId: queryArg.customerId,
          departmentId: queryArg.departmentId,
        },
      }),
    }),
    putApiV1ProductionOrdersAllocateByAllocateProductionOrderId: build.mutation<
      PutApiV1ProductionOrdersAllocateByAllocateProductionOrderIdApiResponse,
      PutApiV1ProductionOrdersAllocateByAllocateProductionOrderIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-order/allocate", id: "LIST" }, { type: "production-order", id: "LIST" }, { type: "production-order/allocate", id: queryArg.allocateProductionOrderId }]),
      query: (queryArg) => ({
        url: `/api/v1/production-orders/allocate/${queryArg.allocateProductionOrderId}`,
        method: "PUT",
        body: queryArg.domainEntitiesProductionOrdersAllocateProductionOrderRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1ProductionOrdersAllocateByAllocateProductionOrderId: build.query<
      GetApiV1ProductionOrdersAllocateByAllocateProductionOrderIdApiResponse,
      GetApiV1ProductionOrdersAllocateByAllocateProductionOrderIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "production-order/allocate", id: queryArg.allocateProductionOrderId }],
      query: (queryArg) => ({
        url: `/api/v1/production-orders/allocate/${queryArg.allocateProductionOrderId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1ProductionOrdersDeliverByAllocateProductionOrderId: build.mutation<
      PutApiV1ProductionOrdersDeliverByAllocateProductionOrderIdApiResponse,
      PutApiV1ProductionOrdersDeliverByAllocateProductionOrderIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-order/deliver", id: "LIST" }, { type: "production-order", id: "LIST" }, { type: "production-order/deliver", id: queryArg.allocateProductionOrderId }]),
      query: (queryArg) => ({
        url: `/api/v1/production-orders/deliver/${queryArg.allocateProductionOrderId}`,
        method: "PUT",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1ProductionOrdersLoadByAllocateProductionOrderId: build.mutation<
      PutApiV1ProductionOrdersLoadByAllocateProductionOrderIdApiResponse,
      PutApiV1ProductionOrdersLoadByAllocateProductionOrderIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-order/load", id: "LIST" }, { type: "production-order", id: "LIST" }, { type: "production-order/load", id: queryArg.allocateProductionOrderId }]),
      query: (queryArg) => ({
        url: `/api/v1/production-orders/load/${queryArg.allocateProductionOrderId}`,
        method: "PUT",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1ProductionOrdersByAllocateProductionOrderIdWaybill: build.mutation<
      PostApiV1ProductionOrdersByAllocateProductionOrderIdWaybillApiResponse,
      PostApiV1ProductionOrdersByAllocateProductionOrderIdWaybillApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-order", id: "LIST" }, { type: "production-order", id: queryArg.allocateProductionOrderId }]),
      query: (queryArg) => ({
        url: `/api/v1/production-orders/${queryArg.allocateProductionOrderId}/waybill`,
        method: "POST",
        body: queryArg.domainEntitiesProductionOrdersCreateProductionOrderWaybill,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1ProductionOrdersWaybill: build.query<
      GetApiV1ProductionOrdersWaybillApiResponse,
      GetApiV1ProductionOrdersWaybillApiArg
    >({
      providesTags: [{ type: "production-order/waybill", id: "LIST" }, { type: "production-order", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-orders/waybill`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
          allocateProductionOrderId: queryArg.allocateProductionOrderId,
        },
      }),
    }),
    getApiV1ProductionOrdersWaybillByProductionOrderWaybillId: build.query<
      GetApiV1ProductionOrdersWaybillByProductionOrderWaybillIdApiResponse,
      GetApiV1ProductionOrdersWaybillByProductionOrderWaybillIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "production-order/waybill", id: queryArg.productionOrderWaybillId }],
      query: (queryArg) => ({
        url: `/api/v1/production-orders/waybill/${queryArg.productionOrderWaybillId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1ProductionOrdersWaybillByAllocateProductionOrderIdCustomer:
      build.mutation<
        PostApiV1ProductionOrdersWaybillByAllocateProductionOrderIdCustomerApiResponse,
        PostApiV1ProductionOrdersWaybillByAllocateProductionOrderIdCustomerApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-orders/waybill/${queryArg.allocateProductionOrderId}/customer`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getProductionStepRecords: build.query<
      GetProductionStepRecordsApiResponse,
      GetProductionStepRecordsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "production-schedule/activity", id: queryArg.activityId }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/activity/${queryArg.activityId}/step/${queryArg.stepId}/records`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1ProductionSchedule: build.mutation<
      PostApiV1ProductionScheduleApiResponse,
      PostApiV1ProductionScheduleApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "production-schedule", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule`,
        method: "POST",
        body: queryArg.domainEntitiesProductionSchedulesCreateProductionScheduleRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1ProductionSchedule: build.query<
      GetApiV1ProductionScheduleApiResponse,
      GetApiV1ProductionScheduleApiArg
    >({
      providesTags: [{ type: "production-schedule", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule`,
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
    getApiV1ProductionScheduleByScheduleId: build.query<
      GetApiV1ProductionScheduleByScheduleIdApiResponse,
      GetApiV1ProductionScheduleByScheduleIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "production-schedule", id: queryArg.scheduleId }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/${queryArg.scheduleId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1ProductionScheduleByScheduleId: build.mutation<
      PutApiV1ProductionScheduleByScheduleIdApiResponse,
      PutApiV1ProductionScheduleByScheduleIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-schedule", id: "LIST" }, { type: "production-schedule", id: queryArg.scheduleId }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/${queryArg.scheduleId}`,
        method: "PUT",
        body: queryArg.domainEntitiesProductionSchedulesUpdateProductionScheduleRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    deleteApiV1ProductionScheduleByScheduleId: build.mutation<
      DeleteApiV1ProductionScheduleByScheduleIdApiResponse,
      DeleteApiV1ProductionScheduleByScheduleIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-schedule", id: "LIST" }, { type: "production-schedule", id: queryArg.scheduleId }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/${queryArg.scheduleId}`,
        method: "DELETE",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1ProductionScheduleProductionScheduleProductByProductionScheduleProductId:
      build.query<
        GetApiV1ProductionScheduleProductionScheduleProductByProductionScheduleProductIdApiResponse,
        GetApiV1ProductionScheduleProductionScheduleProductByProductionScheduleProductIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/production-schedule-product/${queryArg.productionScheduleProductId}`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    putApiV1ProductionScheduleByScheduleIdAddProducts: build.mutation<
      PutApiV1ProductionScheduleByScheduleIdAddProductsApiResponse,
      PutApiV1ProductionScheduleByScheduleIdAddProductsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-schedule", id: "LIST" }, { type: "production-schedule", id: queryArg.scheduleId }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/${queryArg.scheduleId}/add-products`,
        method: "PUT",
        body: queryArg.domainEntitiesProductionSchedulesAddProductsToScheduleRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    deleteApiV1ProductionScheduleProductByProductionScheduleProductId:
      build.mutation<
        DeleteApiV1ProductionScheduleProductByProductionScheduleProductIdApiResponse,
        DeleteApiV1ProductionScheduleProductByProductionScheduleProductIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/product/${queryArg.productionScheduleProductId}`,
          method: "DELETE",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1ProductionScheduleProductionStatus: build.query<
      GetApiV1ProductionScheduleProductionStatusApiResponse,
      GetApiV1ProductionScheduleProductionStatusApiArg
    >({
      providesTags: [{ type: "production-schedule/production-status", id: "LIST" }, { type: "production-schedule", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/production-status`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1ProductionScheduleByScheduleIdDetails: build.query<
      GetApiV1ProductionScheduleByScheduleIdDetailsApiResponse,
      GetApiV1ProductionScheduleByScheduleIdDetailsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "production-schedule", id: queryArg.scheduleId }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/${queryArg.scheduleId}/details`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1ProductionScheduleMaterialStockByProductionScheduleProductId:
      build.query<
        GetApiV1ProductionScheduleMaterialStockByProductionScheduleProductIdApiResponse,
        GetApiV1ProductionScheduleMaterialStockByProductionScheduleProductIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/material-stock/${queryArg.productionScheduleProductId}`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
          params: {
            status: queryArg.status,
          },
        }),
      }),
    getApiV1ProductionSchedulePackageMaterialStockByProductionScheduleProductId:
      build.query<
        GetApiV1ProductionSchedulePackageMaterialStockByProductionScheduleProductIdApiResponse,
        GetApiV1ProductionSchedulePackageMaterialStockByProductionScheduleProductIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/package-material-stock/${queryArg.productionScheduleProductId}`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
          params: {
            status: queryArg.status,
          },
        }),
      }),
    getApiV1ProductionScheduleByProductionScheduleProductIdMaterialsWithInsufficientStock:
      build.query<
        GetApiV1ProductionScheduleByProductionScheduleProductIdMaterialsWithInsufficientStockApiResponse,
        GetApiV1ProductionScheduleByProductionScheduleProductIdMaterialsWithInsufficientStockApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/${queryArg.productionScheduleProductId}/materials-with-insufficient-stock`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1ProductionScheduleByProductionScheduleProductIdPackageMaterialsWithInsufficientStock:
      build.query<
        GetApiV1ProductionScheduleByProductionScheduleProductIdPackageMaterialsWithInsufficientStockApiResponse,
        GetApiV1ProductionScheduleByProductionScheduleProductIdPackageMaterialsWithInsufficientStockApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/${queryArg.productionScheduleProductId}/package-materials-with-insufficient-stock`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1ProductionScheduleActivityStartByProductionScheduleProductId:
      build.mutation<
        PostApiV1ProductionScheduleActivityStartByProductionScheduleProductIdApiResponse,
        PostApiV1ProductionScheduleActivityStartByProductionScheduleProductIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/activity/start/${queryArg.productionScheduleProductId}`,
          method: "POST",
          body: queryArg.domainEntitiesProductionSchedulesStartProductionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1ProductionScheduleActivity: build.query<
      GetApiV1ProductionScheduleActivityApiResponse,
      GetApiV1ProductionScheduleActivityApiArg
    >({
      providesTags: [{ type: "production-schedule/activity", id: "LIST" }, { type: "production-schedule", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/activity`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          userIds: queryArg.userIds,
          status: queryArg.status,
          pageSize: queryArg.pageSize,
          page: queryArg.page,
          sortLabel: queryArg.sortLabel,
          sortDirection: queryArg.sortDirection,
        },
      }),
    }),
    getApiV1ProductionScheduleActivityByProductionActivityId: build.query<
      GetApiV1ProductionScheduleActivityByProductionActivityIdApiResponse,
      GetApiV1ProductionScheduleActivityByProductionActivityIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "production-schedule/activity", id: queryArg.productionActivityId }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/activity/${queryArg.productionActivityId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1ProductionScheduleActivityProductByProductionScheduleProductId:
      build.query<
        GetApiV1ProductionScheduleActivityProductByProductionScheduleProductIdApiResponse,
        GetApiV1ProductionScheduleActivityProductByProductionScheduleProductIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/activity/product/${queryArg.productionScheduleProductId}`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1ProductionScheduleActivityStatusGrouped: build.query<
      GetApiV1ProductionScheduleActivityStatusGroupedApiResponse,
      GetApiV1ProductionScheduleActivityStatusGroupedApiArg
    >({
      providesTags: [{ type: "production-schedule/activity", id: "LIST" }, { type: "production-schedule", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/activity/status-grouped`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1ProductionScheduleActivityOperationGrouped: build.query<
      GetApiV1ProductionScheduleActivityOperationGroupedApiResponse,
      GetApiV1ProductionScheduleActivityOperationGroupedApiArg
    >({
      providesTags: [{ type: "production-schedule/activity", id: "LIST" }, { type: "production-schedule", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/activity/operation-grouped`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          departmentId: queryArg.departmentId,
        },
      }),
    }),
    putApiV1ProductionScheduleActivityStepByProductionStepIdStatus:
      build.mutation<
        PutApiV1ProductionScheduleActivityStepByProductionStepIdStatusApiResponse,
        PutApiV1ProductionScheduleActivityStepByProductionStepIdStatusApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/activity-step/${queryArg.productionStepId}/status`,
          method: "PUT",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
          params: {
            status: queryArg.status,
          },
        }),
      }),
    getApiV1ProductionScheduleActivityStep: build.query<
      GetApiV1ProductionScheduleActivityStepApiResponse,
      GetApiV1ProductionScheduleActivityStepApiArg
    >({
      providesTags: [{ type: "production-schedule/activity-step", id: "LIST" }, { type: "production-schedule", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/activity-step`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          userIds: queryArg.userIds,
          status: queryArg.status,
          pageSize: queryArg.pageSize,
          page: queryArg.page,
          sortLabel: queryArg.sortLabel,
          sortDirection: queryArg.sortDirection,
        },
      }),
    }),
    getApiV1ProductionScheduleActivityStepByProductionActivityStepId:
      build.query<
        GetApiV1ProductionScheduleActivityStepByProductionActivityStepIdApiResponse,
        GetApiV1ProductionScheduleActivityStepByProductionActivityStepIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/activity-step/${queryArg.productionActivityStepId}`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1ProductionScheduleActivityStepStatusGrouped: build.query<
      GetApiV1ProductionScheduleActivityStepStatusGroupedApiResponse,
      GetApiV1ProductionScheduleActivityStepStatusGroupedApiArg
    >({
      providesTags: [{ type: "production-schedule/activity-step", id: "LIST" }, { type: "production-schedule", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/activity-step/status-grouped`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1ProductionScheduleActivityStepOperationGrouped: build.query<
      GetApiV1ProductionScheduleActivityStepOperationGroupedApiResponse,
      GetApiV1ProductionScheduleActivityStepOperationGroupedApiArg
    >({
      providesTags: [{ type: "production-schedule/activity-step", id: "LIST" }, { type: "production-schedule", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/activity-step/operation-grouped`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1ProductionScheduleManufacturing: build.mutation<
      PostApiV1ProductionScheduleManufacturingApiResponse,
      PostApiV1ProductionScheduleManufacturingApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "production-schedule/manufacturing", id: "LIST" }, { type: "production-schedule", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/manufacturing`,
        method: "POST",
        body: queryArg.domainEntitiesProductsProductionCreateBatchManufacturingRecord,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1ProductionScheduleManufacturing: build.query<
      GetApiV1ProductionScheduleManufacturingApiResponse,
      GetApiV1ProductionScheduleManufacturingApiArg
    >({
      providesTags: [{ type: "production-schedule/manufacturing", id: "LIST" }, { type: "production-schedule", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/manufacturing`,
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
    getApiV1ProductionScheduleManufacturingProductByProductionScheduleProductId:
      build.query<
        GetApiV1ProductionScheduleManufacturingProductByProductionScheduleProductIdApiResponse,
        GetApiV1ProductionScheduleManufacturingProductByProductionScheduleProductIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/manufacturing/product/${queryArg.productionScheduleProductId}`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1ProductionScheduleFinishedGoodsTransferNoteQuantity:
      build.mutation<
        PostApiV1ProductionScheduleFinishedGoodsTransferNoteQuantityApiResponse,
        PostApiV1ProductionScheduleFinishedGoodsTransferNoteQuantityApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/finished-goods-transfer-note/quantity`,
          method: "POST",
          body: queryArg.domainEntitiesMaterialsBatchCreateFinishedGoodsTransferNoteQuantityRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1ProductionScheduleFinishedGoodsTransferNoteBmrQuantityByBatchManufacturingRecordId:
      build.query<
        GetApiV1ProductionScheduleFinishedGoodsTransferNoteBmrQuantityByBatchManufacturingRecordIdApiResponse,
        GetApiV1ProductionScheduleFinishedGoodsTransferNoteBmrQuantityByBatchManufacturingRecordIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/finished-goods-transfer-note/bmr-quantity/${queryArg.batchManufacturingRecordId}`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1ProductionScheduleFinishedGoodsTransferNote: build.mutation<
      PostApiV1ProductionScheduleFinishedGoodsTransferNoteApiResponse,
      PostApiV1ProductionScheduleFinishedGoodsTransferNoteApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "production-schedule/finished-goods-transfer-note", id: "LIST" }, { type: "production-schedule", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/finished-goods-transfer-note`,
        method: "POST",
        body: queryArg.domainEntitiesMaterialsBatchCreateFinishedGoodsTransferNoteRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1ProductionScheduleFinishedGoodsTransferNote: build.query<
      GetApiV1ProductionScheduleFinishedGoodsTransferNoteApiResponse,
      GetApiV1ProductionScheduleFinishedGoodsTransferNoteApiArg
    >({
      providesTags: [{ type: "production-schedule/finished-goods-transfer-note", id: "LIST" }, { type: "production-schedule", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/finished-goods-transfer-note`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
          division: queryArg.division,
          onlyApproved: queryArg.onlyApproved,
          partial: queryArg.partial,
          fulfilled: queryArg.fulfilled,
          productDepartmentId: queryArg.productDepartmentId,
          returned: queryArg.returned,
        },
      }),
    }),
    getApiV1ProductionScheduleFinishedGoodsTransferNoteById: build.query<
      GetApiV1ProductionScheduleFinishedGoodsTransferNoteByIdApiResponse,
      GetApiV1ProductionScheduleFinishedGoodsTransferNoteByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "production-schedule/finished-goods-transfer-note", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/finished-goods-transfer-note/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1ProductionScheduleFinishedGoodsTransferNoteBmrByBatchManufacturingRecordId:
      build.query<
        GetApiV1ProductionScheduleFinishedGoodsTransferNoteBmrByBatchManufacturingRecordIdApiResponse,
        GetApiV1ProductionScheduleFinishedGoodsTransferNoteBmrByBatchManufacturingRecordIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/finished-goods-transfer-note/bmr/${queryArg.batchManufacturingRecordId}`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1ProductionScheduleFinishedGoodsTransferNoteByProductIdProduct:
      build.query<
        GetApiV1ProductionScheduleFinishedGoodsTransferNoteByProductIdProductApiResponse,
        GetApiV1ProductionScheduleFinishedGoodsTransferNoteByProductIdProductApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/finished-goods-transfer-note/${queryArg.productId}/product`,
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
    putApiV1ProductionScheduleById: build.mutation<
      PutApiV1ProductionScheduleByIdApiResponse,
      PutApiV1ProductionScheduleByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-schedule", id: "LIST" }, { type: "production-schedule", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesMaterialsBatchCreateFinishedGoodsTransferNoteRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1ProductionScheduleManufacturingByBatchManufacturingRecordId:
      build.query<
        GetApiV1ProductionScheduleManufacturingByBatchManufacturingRecordIdApiResponse,
        GetApiV1ProductionScheduleManufacturingByBatchManufacturingRecordIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/manufacturing/${queryArg.batchManufacturingRecordId}`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    putApiV1ProductionScheduleManufacturingById: build.mutation<
      PutApiV1ProductionScheduleManufacturingByIdApiResponse,
      PutApiV1ProductionScheduleManufacturingByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-schedule/manufacturing", id: "LIST" }, { type: "production-schedule", id: "LIST" }, { type: "production-schedule/manufacturing", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/manufacturing/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesProductsProductionUpdateBatchManufacturingRecord,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1ProductionScheduleManufacturingIssueById: build.mutation<
      PutApiV1ProductionScheduleManufacturingIssueByIdApiResponse,
      PutApiV1ProductionScheduleManufacturingIssueByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-schedule/manufacturing", id: "LIST" }, { type: "production-schedule", id: "LIST" }, { type: "production-schedule/manufacturing", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/manufacturing/issue/${queryArg.id}`,
        method: "PUT",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1ProductionSchedulePackaging: build.mutation<
      PostApiV1ProductionSchedulePackagingApiResponse,
      PostApiV1ProductionSchedulePackagingApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "production-schedule/packaging", id: "LIST" }, { type: "production-schedule", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/packaging`,
        method: "POST",
        body: queryArg.domainEntitiesProductsProductionCreateBatchPackagingRecord,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1ProductionSchedulePackaging: build.query<
      GetApiV1ProductionSchedulePackagingApiResponse,
      GetApiV1ProductionSchedulePackagingApiArg
    >({
      providesTags: [{ type: "production-schedule/packaging", id: "LIST" }, { type: "production-schedule", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/packaging`,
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
    getApiV1ProductionSchedulePackagingById: build.query<
      GetApiV1ProductionSchedulePackagingByIdApiResponse,
      GetApiV1ProductionSchedulePackagingByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "production-schedule/packaging", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/packaging/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1ProductionSchedulePackagingById: build.mutation<
      PutApiV1ProductionSchedulePackagingByIdApiResponse,
      PutApiV1ProductionSchedulePackagingByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-schedule/packaging", id: "LIST" }, { type: "production-schedule", id: "LIST" }, { type: "production-schedule/packaging", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/packaging/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesProductsProductionUpdateBatchPackagingRecord,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1ProductionSchedulePackagingIssueById: build.mutation<
      PutApiV1ProductionSchedulePackagingIssueByIdApiResponse,
      PutApiV1ProductionSchedulePackagingIssueByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-schedule/packaging", id: "LIST" }, { type: "production-schedule", id: "LIST" }, { type: "production-schedule/packaging", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/packaging/issue/${queryArg.id}`,
        method: "PUT",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1ProductionScheduleStockTransfer: build.mutation<
      PostApiV1ProductionScheduleStockTransferApiResponse,
      PostApiV1ProductionScheduleStockTransferApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "production-schedule/stock-transfer", id: "LIST" }, { type: "production-schedule", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/stock-transfer`,
        method: "POST",
        body: queryArg.domainEntitiesProductionSchedulesStockTransfersRequestCreateStockTransferRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1ProductionScheduleStockTransfer: build.query<
      GetApiV1ProductionScheduleStockTransferApiResponse,
      GetApiV1ProductionScheduleStockTransferApiArg
    >({
      providesTags: [{ type: "production-schedule/stock-transfer", id: "LIST" }, { type: "production-schedule", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/stock-transfer`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          fromDepartmentId: queryArg.fromDepartmentId,
          toDepartmentId: queryArg.toDepartmentId,
          materialId: queryArg.materialId,
        },
      }),
    }),
    getApiV1ProductionScheduleStockTransferUser: build.query<
      GetApiV1ProductionScheduleStockTransferUserApiResponse,
      GetApiV1ProductionScheduleStockTransferUserApiArg
    >({
      providesTags: [{ type: "production-schedule/stock-transfer", id: "LIST" }, { type: "production-schedule", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/stock-transfer/user`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
          status: queryArg.status,
          toDepartmentId: queryArg.toDepartmentId,
        },
      }),
    }),
    getApiV1ProductionScheduleStockTransferInBound: build.query<
      GetApiV1ProductionScheduleStockTransferInBoundApiResponse,
      GetApiV1ProductionScheduleStockTransferInBoundApiArg
    >({
      providesTags: [{ type: "production-schedule/stock-transfer", id: "LIST" }, { type: "production-schedule", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/stock-transfer/in-bound`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
          status: queryArg.status,
          toDepartmentId: queryArg.toDepartmentId,
        },
      }),
    }),
    getApiV1ProductionScheduleStockTransferOutBound: build.query<
      GetApiV1ProductionScheduleStockTransferOutBoundApiResponse,
      GetApiV1ProductionScheduleStockTransferOutBoundApiArg
    >({
      providesTags: [{ type: "production-schedule/stock-transfer", id: "LIST" }, { type: "production-schedule", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/stock-transfer/out-bound`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
          status: queryArg.status,
          fromDepartmentId: queryArg.fromDepartmentId,
        },
      }),
    }),
    getApiV1ProductionScheduleStockTransferByStockTransferId: build.query<
      GetApiV1ProductionScheduleStockTransferByStockTransferIdApiResponse,
      GetApiV1ProductionScheduleStockTransferByStockTransferIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "production-schedule/stock-transfer", id: queryArg.stockTransferId }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/stock-transfer/${queryArg.stockTransferId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1ProductionScheduleStockTransferApproveByStockTransferId:
      build.mutation<
        PutApiV1ProductionScheduleStockTransferApproveByStockTransferIdApiResponse,
        PutApiV1ProductionScheduleStockTransferApproveByStockTransferIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/stock-transfer/approve/${queryArg.stockTransferId}`,
          method: "PUT",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    putApiV1ProductionScheduleStockTransferRejectByStockTransferId:
      build.mutation<
        PutApiV1ProductionScheduleStockTransferRejectByStockTransferIdApiResponse,
        PutApiV1ProductionScheduleStockTransferRejectByStockTransferIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/stock-transfer/reject/${queryArg.stockTransferId}`,
          method: "PUT",
          body: queryArg.domainEntitiesProductionSchedulesStockTransfersRequestRejectStockTransferRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1ProductionScheduleStockTransferBatchByStockTransferId: build.query<
      GetApiV1ProductionScheduleStockTransferBatchByStockTransferIdApiResponse,
      GetApiV1ProductionScheduleStockTransferBatchByStockTransferIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "production-schedule/stock-transfer", id: queryArg.stockTransferId }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/stock-transfer/batch/${queryArg.stockTransferId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1ProductionScheduleStockTransferIssueByStockTransferId:
      build.mutation<
        PutApiV1ProductionScheduleStockTransferIssueByStockTransferIdApiResponse,
        PutApiV1ProductionScheduleStockTransferIssueByStockTransferIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/stock-transfer/issue/${queryArg.stockTransferId}`,
          method: "PUT",
          body: queryArg.body,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1ProductionScheduleFinalPacking: build.mutation<
      PostApiV1ProductionScheduleFinalPackingApiResponse,
      PostApiV1ProductionScheduleFinalPackingApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "production-schedule/final-packing", id: "LIST" }, { type: "production-schedule", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/final-packing`,
        method: "POST",
        body: queryArg.domainEntitiesProductionSchedulesPackingCreateFinalPacking,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1ProductionScheduleFinalPacking: build.query<
      GetApiV1ProductionScheduleFinalPackingApiResponse,
      GetApiV1ProductionScheduleFinalPackingApiArg
    >({
      providesTags: [{ type: "production-schedule/final-packing", id: "LIST" }, { type: "production-schedule", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/final-packing`,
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
    getApiV1ProductionScheduleFinalPackingByFinalPackingId: build.query<
      GetApiV1ProductionScheduleFinalPackingByFinalPackingIdApiResponse,
      GetApiV1ProductionScheduleFinalPackingByFinalPackingIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "production-schedule/final-packing", id: queryArg.finalPackingId }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/final-packing/${queryArg.finalPackingId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1ProductionScheduleFinalPackingByFinalPackingId: build.mutation<
      PutApiV1ProductionScheduleFinalPackingByFinalPackingIdApiResponse,
      PutApiV1ProductionScheduleFinalPackingByFinalPackingIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-schedule/final-packing", id: "LIST" }, { type: "production-schedule", id: "LIST" }, { type: "production-schedule/final-packing", id: queryArg.finalPackingId }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/final-packing/${queryArg.finalPackingId}`,
        method: "PUT",
        body: queryArg.domainEntitiesProductionSchedulesPackingCreateFinalPacking,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    deleteApiV1ProductionScheduleFinalPackingByFinalPackingId: build.mutation<
      DeleteApiV1ProductionScheduleFinalPackingByFinalPackingIdApiResponse,
      DeleteApiV1ProductionScheduleFinalPackingByFinalPackingIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-schedule/final-packing", id: "LIST" }, { type: "production-schedule", id: "LIST" }, { type: "production-schedule/final-packing", id: queryArg.finalPackingId }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/final-packing/${queryArg.finalPackingId}`,
        method: "DELETE",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1ProductionScheduleFinalPackingProductByProductionScheduleProductId:
      build.query<
        GetApiV1ProductionScheduleFinalPackingProductByProductionScheduleProductIdApiResponse,
        GetApiV1ProductionScheduleFinalPackingProductByProductionScheduleProductIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/final-packing/product/${queryArg.productionScheduleProductId}`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1ProductionScheduleStockRequisitionRawByProductionScheduleProductId:
      build.query<
        GetApiV1ProductionScheduleStockRequisitionRawByProductionScheduleProductIdApiResponse,
        GetApiV1ProductionScheduleStockRequisitionRawByProductionScheduleProductIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/stock-requisition/raw/${queryArg.productionScheduleProductId}`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1ProductionScheduleStockRequisitionPackageByProductionScheduleProductId:
      build.query<
        GetApiV1ProductionScheduleStockRequisitionPackageByProductionScheduleProductIdApiResponse,
        GetApiV1ProductionScheduleStockRequisitionPackageByProductionScheduleProductIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/stock-requisition/package/${queryArg.productionScheduleProductId}`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1ProductionScheduleReturnBeforeProduction: build.mutation<
      PostApiV1ProductionScheduleReturnBeforeProductionApiResponse,
      PostApiV1ProductionScheduleReturnBeforeProductionApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "production-schedule/return-before-production", id: "LIST" }, { type: "production-schedule", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/return-before-production`,
        method: "POST",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          productionScheduleProductId: queryArg.productionScheduleProductId,
          reason: queryArg.reason,
        },
      }),
    }),
    postApiV1ProductionScheduleReturnAfterProduction: build.mutation<
      PostApiV1ProductionScheduleReturnAfterProductionApiResponse,
      PostApiV1ProductionScheduleReturnAfterProductionApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "production-schedule/return-after-production", id: "LIST" }, { type: "production-schedule", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/return-after-production`,
        method: "POST",
        body: queryArg.body,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          productionScheduleProductId: queryArg.productionScheduleProductId,
        },
      }),
    }),
    getApiV1ProductionScheduleMaterialReturnNote: build.query<
      GetApiV1ProductionScheduleMaterialReturnNoteApiResponse,
      GetApiV1ProductionScheduleMaterialReturnNoteApiArg
    >({
      providesTags: [{ type: "production-schedule/material-return-note", id: "LIST" }, { type: "production-schedule", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/material-return-note`,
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
    getApiV1ProductionScheduleMaterialReturnNoteByMaterialReturnNoteId:
      build.query<
        GetApiV1ProductionScheduleMaterialReturnNoteByMaterialReturnNoteIdApiResponse,
        GetApiV1ProductionScheduleMaterialReturnNoteByMaterialReturnNoteIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/material-return-note/${queryArg.materialReturnNoteId}`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    putApiV1ProductionScheduleMaterialReturnNoteCompleteByMaterialReturnNoteId:
      build.mutation<
        PutApiV1ProductionScheduleMaterialReturnNoteCompleteByMaterialReturnNoteIdApiResponse,
        PutApiV1ProductionScheduleMaterialReturnNoteCompleteByMaterialReturnNoteIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/material-return-note/complete/${queryArg.materialReturnNoteId}`,
          method: "PUT",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1ProductionScheduleExtraPackingByProductionScheduleProductId:
      build.mutation<
        PostApiV1ProductionScheduleExtraPackingByProductionScheduleProductIdApiResponse,
        PostApiV1ProductionScheduleExtraPackingByProductionScheduleProductIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/extra-packing/${queryArg.productionScheduleProductId}`,
          method: "POST",
          body: queryArg.body,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1ProductionScheduleExtraPacking: build.query<
      GetApiV1ProductionScheduleExtraPackingApiResponse,
      GetApiV1ProductionScheduleExtraPackingApiArg
    >({
      providesTags: [{ type: "production-schedule/extra-packing", id: "LIST" }, { type: "production-schedule", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/extra-packing`,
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
    getApiV1ProductionScheduleExtraPackingByProductionExtraPackingId:
      build.query<
        GetApiV1ProductionScheduleExtraPackingByProductionExtraPackingIdApiResponse,
        GetApiV1ProductionScheduleExtraPackingByProductionExtraPackingIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/extra-packing/${queryArg.productionExtraPackingId}`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1ProductionScheduleExtraPackingByProductByProductionScheduleProductId:
      build.query<
        GetApiV1ProductionScheduleExtraPackingByProductByProductionScheduleProductIdApiResponse,
        GetApiV1ProductionScheduleExtraPackingByProductByProductionScheduleProductIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/extra-packing/by-product/${queryArg.productionScheduleProductId}`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1ProductionScheduleExtraPackingBatchesToSupplyByExtraPackingMaterialId:
      build.query<
        GetApiV1ProductionScheduleExtraPackingBatchesToSupplyByExtraPackingMaterialIdApiResponse,
        GetApiV1ProductionScheduleExtraPackingBatchesToSupplyByExtraPackingMaterialIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/extra-packing/batches-to-supply/${queryArg.extraPackingMaterialId}`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1ProductionScheduleExtraPackingApproveByProductionExtraPackingId:
      build.mutation<
        PostApiV1ProductionScheduleExtraPackingApproveByProductionExtraPackingIdApiResponse,
        PostApiV1ProductionScheduleExtraPackingApproveByProductionExtraPackingIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/extra-packing/approve/${queryArg.productionExtraPackingId}`,
          method: "POST",
          body: queryArg.body,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1ProductionScheduleApprovedProducts: build.query<
      GetApiV1ProductionScheduleApprovedProductsApiResponse,
      GetApiV1ProductionScheduleApprovedProductsApiArg
    >({
      providesTags: [{ type: "production-schedule/approved-product", id: "LIST" }, { type: "production-schedule", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/approved-products`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1ProductionScheduleApprovedProductsProductByProductId: build.query<
      GetApiV1ProductionScheduleApprovedProductsProductByProductIdApiResponse,
      GetApiV1ProductionScheduleApprovedProductsProductByProductIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "production-schedule/approved-product", id: queryArg.productId }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/approved-products/product/${queryArg.productId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1ProductionScheduleApprovedProductsByProductId: build.query<
      GetApiV1ProductionScheduleApprovedProductsByProductIdApiResponse,
      GetApiV1ProductionScheduleApprovedProductsByProductIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "production-schedule/approved-product", id: queryArg.productId }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/approved-products/${queryArg.productId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1ProductionScheduleSummaryReport: build.query<
      GetApiV1ProductionScheduleSummaryReportApiResponse,
      GetApiV1ProductionScheduleSummaryReportApiArg
    >({
      providesTags: [{ type: "production-schedule/summary-report", id: "LIST" }, { type: "production-schedule", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/summary-report`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          startDate: queryArg.startDate,
          endDate: queryArg.endDate,
          productId: queryArg.productId,
          marketTypeId: queryArg.marketTypeId,
        },
      }),
    }),
    getApiV1ProductionScheduleDetailedReport: build.query<
      GetApiV1ProductionScheduleDetailedReportApiResponse,
      GetApiV1ProductionScheduleDetailedReportApiArg
    >({
      providesTags: [{ type: "production-schedule/detailed-report", id: "LIST" }, { type: "production-schedule", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/detailed-report`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          startDate: queryArg.startDate,
          endDate: queryArg.endDate,
          productId: queryArg.productId,
          marketTypeId: queryArg.marketTypeId,
        },
      }),
    }),
    getApiV1ProductionScheduleForecast: build.query<
      GetApiV1ProductionScheduleForecastApiResponse,
      GetApiV1ProductionScheduleForecastApiArg
    >({
      providesTags: [{ type: "production-schedule/forecast", id: "LIST" }, { type: "production-schedule", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/forecast`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          productId: queryArg.productId,
          numberOfBatches: queryArg.numberOfBatches,
          productPackingId: queryArg.productPackingId,
          batchSize: queryArg.batchSize,
        },
      }),
    }),
    postApiV1WorkOrder: build.mutation<
      PostApiV1WorkOrderApiResponse,
      PostApiV1WorkOrderApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "work-order", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/work-order`,
        method: "POST",
        body: queryArg.domainEntitiesWorkOrdersCreateWorkOrderRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          userId: queryArg.userId,
        },
      }),
    }),
    getApiV1WorkOrderByWorkOrderId: build.query<
      GetApiV1WorkOrderByWorkOrderIdApiResponse,
      GetApiV1WorkOrderByWorkOrderIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "work-order", id: queryArg.workOrderId }],
      query: (queryArg) => ({
        url: `/api/v1/work-order/${queryArg.workOrderId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1WorkOrderByWorkOrderId: build.mutation<
      PutApiV1WorkOrderByWorkOrderIdApiResponse,
      PutApiV1WorkOrderByWorkOrderIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "work-order", id: "LIST" }, { type: "work-order", id: queryArg.workOrderId }]),
      query: (queryArg) => ({
        url: `/api/v1/work-order/${queryArg.workOrderId}`,
        method: "PUT",
        body: queryArg.domainEntitiesWorkOrdersUpdateWorkOrderRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          userId: queryArg.userId,
        },
      }),
    }),
    deleteApiV1WorkOrderByWorkOrderId: build.mutation<
      DeleteApiV1WorkOrderByWorkOrderIdApiResponse,
      DeleteApiV1WorkOrderByWorkOrderIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "work-order", id: "LIST" }, { type: "work-order", id: queryArg.workOrderId }]),
      query: (queryArg) => ({
        url: `/api/v1/work-order/${queryArg.workOrderId}`,
        method: "DELETE",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          userId: queryArg.userId,
        },
      }),
    }),
    postApiV1ProductionScheduleActivityByProductionActivityIdRepairProcedure:
      build.mutation<
        PostApiV1ProductionScheduleActivityByProductionActivityIdRepairProcedureApiResponse,
        PostApiV1ProductionScheduleActivityByProductionActivityIdRepairProcedureApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/activity/${queryArg.productionActivityId}/repair-procedure`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    previewIssuedMaterialRepair: build.query<
      PreviewIssuedMaterialRepairApiResponse,
      PreviewIssuedMaterialRepairApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "production-schedule", id: queryArg.batchId }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/${queryArg.batchId}/issued-material-repair/${queryArg.kind}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    applyIssuedMaterialRepair: build.mutation<
      ApplyIssuedMaterialRepairApiResponse,
      ApplyIssuedMaterialRepairApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-schedule", id: "LIST" }, { type: "production-schedule", id: queryArg.batchId }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/${queryArg.batchId}/issued-material-repair/${queryArg.kind}`,
        method: "POST",
        body: queryArg.domainEntitiesProductsProductionApplyIssuedMaterialRepairRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    previewProductionUnstart: build.query<
      PreviewProductionUnstartApiResponse,
      PreviewProductionUnstartApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "production-schedule/activity", id: queryArg.activityId }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/activity/${queryArg.activityId}/unstart`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    applyProductionUnstart: build.mutation<
      ApplyProductionUnstartApiResponse,
      ApplyProductionUnstartApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-schedule/activity", id: "LIST" }, { type: "production-schedule", id: "LIST" }, { type: "production-schedule/activity", id: queryArg.activityId }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/activity/${queryArg.activityId}/unstart`,
        method: "POST",
        body: queryArg.domainEntitiesProductsProductionProductionUnstartRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    previewProductionBomRepair: build.query<
      PreviewProductionBomRepairApiResponse,
      PreviewProductionBomRepairApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "production-schedule/activity", id: queryArg.activityId }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/activity/${queryArg.activityId}/repair-bom/preview`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    applyProductionBomRepair: build.mutation<
      ApplyProductionBomRepairApiResponse,
      ApplyProductionBomRepairApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-schedule/activity", id: "LIST" }, { type: "production-schedule", id: "LIST" }, { type: "production-schedule/activity", id: queryArg.activityId }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/activity/${queryArg.activityId}/repair-bom`,
        method: "POST",
        body: queryArg.domainEntitiesProductsProductionApplyProductionMaterialRepair,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    previewProductionPackagingRepair: build.query<
      PreviewProductionPackagingRepairApiResponse,
      PreviewProductionPackagingRepairApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "production-schedule/activity", id: queryArg.activityId }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/activity/${queryArg.activityId}/repair-packaging/preview`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    applyProductionPackagingRepair: build.mutation<
      ApplyProductionPackagingRepairApiResponse,
      ApplyProductionPackagingRepairApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-schedule/activity", id: "LIST" }, { type: "production-schedule", id: "LIST" }, { type: "production-schedule/activity", id: queryArg.activityId }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/activity/${queryArg.activityId}/repair-packaging`,
        method: "POST",
        body: queryArg.domainEntitiesProductsProductionApplyProductionMaterialRepair,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    listIssuedBmrRecords: build.query<
      ListIssuedBmrRecordsApiResponse,
      ListIssuedBmrRecordsApiArg
    >({
      providesTags: [{ type: "issued-bmr", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/issued-bmrs`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
          departmentId: queryArg.departmentId,
          productId: queryArg.productId,
          issuedFrom: queryArg.issuedFrom,
          issuedTo: queryArg.issuedTo,
        },
      }),
    }),
    getIssuedBmrHistory: build.query<
      GetIssuedBmrHistoryApiResponse,
      GetIssuedBmrHistoryApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "issued-bmr", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/issued-bmrs/${queryArg.id}/history`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    correctIssuedBmrBatchNumber: build.mutation<
      CorrectIssuedBmrBatchNumberApiResponse,
      CorrectIssuedBmrBatchNumberApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "issued-bmr", id: "LIST" }, { type: "issued-bmr", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/issued-bmrs/${queryArg.id}/batch-number`,
        method: "PUT",
        body: queryArg.domainEntitiesProductsProductionCorrectIssuedBmrNumber,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    requestIssuedBmrRevision: build.mutation<
      RequestIssuedBmrRevisionApiResponse,
      RequestIssuedBmrRevisionApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "issued-bmr", id: "LIST" }, { type: "issued-bmr", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/issued-bmrs/${queryArg.id}/revisions`,
        method: "POST",
        body: queryArg.domainEntitiesProductsProductionRequestIssuedBmrRevision,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    reviewIssuedBmrRevision: build.mutation<
      ReviewIssuedBmrRevisionApiResponse,
      ReviewIssuedBmrRevisionApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "issued-bmr", id: "LIST" }, { type: "issued-bmr", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/issued-bmrs/${queryArg.id}/revisions/${queryArg.revisionId}/review`,
        method: "POST",
        body: queryArg.domainEntitiesProductsProductionReviewIssuedBmrRevision,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    previewScheduleProductRepair: build.query<
      PreviewScheduleProductRepairApiResponse,
      PreviewScheduleProductRepairApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "production-schedule", id: queryArg.scheduleId }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/${queryArg.scheduleId}/product/${queryArg.productId}/repair/${queryArg.kind}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    applyScheduleProductRepair: build.mutation<
      ApplyScheduleProductRepairApiResponse,
      ApplyScheduleProductRepairApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-schedule", id: "LIST" }, { type: "production-schedule", id: queryArg.scheduleId }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/${queryArg.scheduleId}/product/${queryArg.productId}/repair/${queryArg.kind}`,
        method: "POST",
        body: queryArg.domainEntitiesProductsProductionApplyScheduleRepair,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    previewReservationRepair: build.query<
      PreviewReservationRepairApiResponse,
      PreviewReservationRepairApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "production-schedule", id: queryArg.batchId }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/${queryArg.batchId}/reservation-repair`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    applyReservationRepair: build.mutation<
      ApplyReservationRepairApiResponse,
      ApplyReservationRepairApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-schedule", id: "LIST" }, { type: "production-schedule", id: queryArg.batchId }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/${queryArg.batchId}/reservation-repair`,
        method: "POST",
        body: queryArg.domainEntitiesProductsProductionReservationRepairRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    listUpcomingBatchIssues: build.query<
      ListUpcomingBatchIssuesApiResponse,
      ListUpcomingBatchIssuesApiArg
    >({
      providesTags: [{ type: "upcoming-batch-issue", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/upcoming-batch-issues`,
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
    listUpcomingBatchAlternatives: build.query<
      ListUpcomingBatchAlternativesApiResponse,
      ListUpcomingBatchAlternativesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "upcoming-batch-issue", id: queryArg.productionScheduleProductId }],
      query: (queryArg) => ({
        url: `/api/v1/upcoming-batch-issues/${queryArg.productionScheduleProductId}/alternative-batches`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getIssuedBmrRegister: build.query<
      GetIssuedBmrRegisterApiResponse,
      GetIssuedBmrRegisterApiArg
    >({
      providesTags: [{ type: "issued-bmr/register", id: "LIST" }, { type: "issued-bmr", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/issued-bmrs/register`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          searchQuery: queryArg.searchQuery,
          departmentId: queryArg.departmentId,
          productId: queryArg.productId,
          issuedFrom: queryArg.issuedFrom,
          issuedTo: queryArg.issuedTo,
        },
      }),
    }),
    postApiV1FinishedGoodsProformasByIdVerifyPo: build.mutation<
      PostApiV1FinishedGoodsProformasByIdVerifyPoApiResponse,
      PostApiV1FinishedGoodsProformasByIdVerifyPoApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finished-good/proforma", id: "LIST" }, { type: "finished-good", id: "LIST" }, { type: "finished-good/proforma", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/proformas/${queryArg.id}/verify-po`,
        method: "POST",
        body: queryArg.domainEntitiesProformaInvoicesVerifyFinishedGoodsCustomerPoRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinishedGoodsAllocationsByIdClearance: build.mutation<
      PostApiV1FinishedGoodsAllocationsByIdClearanceApiResponse,
      PostApiV1FinishedGoodsAllocationsByIdClearanceApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finished-good/allocation", id: "LIST" }, { type: "finished-good", id: "LIST" }, { type: "finished-good/allocation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/allocations/${queryArg.id}/clearance`,
        method: "POST",
        body: queryArg.domainEntitiesProductionOrdersClearFinishedGoodsDispatchRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinishedGoodsAllocationsByIdDispatch: build.mutation<
      PostApiV1FinishedGoodsAllocationsByIdDispatchApiResponse,
      PostApiV1FinishedGoodsAllocationsByIdDispatchApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finished-good/allocation", id: "LIST" }, { type: "finished-good", id: "LIST" }, { type: "finished-good/allocation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/allocations/${queryArg.id}/dispatch`,
        method: "POST",
        body: queryArg.domainEntitiesProductionOrdersDispatchFinishedGoodsRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinishedGoodsAllocationsByIdDelivery: build.mutation<
      PostApiV1FinishedGoodsAllocationsByIdDeliveryApiResponse,
      PostApiV1FinishedGoodsAllocationsByIdDeliveryApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finished-good/allocation", id: "LIST" }, { type: "finished-good", id: "LIST" }, { type: "finished-good/allocation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/allocations/${queryArg.id}/delivery`,
        method: "POST",
        body: queryArg.domainEntitiesProductionOrdersDeliverFinishedGoodsRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinishedGoodsTransfersByIdHold: build.mutation<
      PostApiV1FinishedGoodsTransfersByIdHoldApiResponse,
      PostApiV1FinishedGoodsTransfersByIdHoldApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finished-good/transfer", id: "LIST" }, { type: "finished-good", id: "LIST" }, { type: "finished-good/transfer", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/transfers/${queryArg.id}/hold`,
        method: "POST",
        body: queryArg.domainEntitiesFinishedGoodsRecallEvidenceRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinishedGoodsTransfersByIdReleaseHold: build.mutation<
      PostApiV1FinishedGoodsTransfersByIdReleaseHoldApiResponse,
      PostApiV1FinishedGoodsTransfersByIdReleaseHoldApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finished-good/transfer", id: "LIST" }, { type: "finished-good", id: "LIST" }, { type: "finished-good/transfer", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/transfers/${queryArg.id}/release-hold`,
        method: "POST",
        body: queryArg.domainEntitiesFinishedGoodsRecallEvidenceRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinishedGoodsRecalls: build.query<
      GetApiV1FinishedGoodsRecallsApiResponse,
      GetApiV1FinishedGoodsRecallsApiArg
    >({
      providesTags: [{ type: "finished-good/recall", id: "LIST" }, { type: "finished-good", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/recalls`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          searchQuery: queryArg.searchQuery,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          division: queryArg.division,
          departmentId: queryArg.departmentId,
        },
      }),
    }),
    postApiV1FinishedGoodsRecalls: build.mutation<
      PostApiV1FinishedGoodsRecallsApiResponse,
      PostApiV1FinishedGoodsRecallsApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "finished-good/recall", id: "LIST" }, { type: "finished-good", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/recalls`,
        method: "POST",
        body: queryArg.domainEntitiesFinishedGoodsCreateFinishedGoodsRecallRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinishedGoodsRecallsById: build.query<
      GetApiV1FinishedGoodsRecallsByIdApiResponse,
      GetApiV1FinishedGoodsRecallsByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finished-good/recall", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/recalls/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinishedGoodsRecallsByIdPrint: build.query<
      GetApiV1FinishedGoodsRecallsByIdPrintApiResponse,
      GetApiV1FinishedGoodsRecallsByIdPrintApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finished-good/recall", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/recalls/${queryArg.id}/print`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinishedGoodsRecallsByIdContacts: build.mutation<
      PostApiV1FinishedGoodsRecallsByIdContactsApiResponse,
      PostApiV1FinishedGoodsRecallsByIdContactsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finished-good/recall", id: "LIST" }, { type: "finished-good", id: "LIST" }, { type: "finished-good/recall", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/recalls/${queryArg.id}/contacts`,
        method: "POST",
        body: queryArg.domainEntitiesFinishedGoodsRecordRecallContactRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinishedGoodsRecallsByIdRecoveries: build.mutation<
      PostApiV1FinishedGoodsRecallsByIdRecoveriesApiResponse,
      PostApiV1FinishedGoodsRecallsByIdRecoveriesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finished-good/recall", id: "LIST" }, { type: "finished-good", id: "LIST" }, { type: "finished-good/recall", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/recalls/${queryArg.id}/recoveries`,
        method: "POST",
        body: queryArg.domainEntitiesFinishedGoodsRecordRecallRecoveryRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinishedGoodsRecallsByIdRecoveriesAndRecoveryIdDispose:
      build.mutation<
        PostApiV1FinishedGoodsRecallsByIdRecoveriesAndRecoveryIdDisposeApiResponse,
        PostApiV1FinishedGoodsRecallsByIdRecoveriesAndRecoveryIdDisposeApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finished-goods/recalls/${queryArg.id}/recoveries/${queryArg.recoveryId}/dispose`,
          method: "POST",
          body: queryArg.domainEntitiesFinishedGoodsRecallEvidenceRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinishedGoodsRecallsByIdClose: build.mutation<
      PostApiV1FinishedGoodsRecallsByIdCloseApiResponse,
      PostApiV1FinishedGoodsRecallsByIdCloseApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finished-good/recall", id: "LIST" }, { type: "finished-good", id: "LIST" }, { type: "finished-good/recall", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/recalls/${queryArg.id}/close`,
        method: "POST",
        body: queryArg.domainEntitiesFinishedGoodsCloseFinishedGoodsRecallRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinishedGoodsInvoicesByIdVoid: build.mutation<
      PostApiV1FinishedGoodsInvoicesByIdVoidApiResponse,
      PostApiV1FinishedGoodsInvoicesByIdVoidApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finished-good/invoice", id: "LIST" }, { type: "finished-good", id: "LIST" }, { type: "finished-good/invoice", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/invoices/${queryArg.id}/void`,
        method: "POST",
        body: queryArg.domainEntitiesFinishedGoodsRecallEvidenceRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinishedGoodsAllocationsByIdCancel: build.mutation<
      PostApiV1FinishedGoodsAllocationsByIdCancelApiResponse,
      PostApiV1FinishedGoodsAllocationsByIdCancelApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finished-good/allocation", id: "LIST" }, { type: "finished-good", id: "LIST" }, { type: "finished-good/allocation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/allocations/${queryArg.id}/cancel`,
        method: "POST",
        body: queryArg.domainEntitiesFinishedGoodsRecallEvidenceRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinishedGoodsRecallsByIdDisposeStock: build.mutation<
      PostApiV1FinishedGoodsRecallsByIdDisposeStockApiResponse,
      PostApiV1FinishedGoodsRecallsByIdDisposeStockApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finished-good/recall", id: "LIST" }, { type: "finished-good", id: "LIST" }, { type: "finished-good/recall", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/recalls/${queryArg.id}/dispose-stock`,
        method: "POST",
        body: queryArg.domainEntitiesFinishedGoodsDisposeRecalledStockRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinishedGoodsTransfersByIdReconcile: build.mutation<
      PostApiV1FinishedGoodsTransfersByIdReconcileApiResponse,
      PostApiV1FinishedGoodsTransfersByIdReconcileApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finished-good/transfer", id: "LIST" }, { type: "finished-good", id: "LIST" }, { type: "finished-good/transfer", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/transfers/${queryArg.id}/reconcile`,
        method: "POST",
        body: queryArg.domainEntitiesFinishedGoodsReconcileFinishedGoodsStockRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinishedGoodsAllocationsByIdLoad: build.mutation<
      PostApiV1FinishedGoodsAllocationsByIdLoadApiResponse,
      PostApiV1FinishedGoodsAllocationsByIdLoadApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finished-good/allocation", id: "LIST" }, { type: "finished-good", id: "LIST" }, { type: "finished-good/allocation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/allocations/${queryArg.id}/load`,
        method: "POST",
        body: queryArg.domainEntitiesProductionOrdersLoadFinishedGoodsRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinishedGoodsAllocationsByIdDocuments: build.query<
      GetApiV1FinishedGoodsAllocationsByIdDocumentsApiResponse,
      GetApiV1FinishedGoodsAllocationsByIdDocumentsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finished-good/allocation", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/allocations/${queryArg.id}/documents`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinishedGoodsRecallBatches: build.query<
      GetApiV1FinishedGoodsRecallBatchesApiResponse,
      GetApiV1FinishedGoodsRecallBatchesApiArg
    >({
      providesTags: [{ type: "finished-good/recall-batch", id: "LIST" }, { type: "finished-good", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/recall-batches`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    getApiV1FinishedGoodsTransfersByIdReconciliation: build.query<
      GetApiV1FinishedGoodsTransfersByIdReconciliationApiResponse,
      GetApiV1FinishedGoodsTransfersByIdReconciliationApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finished-good/transfer", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/transfers/${queryArg.id}/reconciliation`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinishedGoodsAllocationsByIdCosting: build.mutation<
      PostApiV1FinishedGoodsAllocationsByIdCostingApiResponse,
      PostApiV1FinishedGoodsAllocationsByIdCostingApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finished-good/allocation", id: "LIST" }, { type: "finished-good", id: "LIST" }, { type: "finished-good/allocation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/allocations/${queryArg.id}/costing`,
        method: "POST",
        body: queryArg.domainEntitiesProductionOrdersConfirmFinishedGoodsCostingRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinishedGoodsRecallsByIdSettlements: build.mutation<
      PostApiV1FinishedGoodsRecallsByIdSettlementsApiResponse,
      PostApiV1FinishedGoodsRecallsByIdSettlementsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finished-good/recall", id: "LIST" }, { type: "finished-good", id: "LIST" }, { type: "finished-good/recall", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/recalls/${queryArg.id}/settlements`,
        method: "POST",
        body: queryArg.domainEntitiesFinishedGoodsRecordProductRecallSettlementRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinishedGoodsAllocationsByIdWaybillPrint: build.query<
      GetApiV1FinishedGoodsAllocationsByIdWaybillPrintApiResponse,
      GetApiV1FinishedGoodsAllocationsByIdWaybillPrintApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finished-good/allocation", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/allocations/${queryArg.id}/waybill-print`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinishedGoodsRecallsByIdSettlementOptions: build.query<
      GetApiV1FinishedGoodsRecallsByIdSettlementOptionsApiResponse,
      GetApiV1FinishedGoodsRecallsByIdSettlementOptionsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finished-good/recall", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/recalls/${queryArg.id}/settlement-options`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinishedGoodsRecallsByIdReplacementOrders: build.query<
      GetApiV1FinishedGoodsRecallsByIdReplacementOrdersApiResponse,
      GetApiV1FinishedGoodsRecallsByIdReplacementOrdersApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finished-good/recall", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/recalls/${queryArg.id}/replacement-orders`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          invoiceId: queryArg.invoiceId,
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    postApiV1FinishedGoodsRecallsByIdReopen: build.mutation<
      PostApiV1FinishedGoodsRecallsByIdReopenApiResponse,
      PostApiV1FinishedGoodsRecallsByIdReopenApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finished-good/recall", id: "LIST" }, { type: "finished-good", id: "LIST" }, { type: "finished-good/recall", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/recalls/${queryArg.id}/reopen`,
        method: "POST",
        body: queryArg.domainEntitiesFinishedGoodsRecallEvidenceRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinishedGoodsRecallsByIdAuthorityDecision: build.mutation<
      PostApiV1FinishedGoodsRecallsByIdAuthorityDecisionApiResponse,
      PostApiV1FinishedGoodsRecallsByIdAuthorityDecisionApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finished-good/recall", id: "LIST" }, { type: "finished-good", id: "LIST" }, { type: "finished-good/recall", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/recalls/${queryArg.id}/authority-decision`,
        method: "POST",
        body: queryArg.domainEntitiesFinishedGoodsUpdateFinishedGoodsRecallDecisionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1ProductionScheduleBatchPlan: build.mutation<
      PostApiV1ProductionScheduleBatchPlanApiResponse,
      PostApiV1ProductionScheduleBatchPlanApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "production-schedule/batch-plan", id: "LIST" }, { type: "production-schedule", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/batch-plan`,
        method: "POST",
        body: queryArg.domainEntitiesProductionSchedulesScheduleBatchPlanRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1DepartmentProductionOrdersSources: build.query<
      GetApiV1DepartmentProductionOrdersSourcesApiResponse,
      GetApiV1DepartmentProductionOrdersSourcesApiArg
    >({
      providesTags: [{ type: "department-production-order/source", id: "LIST" }, { type: "department-production-order", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/department-production-orders/sources`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1DepartmentProductionOrdersPreview: build.mutation<
      PostApiV1DepartmentProductionOrdersPreviewApiResponse,
      PostApiV1DepartmentProductionOrdersPreviewApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "department-production-order/preview", id: "LIST" }, { type: "department-production-order", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/department-production-orders/preview`,
        method: "POST",
        body: queryArg.domainEntitiesProductionOrdersGenerateDepartmentProductionOrdersRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1DepartmentProductionOrders: build.mutation<
      PostApiV1DepartmentProductionOrdersApiResponse,
      PostApiV1DepartmentProductionOrdersApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "department-production-order", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/department-production-orders`,
        method: "POST",
        body: queryArg.domainEntitiesProductionOrdersGenerateDepartmentProductionOrdersRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1DepartmentProductionOrders: build.query<
      GetApiV1DepartmentProductionOrdersApiResponse,
      GetApiV1DepartmentProductionOrdersApiArg
    >({
      providesTags: [{ type: "department-production-order", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/department-production-orders`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
          departmentId: queryArg.departmentId,
          fulfilled: queryArg.fulfilled,
        },
      }),
    }),
    getApiV1DepartmentProductionOrdersById: build.query<
      GetApiV1DepartmentProductionOrdersByIdApiResponse,
      GetApiV1DepartmentProductionOrdersByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "department-production-order", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/department-production-orders/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinishedGoodsAllocationsByIdRevise: build.mutation<
      PostApiV1FinishedGoodsAllocationsByIdReviseApiResponse,
      PostApiV1FinishedGoodsAllocationsByIdReviseApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finished-good/allocation", id: "LIST" }, { type: "finished-good", id: "LIST" }, { type: "finished-good/allocation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods/allocations/${queryArg.id}/revise`,
        method: "POST",
        body: queryArg.domainEntitiesFinishedGoodsRecallEvidenceRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getPackingDeviationStatus: build.query<
      GetPackingDeviationStatusApiResponse,
      GetPackingDeviationStatusApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "production-schedule/packing-deviation", id: queryArg.batchId }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/packing-deviations/batch/${queryArg.batchId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getQaPackingDeviation: build.query<
      GetQaPackingDeviationApiResponse,
      GetQaPackingDeviationApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "production-schedule/packing-deviation", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/packing-deviations/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    approvePackingDeviation: build.mutation<
      ApprovePackingDeviationApiResponse,
      ApprovePackingDeviationApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-schedule/packing-deviation", id: "LIST" }, { type: "production-schedule", id: "LIST" }, { type: "production-schedule/packing-deviation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/packing-deviations/${queryArg.id}/approve`,
        method: "POST",
        body: queryArg.domainEntitiesProductionSchedulesPackingPackingDeviationDecision,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    rejectPackingDeviation: build.mutation<
      RejectPackingDeviationApiResponse,
      RejectPackingDeviationApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-schedule/packing-deviation", id: "LIST" }, { type: "production-schedule", id: "LIST" }, { type: "production-schedule/packing-deviation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/packing-deviations/${queryArg.id}/reject`,
        method: "POST",
        body: queryArg.domainEntitiesProductionSchedulesPackingPackingDeviationDecision,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1ProductionScheduleFinishedGoodsTransferNoteByIdReceipt:
      build.mutation<
        PutApiV1ProductionScheduleFinishedGoodsTransferNoteByIdReceiptApiResponse,
        PutApiV1ProductionScheduleFinishedGoodsTransferNoteByIdReceiptApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/finished-goods-transfer-note/${queryArg.id}/receipt`,
          method: "PUT",
          body: queryArg.domainEntitiesProductionSchedulesAdjustTransferNoteReceiptRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1ProductionOrdersAllocateRequests: build.query<
      GetApiV1ProductionOrdersAllocateRequestsApiResponse,
      GetApiV1ProductionOrdersAllocateRequestsApiArg
    >({
      providesTags: [{ type: "production-order/allocate", id: "LIST" }, { type: "production-order", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/production-orders/allocate/requests`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          customerId: queryArg.customerId,
          departmentId: queryArg.departmentId,
          packingListId: queryArg.packingListId,
        },
      }),
    }),
    getApiV1ShippingReadyForLoading: build.query<
      GetApiV1ShippingReadyForLoadingApiResponse,
      GetApiV1ShippingReadyForLoadingApiArg
    >({
      providesTags: [{ type: "shipping/ready-for-loading", id: "LIST" }, { type: "shipping", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/shipping/ready-for-loading`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          customerId: queryArg.customerId,
        },
      }),
    }),
    getApiV1ShippingLoadingRecords: build.query<
      GetApiV1ShippingLoadingRecordsApiResponse,
      GetApiV1ShippingLoadingRecordsApiArg
    >({
      providesTags: [{ type: "shipping/loading-record", id: "LIST" }, { type: "shipping", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/shipping/loading-records`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          customerId: queryArg.customerId,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    postApiV1ShippingLoadingRecords: build.mutation<
      PostApiV1ShippingLoadingRecordsApiResponse,
      PostApiV1ShippingLoadingRecordsApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "shipping/loading-record", id: "LIST" }, { type: "shipping", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/shipping/loading-records`,
        method: "POST",
        body: queryArg.domainEntitiesShippingCreateLoadingRecordRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1ShippingLoadingSupervisors: build.query<
      GetApiV1ShippingLoadingSupervisorsApiResponse,
      GetApiV1ShippingLoadingSupervisorsApiArg
    >({
      providesTags: [{ type: "shipping/loading-supervisor", id: "LIST" }, { type: "shipping", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/shipping/loading-supervisors`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    getApiV1ShippingWaybills: build.query<
      GetApiV1ShippingWaybillsApiResponse,
      GetApiV1ShippingWaybillsApiArg
    >({
      providesTags: [{ type: "shipping/waybill", id: "LIST" }, { type: "shipping", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/shipping/waybills`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          customerId: queryArg.customerId,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    postApiV1ShippingWaybills: build.mutation<
      PostApiV1ShippingWaybillsApiResponse,
      PostApiV1ShippingWaybillsApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "shipping/waybill", id: "LIST" }, { type: "shipping", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/shipping/waybills`,
        method: "POST",
        body: queryArg.domainEntitiesShippingIssueWaybillRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1ShippingWaybillsByIdDispatch: build.mutation<
      PutApiV1ShippingWaybillsByIdDispatchApiResponse,
      PutApiV1ShippingWaybillsByIdDispatchApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "shipping/waybill", id: "LIST" }, { type: "shipping", id: "LIST" }, { type: "shipping/waybill", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/shipping/waybills/${queryArg.id}/dispatch`,
        method: "PUT",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1ShippingWaybillsByIdPod: build.mutation<
      PutApiV1ShippingWaybillsByIdPodApiResponse,
      PutApiV1ShippingWaybillsByIdPodApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "shipping/waybill", id: "LIST" }, { type: "shipping", id: "LIST" }, { type: "shipping/waybill", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/shipping/waybills/${queryArg.id}/pod`,
        method: "PUT",
        body: queryArg.domainEntitiesShippingRecordPodRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1ShippingBatchSubstitutions: build.query<
      GetApiV1ShippingBatchSubstitutionsApiResponse,
      GetApiV1ShippingBatchSubstitutionsApiArg
    >({
      providesTags: [{ type: "shipping/batch-substitution", id: "LIST" }, { type: "shipping", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/shipping/batch-substitutions`,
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
    postApiV1ShippingBatchSubstitutions: build.mutation<
      PostApiV1ShippingBatchSubstitutionsApiResponse,
      PostApiV1ShippingBatchSubstitutionsApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "shipping/batch-substitution", id: "LIST" }, { type: "shipping", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/shipping/batch-substitutions`,
        method: "POST",
        body: queryArg.domainEntitiesShippingRequestBatchSubstitution,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1ShippingBatchSubstitutionsCandidates: build.query<
      GetApiV1ShippingBatchSubstitutionsCandidatesApiResponse,
      GetApiV1ShippingBatchSubstitutionsCandidatesApiArg
    >({
      providesTags: [{ type: "shipping/batch-substitution", id: "LIST" }, { type: "shipping", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/shipping/batch-substitutions/candidates`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          customerId: queryArg.customerId,
        },
      }),
    }),
    putApiV1ShippingBatchSubstitutionsByIdApprove: build.mutation<
      PutApiV1ShippingBatchSubstitutionsByIdApproveApiResponse,
      PutApiV1ShippingBatchSubstitutionsByIdApproveApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "shipping/batch-substitution", id: "LIST" }, { type: "shipping", id: "LIST" }, { type: "shipping/batch-substitution", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/shipping/batch-substitutions/${queryArg.id}/approve`,
        method: "PUT",
        body: queryArg.domainEntitiesShippingDecideBatchSubstitutionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1ShippingBatchSubstitutionsByIdReject: build.mutation<
      PutApiV1ShippingBatchSubstitutionsByIdRejectApiResponse,
      PutApiV1ShippingBatchSubstitutionsByIdRejectApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "shipping/batch-substitution", id: "LIST" }, { type: "shipping", id: "LIST" }, { type: "shipping/batch-substitution", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/shipping/batch-substitutions/${queryArg.id}/reject`,
        method: "PUT",
        body: queryArg.domainEntitiesShippingDecideBatchSubstitutionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinishedGoodsRepackaging: build.query<
      GetApiV1FinishedGoodsRepackagingApiResponse,
      GetApiV1FinishedGoodsRepackagingApiArg
    >({
      providesTags: [{ type: "finished-goods-repackaging", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/finished-goods-repackaging`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          open: queryArg.open,
          departmentId: queryArg.departmentId,
          division: queryArg.division,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    getApiV1FinishedGoodsRepackagingById: build.query<
      GetApiV1FinishedGoodsRepackagingByIdApiResponse,
      GetApiV1FinishedGoodsRepackagingByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finished-goods-repackaging", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/finished-goods-repackaging/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1ProductionScheduleFinishedGoodsTransferNoteByIdReturn:
      build.mutation<
        PutApiV1ProductionScheduleFinishedGoodsTransferNoteByIdReturnApiResponse,
        PutApiV1ProductionScheduleFinishedGoodsTransferNoteByIdReturnApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/production-schedule/finished-goods-transfer-note/${queryArg.id}/return`,
          method: "PUT",
          body: queryArg.domainEntitiesFinishedGoodsReturnTransferNoteRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    putApiV1ShippingLoadingRecordsByIdUnload: build.mutation<
      PutApiV1ShippingLoadingRecordsByIdUnloadApiResponse,
      PutApiV1ShippingLoadingRecordsByIdUnloadApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "shipping/loading-record", id: "LIST" }, { type: "shipping", id: "LIST" }, { type: "shipping/loading-record", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/shipping/loading-records/${queryArg.id}/unload`,
        method: "PUT",
        body: queryArg.domainEntitiesShippingUnloadRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1CustomerStockTransfers: build.query<
      GetApiV1CustomerStockTransfersApiResponse,
      GetApiV1CustomerStockTransfersApiArg
    >({
      providesTags: [{ type: "customer-stock-transfer", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/customer-stock-transfers`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          customerId: queryArg.customerId,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    postApiV1CustomerStockTransfers: build.mutation<
      PostApiV1CustomerStockTransfersApiResponse,
      PostApiV1CustomerStockTransfersApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "customer-stock-transfer", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/customer-stock-transfers`,
        method: "POST",
        body: queryArg.domainEntitiesFinishedGoodsLogCustomerStockTransferRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1CustomerStockTransfersHoldings: build.query<
      GetApiV1CustomerStockTransfersHoldingsApiResponse,
      GetApiV1CustomerStockTransfersHoldingsApiArg
    >({
      providesTags: [{ type: "customer-stock-transfer/holding", id: "LIST" }, { type: "customer-stock-transfer", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/customer-stock-transfers/holdings`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    getApiV1CustomerStockTransfersCustomers: build.query<
      GetApiV1CustomerStockTransfersCustomersApiResponse,
      GetApiV1CustomerStockTransfersCustomersApiArg
    >({
      providesTags: [{ type: "customer-stock-transfer/customer", id: "LIST" }, { type: "customer-stock-transfer", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/customer-stock-transfers/customers`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    getApiV1FinishedGoodsExceptions: build.query<
      GetApiV1FinishedGoodsExceptionsApiResponse,
      GetApiV1FinishedGoodsExceptionsApiArg
    >({
      providesTags: [{ type: "finished-goods-exception", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/finished-goods-exceptions`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          type: queryArg["type"],
          open: queryArg.open,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    postApiV1FinishedGoodsExceptions: build.mutation<
      PostApiV1FinishedGoodsExceptionsApiResponse,
      PostApiV1FinishedGoodsExceptionsApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "finished-goods-exception", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods-exceptions`,
        method: "POST",
        body: queryArg.domainEntitiesFinishedGoodsLogFinishedGoodsExceptionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinishedGoodsExceptionsById: build.query<
      GetApiV1FinishedGoodsExceptionsByIdApiResponse,
      GetApiV1FinishedGoodsExceptionsByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finished-goods-exception", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/finished-goods-exceptions/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinishedGoodsExceptionsBatches: build.query<
      GetApiV1FinishedGoodsExceptionsBatchesApiResponse,
      GetApiV1FinishedGoodsExceptionsBatchesApiArg
    >({
      providesTags: [{ type: "finished-goods-exception/batch", id: "LIST" }, { type: "finished-goods-exception", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/finished-goods-exceptions/batches`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    getApiV1FinishedGoodsExceptionsBatchesByBatchId: build.query<
      GetApiV1FinishedGoodsExceptionsBatchesByBatchIdApiResponse,
      GetApiV1FinishedGoodsExceptionsBatchesByBatchIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finished-goods-exception/batch", id: queryArg.batchId }],
      query: (queryArg) => ({
        url: `/api/v1/finished-goods-exceptions/batches/${queryArg.batchId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1FinishedGoodsExceptionsByIdCancel: build.mutation<
      PutApiV1FinishedGoodsExceptionsByIdCancelApiResponse,
      PutApiV1FinishedGoodsExceptionsByIdCancelApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finished-goods-exception", id: "LIST" }, { type: "finished-goods-exception", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods-exceptions/${queryArg.id}/cancel`,
        method: "PUT",
        body: queryArg.domainEntitiesFinishedGoodsCancelExceptionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1FinishedGoodsExceptionsByIdRepackage: build.mutation<
      PutApiV1FinishedGoodsExceptionsByIdRepackageApiResponse,
      PutApiV1FinishedGoodsExceptionsByIdRepackageApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finished-goods-exception", id: "LIST" }, { type: "finished-goods-exception", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods-exceptions/${queryArg.id}/repackage`,
        method: "PUT",
        body: queryArg.domainEntitiesFinishedGoodsSendExceptionToDepartmentRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1FinishedGoodsExceptionsByIdRework: build.mutation<
      PutApiV1FinishedGoodsExceptionsByIdReworkApiResponse,
      PutApiV1FinishedGoodsExceptionsByIdReworkApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finished-goods-exception", id: "LIST" }, { type: "finished-goods-exception", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods-exceptions/${queryArg.id}/rework`,
        method: "PUT",
        body: queryArg.domainEntitiesFinishedGoodsSendExceptionToDepartmentRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1FinishedGoodsExceptionsByIdDestroy: build.mutation<
      PutApiV1FinishedGoodsExceptionsByIdDestroyApiResponse,
      PutApiV1FinishedGoodsExceptionsByIdDestroyApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finished-goods-exception", id: "LIST" }, { type: "finished-goods-exception", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods-exceptions/${queryArg.id}/destroy`,
        method: "PUT",
        body: queryArg.domainEntitiesFinishedGoodsDestroyExceptionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinishedGoodsExceptionsReady: build.query<
      GetApiV1FinishedGoodsExceptionsReadyApiResponse,
      GetApiV1FinishedGoodsExceptionsReadyApiArg
    >({
      providesTags: [{ type: "finished-goods-exception/ready", id: "LIST" }, { type: "finished-goods-exception", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/finished-goods-exceptions/ready`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          customerId: queryArg.customerId,
        },
      }),
    }),
    getApiV1FinishedGoodsExceptionsShipments: build.query<
      GetApiV1FinishedGoodsExceptionsShipmentsApiResponse,
      GetApiV1FinishedGoodsExceptionsShipmentsApiArg
    >({
      providesTags: [{ type: "finished-goods-exception/shipment", id: "LIST" }, { type: "finished-goods-exception", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/finished-goods-exceptions/shipments`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          status: queryArg.status,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    postApiV1FinishedGoodsExceptionsShipments: build.mutation<
      PostApiV1FinishedGoodsExceptionsShipmentsApiResponse,
      PostApiV1FinishedGoodsExceptionsShipmentsApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "finished-goods-exception/shipment", id: "LIST" }, { type: "finished-goods-exception", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods-exceptions/shipments`,
        method: "POST",
        body: queryArg.domainEntitiesFinishedGoodsLoadReturnedGoodsRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1FinishedGoodsExceptionsShipmentsByIdUnload: build.mutation<
      PutApiV1FinishedGoodsExceptionsShipmentsByIdUnloadApiResponse,
      PutApiV1FinishedGoodsExceptionsShipmentsByIdUnloadApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finished-goods-exception/shipment", id: "LIST" }, { type: "finished-goods-exception", id: "LIST" }, { type: "finished-goods-exception/shipment", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods-exceptions/shipments/${queryArg.id}/unload`,
        method: "PUT",
        body: queryArg.domainEntitiesFinishedGoodsUnloadReturnedGoodsRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1FinishedGoodsExceptionsShipmentsByIdDispatch: build.mutation<
      PutApiV1FinishedGoodsExceptionsShipmentsByIdDispatchApiResponse,
      PutApiV1FinishedGoodsExceptionsShipmentsByIdDispatchApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finished-goods-exception/shipment", id: "LIST" }, { type: "finished-goods-exception", id: "LIST" }, { type: "finished-goods-exception/shipment", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods-exceptions/shipments/${queryArg.id}/dispatch`,
        method: "PUT",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1FinishedGoodsExceptionsShipmentsByIdDeliver: build.mutation<
      PutApiV1FinishedGoodsExceptionsShipmentsByIdDeliverApiResponse,
      PutApiV1FinishedGoodsExceptionsShipmentsByIdDeliverApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finished-goods-exception/shipment", id: "LIST" }, { type: "finished-goods-exception", id: "LIST" }, { type: "finished-goods-exception/shipment", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods-exceptions/shipments/${queryArg.id}/deliver`,
        method: "PUT",
        body: queryArg.domainEntitiesFinishedGoodsDeliverReturnedGoodsRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1FinishedGoodsRepackagingByIdComplete: build.mutation<
      PutApiV1FinishedGoodsRepackagingByIdCompleteApiResponse,
      PutApiV1FinishedGoodsRepackagingByIdCompleteApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finished-goods-repackaging", id: "LIST" }, { type: "finished-goods-repackaging", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/finished-goods-repackaging/${queryArg.id}/complete`,
        method: "PUT",
        body: queryArg.domainEntitiesFinishedGoodsCompleteRepackagingRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    recordRawMaterialReconciliation: build.mutation<
      RecordRawMaterialReconciliationApiResponse,
      RecordRawMaterialReconciliationApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-schedule/activity-step", id: "LIST" }, { type: "production-schedule", id: "LIST" }, { type: "production-schedule/activity-step", id: queryArg.stepId }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/activity-step/${queryArg.stepId}/raw-material-reconciliation`,
        method: "POST",
        body: queryArg.domainEntitiesProductsProductionRecordRawMaterialReconciliationRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    confirmRawMaterialReconciliation: build.mutation<
      ConfirmRawMaterialReconciliationApiResponse,
      ConfirmRawMaterialReconciliationApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-schedule/activity-step", id: "LIST" }, { type: "production-schedule", id: "LIST" }, { type: "production-schedule/activity-step", id: queryArg.stepId }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/activity-step/${queryArg.stepId}/raw-material-reconciliation/confirm`,
        method: "PUT",
        body: queryArg.domainEntitiesProductsProductionConfirmRawMaterialReconciliationRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    sendBackRawMaterialReconciliation: build.mutation<
      SendBackRawMaterialReconciliationApiResponse,
      SendBackRawMaterialReconciliationApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "production-schedule/raw-material-reconciliation", id: "LIST" }, { type: "production-schedule", id: "LIST" }, { type: "production-schedule/raw-material-reconciliation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/production-schedule/raw-material-reconciliation/${queryArg.id}/send-back`,
        method: "PUT",
        body: queryArg.domainEntitiesProductsProductionSendBackRawMaterialReconciliationRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
  }),
  overrideExisting: false,
});
export { injectedRtkApi as productionApi };
export type PostApiV1ProductionOrdersApiResponse = /** status 200 OK */ string;
export type PostApiV1ProductionOrdersApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductionOrdersCreateProductionOrderRequest: DomainEntitiesProductionOrdersCreateProductionOrderRequest;
};
export type GetApiV1ProductionOrdersApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProductionOrdersProductionOrderDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1ProductionOrdersApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  status?: DomainEntitiesProductionOrdersProductionOrderStatus;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1ProductionOrdersByIdApiResponse =
  /** status 200 OK */ DomainEntitiesProductionOrdersProductionOrderDetailDto;
export type GetApiV1ProductionOrdersByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1ProductionOrdersByIdApiResponse =
  /** status 204 No Content */ DomainEntitiesProductionOrdersProductionOrderDto;
export type PutApiV1ProductionOrdersByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductionOrdersCreateProductionOrderRequest: DomainEntitiesProductionOrdersCreateProductionOrderRequest;
};
export type DeleteApiV1ProductionOrdersByIdApiResponse = void;
export type DeleteApiV1ProductionOrdersByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1ProductionOrdersProformaInvoiceApiResponse =
  /** status 200 OK */ string;
export type PostApiV1ProductionOrdersProformaInvoiceApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProformaInvoicesCreateProformaInvoice: DomainEntitiesProformaInvoicesCreateProformaInvoice;
};
export type GetApiV1ProductionOrdersProformaInvoiceApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProformaInvoicesProformaInvoiceDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1ProductionOrdersProformaInvoiceApiArg = {
  proformaInvoiceStatus?: DomainEntitiesProformaInvoicesProformaInvoiceStatus;
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  approved?: boolean;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1ProductionOrdersProformaInvoiceByProformaInvoiceIdCustomerApiResponse = void;
export type PostApiV1ProductionOrdersProformaInvoiceByProformaInvoiceIdCustomerApiArg =
  {
    proformaInvoiceId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1ProductionOrdersProformaInvoiceByProformaInvoiceIdApiResponse =
  /** status 200 OK */ DomainEntitiesProformaInvoicesProformaInvoiceDto;
export type GetApiV1ProductionOrdersProformaInvoiceByProformaInvoiceIdApiArg = {
  proformaInvoiceId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1ProductionOrdersProformaInvoiceByIdApiResponse = void;
export type PutApiV1ProductionOrdersProformaInvoiceByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProformaInvoicesCreateProformaInvoice: DomainEntitiesProformaInvoicesCreateProformaInvoice;
};
export type DeleteApiV1ProductionOrdersProformaInvoiceByIdApiResponse = void;
export type DeleteApiV1ProductionOrdersProformaInvoiceByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1ProductionOrdersInvoiceApiResponse =
  /** status 200 OK */ string;
export type PostApiV1ProductionOrdersInvoiceApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesInvoicesCreateInvoice: DomainEntitiesInvoicesCreateInvoice;
};
export type GetApiV1ProductionOrdersInvoiceApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesInvoicesInvoiceDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1ProductionOrdersInvoiceApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1ProductionOrdersInvoiceByIdApiResponse =
  /** status 200 OK */ DomainEntitiesInvoicesInvoiceDto;
export type GetApiV1ProductionOrdersInvoiceByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1ProductionOrdersInvoiceByIdApiResponse = void;
export type PutApiV1ProductionOrdersInvoiceByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesInvoicesCreateInvoice: DomainEntitiesInvoicesCreateInvoice;
};
export type DeleteApiV1ProductionOrdersInvoiceByIdApiResponse = void;
export type DeleteApiV1ProductionOrdersInvoiceByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1ProductionOrdersAllocateApiResponse =
  /** status 200 OK */ string;
export type PostApiV1ProductionOrdersAllocateApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductionOrdersAllocateProductionOrderRequest: DomainEntitiesProductionOrdersAllocateProductionOrderRequest;
};
export type GetApiV1ProductionOrdersAllocateApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesProductionOrdersAllocateProductionOrderDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1ProductionOrdersAllocateApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  productionOrderId?: string;
  approved?: boolean;
  customerId?: string;
  departmentId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1ProductionOrdersAllocateByAllocateProductionOrderIdApiResponse = void;
export type PutApiV1ProductionOrdersAllocateByAllocateProductionOrderIdApiArg =
  {
    allocateProductionOrderId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesProductionOrdersAllocateProductionOrderRequest: DomainEntitiesProductionOrdersAllocateProductionOrderRequest;
  };
export type GetApiV1ProductionOrdersAllocateByAllocateProductionOrderIdApiResponse =
  /** status 200 OK */ DomainEntitiesProductionOrdersAllocateProductionOrderDto;
export type GetApiV1ProductionOrdersAllocateByAllocateProductionOrderIdApiArg =
  {
    allocateProductionOrderId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PutApiV1ProductionOrdersDeliverByAllocateProductionOrderIdApiResponse = void;
export type PutApiV1ProductionOrdersDeliverByAllocateProductionOrderIdApiArg = {
  allocateProductionOrderId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1ProductionOrdersLoadByAllocateProductionOrderIdApiResponse = void;
export type PutApiV1ProductionOrdersLoadByAllocateProductionOrderIdApiArg = {
  allocateProductionOrderId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1ProductionOrdersByAllocateProductionOrderIdWaybillApiResponse =
  /** status 200 OK */ string;
export type PostApiV1ProductionOrdersByAllocateProductionOrderIdWaybillApiArg =
  {
    allocateProductionOrderId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesProductionOrdersCreateProductionOrderWaybill: DomainEntitiesProductionOrdersCreateProductionOrderWaybill;
  };
export type GetApiV1ProductionOrdersWaybillApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProductionOrdersProductionOrderWaybillDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1ProductionOrdersWaybillApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  allocateProductionOrderId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1ProductionOrdersWaybillByProductionOrderWaybillIdApiResponse =
  /** status 200 OK */ DomainEntitiesProductionOrdersProductionOrderWaybillDto;
export type GetApiV1ProductionOrdersWaybillByProductionOrderWaybillIdApiArg = {
  productionOrderWaybillId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1ProductionOrdersWaybillByAllocateProductionOrderIdCustomerApiResponse = void;
export type PostApiV1ProductionOrdersWaybillByAllocateProductionOrderIdCustomerApiArg =
  {
    allocateProductionOrderId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetProductionStepRecordsApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionProductionStepRecordsDtoRead;
export type GetProductionStepRecordsApiArg = {
  activityId: string;
  stepId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1ProductionScheduleApiResponse =
  /** status 201 Created */ string;
export type PostApiV1ProductionScheduleApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  /** The CreateProductionScheduleRequest object. */
  domainEntitiesProductionSchedulesCreateProductionScheduleRequest: DomainEntitiesProductionSchedulesCreateProductionScheduleRequest;
};
export type GetApiV1ProductionScheduleApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProductionSchedulesProductionScheduleDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1ProductionScheduleApiArg = {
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
export type GetApiV1ProductionScheduleByScheduleIdApiResponse =
  /** status 200 OK */ DomainEntitiesProductionSchedulesProductionScheduleDto;
export type GetApiV1ProductionScheduleByScheduleIdApiArg = {
  /** The ID of the Production Schedule. */
  scheduleId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1ProductionScheduleByScheduleIdApiResponse = void;
export type PutApiV1ProductionScheduleByScheduleIdApiArg = {
  /** The ID of the Production Schedule to be updated. */
  scheduleId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  /** The UpdateProductionScheduleRequest object containing updated data. */
  domainEntitiesProductionSchedulesUpdateProductionScheduleRequest: DomainEntitiesProductionSchedulesUpdateProductionScheduleRequest;
};
export type DeleteApiV1ProductionScheduleByScheduleIdApiResponse = void;
export type DeleteApiV1ProductionScheduleByScheduleIdApiArg = {
  /** The ID of the Production Schedule to be deleted. */
  scheduleId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1ProductionScheduleProductionScheduleProductByProductionScheduleProductIdApiResponse =
  /** status 200 OK */ DomainEntitiesProductionSchedulesProductionScheduleProductDto;
export type GetApiV1ProductionScheduleProductionScheduleProductByProductionScheduleProductIdApiArg =
  {
    productionScheduleProductId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PutApiV1ProductionScheduleByScheduleIdAddProductsApiResponse = void;
export type PutApiV1ProductionScheduleByScheduleIdAddProductsApiArg = {
  /** The ID of the Production Schedule. */
  scheduleId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  /** The AddProductsToScheduleRequest object. */
  domainEntitiesProductionSchedulesAddProductsToScheduleRequest: DomainEntitiesProductionSchedulesAddProductsToScheduleRequest;
};
export type DeleteApiV1ProductionScheduleProductByProductionScheduleProductIdApiResponse = void;
export type DeleteApiV1ProductionScheduleProductByProductionScheduleProductIdApiArg =
  {
    /** The ID of the Production Schedule Product to be removed. */
    productionScheduleProductId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1ProductionScheduleProductionStatusApiResponse =
  /** status 200 Returns the list of production status */ SharedRequestsTypeResponse[];
export type GetApiV1ProductionScheduleProductionStatusApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1ProductionScheduleByScheduleIdDetailsApiResponse =
  /** status 200 OK */ DomainEntitiesProductionSchedulesProductionScheduleProcurementDto[];
export type GetApiV1ProductionScheduleByScheduleIdDetailsApiArg = {
  /** The ID of the Production Schedule. */
  scheduleId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1ProductionScheduleMaterialStockByProductionScheduleProductIdApiResponse =
  /** status 200 OK */ DomainEntitiesProductionSchedulesProductionScheduleProcurementDto[];
export type GetApiV1ProductionScheduleMaterialStockByProductionScheduleProductIdApiArg =
  {
    productionScheduleProductId: string;
    status?: DomainEntitiesProductionSchedulesMaterialRequisitionStatus;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1ProductionSchedulePackageMaterialStockByProductionScheduleProductIdApiResponse =
  /** status 200 OK */ DomainEntitiesProductionSchedulesProductionScheduleProcurementPackageDto[];
export type GetApiV1ProductionSchedulePackageMaterialStockByProductionScheduleProductIdApiArg =
  {
    productionScheduleProductId: string;
    status?: DomainEntitiesProductionSchedulesMaterialRequisitionStatus;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1ProductionScheduleByProductionScheduleProductIdMaterialsWithInsufficientStockApiResponse =
  /** status 200 OK */ DomainEntitiesProductionSchedulesProductionScheduleProcurementDto[];
export type GetApiV1ProductionScheduleByProductionScheduleProductIdMaterialsWithInsufficientStockApiArg =
  {
    /** The production schedule product id */
    productionScheduleProductId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1ProductionScheduleByProductionScheduleProductIdPackageMaterialsWithInsufficientStockApiResponse =
  /** status 200 OK */ DomainEntitiesProductionSchedulesProductionScheduleProcurementPackageDto[];
export type GetApiV1ProductionScheduleByProductionScheduleProductIdPackageMaterialsWithInsufficientStockApiArg =
  {
    /** The production schdeule product Id */
    productionScheduleProductId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1ProductionScheduleActivityStartByProductionScheduleProductIdApiResponse =
  /** status 201 Created */ string;
export type PostApiV1ProductionScheduleActivityStartByProductionScheduleProductIdApiArg =
  {
    /** the production schedule product id */
    productionScheduleProductId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesProductionSchedulesStartProductionRequest: DomainEntitiesProductionSchedulesStartProductionRequest;
  };
export type GetApiV1ProductionScheduleActivityApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProductsProductionProductionActivityDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1ProductionScheduleActivityApiArg = {
  userIds?: string[];
  status?: DomainEntitiesBaseProductionStatus;
  pageSize?: number;
  page?: number;
  sortLabel?: string;
  sortDirection?: SharedSortDirection;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1ProductionScheduleActivityByProductionActivityIdApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionProductionActivityDto;
export type GetApiV1ProductionScheduleActivityByProductionActivityIdApiArg = {
  /** The ID of the Production Activity. */
  productionActivityId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1ProductionScheduleActivityProductByProductionScheduleProductIdApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionProductionActivityDto;
export type GetApiV1ProductionScheduleActivityProductByProductionScheduleProductIdApiArg =
  {
    /** The production schedule prdocut */
    productionScheduleProductId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1ProductionScheduleActivityStatusGroupedApiResponse =
  /** status 200 OK */ {
    [key: string]: DomainEntitiesProductsProductionProductionActivityDto[];
  };
export type GetApiV1ProductionScheduleActivityStatusGroupedApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1ProductionScheduleActivityOperationGroupedApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionProductionActivityGroupResultDto[];
export type GetApiV1ProductionScheduleActivityOperationGroupedApiArg = {
  departmentId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1ProductionScheduleActivityStepByProductionStepIdStatusApiResponse = void;
export type PutApiV1ProductionScheduleActivityStepByProductionStepIdStatusApiArg =
  {
    /** The ID of the Production Step. */
    productionStepId: string;
    /** The new status to set. */
    status?: DomainEntitiesBaseProductionStatus;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1ProductionScheduleActivityStepApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProductsProductionProductionActivityStepDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1ProductionScheduleActivityStepApiArg = {
  userIds?: string[];
  status?: DomainEntitiesBaseProductionStatus;
  pageSize?: number;
  page?: number;
  sortLabel?: string;
  sortDirection?: SharedSortDirection;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1ProductionScheduleActivityStepByProductionActivityStepIdApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionProductionActivityStepDto;
export type GetApiV1ProductionScheduleActivityStepByProductionActivityStepIdApiArg =
  {
    /** The ID of the Production Activity Step. */
    productionActivityStepId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1ProductionScheduleActivityStepStatusGroupedApiResponse =
  /** status 200 OK */ {
    [key: string]: DomainEntitiesProductsProductionProductionActivityStepDto[];
  };
export type GetApiV1ProductionScheduleActivityStepStatusGroupedApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1ProductionScheduleActivityStepOperationGroupedApiResponse =
  /** status 200 OK */ {
    [key: string]: DomainEntitiesProductsProductionProductionActivityStepDto[];
  };
export type GetApiV1ProductionScheduleActivityStepOperationGroupedApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1ProductionScheduleManufacturingApiResponse =
  /** status 201 Created */ string;
export type PostApiV1ProductionScheduleManufacturingApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductsProductionCreateBatchManufacturingRecord: DomainEntitiesProductsProductionCreateBatchManufacturingRecord;
};
export type GetApiV1ProductionScheduleManufacturingApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProductsProductionBatchManufacturingRecordDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1ProductionScheduleManufacturingApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1ProductionScheduleManufacturingProductByProductionScheduleProductIdApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionBatchManufacturingRecordDto;
export type GetApiV1ProductionScheduleManufacturingProductByProductionScheduleProductIdApiArg =
  {
    productionScheduleProductId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1ProductionScheduleFinishedGoodsTransferNoteQuantityApiResponse = void;
export type PostApiV1ProductionScheduleFinishedGoodsTransferNoteQuantityApiArg =
  {
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesMaterialsBatchCreateFinishedGoodsTransferNoteQuantityRequest: DomainEntitiesMaterialsBatchCreateFinishedGoodsTransferNoteQuantityRequest;
  };
export type GetApiV1ProductionScheduleFinishedGoodsTransferNoteBmrQuantityByBatchManufacturingRecordIdApiResponse =
  /** status 201 Created */ number;
export type GetApiV1ProductionScheduleFinishedGoodsTransferNoteBmrQuantityByBatchManufacturingRecordIdApiArg =
  {
    batchManufacturingRecordId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1ProductionScheduleFinishedGoodsTransferNoteApiResponse = void;
export type PostApiV1ProductionScheduleFinishedGoodsTransferNoteApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesMaterialsBatchCreateFinishedGoodsTransferNoteRequest: DomainEntitiesMaterialsBatchCreateFinishedGoodsTransferNoteRequest;
};
export type GetApiV1ProductionScheduleFinishedGoodsTransferNoteApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsBatchFinishedGoodsTransferNoteDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1ProductionScheduleFinishedGoodsTransferNoteApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  division?: DomainEntitiesProductsDivision;
  onlyApproved?: boolean;
  partial?: boolean;
  fulfilled?: boolean;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  productDepartmentId?: string;
  returned?: boolean;
};
export type GetApiV1ProductionScheduleFinishedGoodsTransferNoteByIdApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsBatchFinishedGoodsTransferNoteDto;
export type GetApiV1ProductionScheduleFinishedGoodsTransferNoteByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1ProductionScheduleFinishedGoodsTransferNoteBmrByBatchManufacturingRecordIdApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsBatchFinishedGoodsTransferNoteDto[];
export type GetApiV1ProductionScheduleFinishedGoodsTransferNoteBmrByBatchManufacturingRecordIdApiArg =
  {
    batchManufacturingRecordId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1ProductionScheduleFinishedGoodsTransferNoteByProductIdProductApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsBatchFinishedGoodsTransferNoteDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1ProductionScheduleFinishedGoodsTransferNoteByProductIdProductApiArg =
  {
    productId: string;
    page?: number;
    pageSize?: number;
    searchQuery?: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PutApiV1ProductionScheduleByIdApiResponse = void;
export type PutApiV1ProductionScheduleByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesMaterialsBatchCreateFinishedGoodsTransferNoteRequest: DomainEntitiesMaterialsBatchCreateFinishedGoodsTransferNoteRequest;
};
export type GetApiV1ProductionScheduleManufacturingByBatchManufacturingRecordIdApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionBatchManufacturingRecordDto;
export type GetApiV1ProductionScheduleManufacturingByBatchManufacturingRecordIdApiArg =
  {
    batchManufacturingRecordId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PutApiV1ProductionScheduleManufacturingByIdApiResponse = void;
export type PutApiV1ProductionScheduleManufacturingByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductsProductionUpdateBatchManufacturingRecord: DomainEntitiesProductsProductionUpdateBatchManufacturingRecord;
};
export type PutApiV1ProductionScheduleManufacturingIssueByIdApiResponse = void;
export type PutApiV1ProductionScheduleManufacturingIssueByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1ProductionSchedulePackagingApiResponse =
  /** status 201 Created */ string;
export type PostApiV1ProductionSchedulePackagingApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductsProductionCreateBatchPackagingRecord: DomainEntitiesProductsProductionCreateBatchPackagingRecord;
};
export type GetApiV1ProductionSchedulePackagingApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProductsProductionBatchPackagingRecordDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1ProductionSchedulePackagingApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1ProductionSchedulePackagingByIdApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionBatchPackagingRecordDto;
export type GetApiV1ProductionSchedulePackagingByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1ProductionSchedulePackagingByIdApiResponse = void;
export type PutApiV1ProductionSchedulePackagingByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductsProductionUpdateBatchPackagingRecord: DomainEntitiesProductsProductionUpdateBatchPackagingRecord;
};
export type PutApiV1ProductionSchedulePackagingIssueByIdApiResponse = void;
export type PutApiV1ProductionSchedulePackagingIssueByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1ProductionScheduleStockTransferApiResponse =
  /** status 201 Created */ string;
export type PostApiV1ProductionScheduleStockTransferApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductionSchedulesStockTransfersRequestCreateStockTransferRequest: DomainEntitiesProductionSchedulesStockTransfersRequestCreateStockTransferRequest;
};
export type GetApiV1ProductionScheduleStockTransferApiResponse =
  /** status 200 OK */ DomainEntitiesProductionSchedulesStockTransfersStockTransferDto[];
export type GetApiV1ProductionScheduleStockTransferApiArg = {
  fromDepartmentId?: string;
  toDepartmentId?: string;
  materialId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1ProductionScheduleStockTransferUserApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProductionSchedulesStockTransfersStockTransferDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1ProductionScheduleStockTransferUserApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  status?: DomainEntitiesProductionSchedulesStockTransfersStockTransferStatus;
  toDepartmentId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1ProductionScheduleStockTransferInBoundApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProductionSchedulesStockTransfersDepartmentStockTransferDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1ProductionScheduleStockTransferInBoundApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  status?: DomainEntitiesProductionSchedulesStockTransfersStockTransferStatus;
  toDepartmentId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1ProductionScheduleStockTransferOutBoundApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProductionSchedulesStockTransfersDepartmentStockTransferDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1ProductionScheduleStockTransferOutBoundApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  status?: DomainEntitiesProductionSchedulesStockTransfersStockTransferStatus;
  fromDepartmentId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1ProductionScheduleStockTransferByStockTransferIdApiResponse =
  /** status 200 OK */ DomainEntitiesProductionSchedulesStockTransfersDepartmentStockTransferDto;
export type GetApiV1ProductionScheduleStockTransferByStockTransferIdApiArg = {
  stockTransferId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1ProductionScheduleStockTransferApproveByStockTransferIdApiResponse = void;
export type PutApiV1ProductionScheduleStockTransferApproveByStockTransferIdApiArg =
  {
    stockTransferId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PutApiV1ProductionScheduleStockTransferRejectByStockTransferIdApiResponse = void;
export type PutApiV1ProductionScheduleStockTransferRejectByStockTransferIdApiArg =
  {
    stockTransferId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesProductionSchedulesStockTransfersRequestRejectStockTransferRequest: DomainEntitiesProductionSchedulesStockTransfersRequestRejectStockTransferRequest;
  };
export type GetApiV1ProductionScheduleStockTransferBatchByStockTransferIdApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsBatchBatchToSupplyRead[];
export type GetApiV1ProductionScheduleStockTransferBatchByStockTransferIdApiArg =
  {
    stockTransferId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PutApiV1ProductionScheduleStockTransferIssueByStockTransferIdApiResponse = void;
export type PutApiV1ProductionScheduleStockTransferIssueByStockTransferIdApiArg =
  {
    stockTransferId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    body: DomainEntitiesProductionSchedulesStockTransfersRequestBatchTransferRequest[];
  };
export type PostApiV1ProductionScheduleFinalPackingApiResponse =
  /** status 201 Created */ string;
export type PostApiV1ProductionScheduleFinalPackingApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  /** The CreateFinalPacking object. */
  domainEntitiesProductionSchedulesPackingCreateFinalPacking: DomainEntitiesProductionSchedulesPackingCreateFinalPacking;
};
export type GetApiV1ProductionScheduleFinalPackingApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProductionSchedulesPackingFinalPackingDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1ProductionScheduleFinalPackingApiArg = {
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
export type GetApiV1ProductionScheduleFinalPackingByFinalPackingIdApiResponse =
  /** status 200 OK */ DomainEntitiesProductionSchedulesPackingFinalPackingDto;
export type GetApiV1ProductionScheduleFinalPackingByFinalPackingIdApiArg = {
  /** The ID of the Final Packing. */
  finalPackingId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1ProductionScheduleFinalPackingByFinalPackingIdApiResponse = void;
export type PutApiV1ProductionScheduleFinalPackingByFinalPackingIdApiArg = {
  /** The ID of the Final Packing to be updated. */
  finalPackingId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  /** The CreateFinalPacking object containing updated data. */
  domainEntitiesProductionSchedulesPackingCreateFinalPacking: DomainEntitiesProductionSchedulesPackingCreateFinalPacking;
};
export type DeleteApiV1ProductionScheduleFinalPackingByFinalPackingIdApiResponse = void;
export type DeleteApiV1ProductionScheduleFinalPackingByFinalPackingIdApiArg = {
  /** The ID of the Final Packing to be deleted. */
  finalPackingId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1ProductionScheduleFinalPackingProductByProductionScheduleProductIdApiResponse =
  /** status 200 OK */ DomainEntitiesProductionSchedulesPackingFinalPackingDto;
export type GetApiV1ProductionScheduleFinalPackingProductByProductionScheduleProductIdApiArg =
  {
    /** The production schedule product id */
    productionScheduleProductId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1ProductionScheduleStockRequisitionRawByProductionScheduleProductIdApiResponse =
  /** status 200 OK */ DomainEntitiesRequisitionsRequisitionDtoRead;
export type GetApiV1ProductionScheduleStockRequisitionRawByProductionScheduleProductIdApiArg =
  {
    /** The production schedule product id */
    productionScheduleProductId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1ProductionScheduleStockRequisitionPackageByProductionScheduleProductIdApiResponse =
  /** status 200 OK */ DomainEntitiesRequisitionsRequisitionDtoRead;
export type GetApiV1ProductionScheduleStockRequisitionPackageByProductionScheduleProductIdApiArg =
  {
    /** The production schedule prdouct id */
    productionScheduleProductId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1ProductionScheduleReturnBeforeProductionApiResponse = void;
export type PostApiV1ProductionScheduleReturnBeforeProductionApiArg = {
  /** The prdocution schedlue product id */
  productionScheduleProductId?: string;
  /** The reason for cancelling the production */
  reason?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1ProductionScheduleReturnAfterProductionApiResponse = void;
export type PostApiV1ProductionScheduleReturnAfterProductionApiArg = {
  /** The production schedule product id */
  productionScheduleProductId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  /** The list of partially used materials to return. */
  body: DomainEntitiesMaterialsPartialMaterialToReturn[];
};
export type GetApiV1ProductionScheduleMaterialReturnNoteApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsMaterialReturnNoteDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798ERead;
export type GetApiV1ProductionScheduleMaterialReturnNoteApiArg = {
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
export type GetApiV1ProductionScheduleMaterialReturnNoteByMaterialReturnNoteIdApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsMaterialReturnNoteDtoRead;
export type GetApiV1ProductionScheduleMaterialReturnNoteByMaterialReturnNoteIdApiArg =
  {
    /** The ID of the Material Return Note. */
    materialReturnNoteId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PutApiV1ProductionScheduleMaterialReturnNoteCompleteByMaterialReturnNoteIdApiResponse = void;
export type PutApiV1ProductionScheduleMaterialReturnNoteCompleteByMaterialReturnNoteIdApiArg =
  {
    /** The ID of the Material Return Note. */
    materialReturnNoteId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1ProductionScheduleExtraPackingByProductionScheduleProductIdApiResponse = void;
export type PostApiV1ProductionScheduleExtraPackingByProductionScheduleProductIdApiArg =
  {
    /** The production schedule product id */
    productionScheduleProductId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    /** List of Extra Packing details to create. */
    body: DomainEntitiesProductionSchedulesCreateProductionExtraPacking[];
  };
export type GetApiV1ProductionScheduleExtraPackingApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProductionSchedulesProductionExtraPackingWithBatchesDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798ERead;
export type GetApiV1ProductionScheduleExtraPackingApiArg = {
  /** The current page number. */
  page?: number;
  /** The number of items per page. */
  pageSize?: number;
  /** Search query for filtering results. */
  searchQuery?: string;
  /** The kind of material */
  kind?: DomainEntitiesMaterialsMaterialKind;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1ProductionScheduleExtraPackingByProductionExtraPackingIdApiResponse =
  /** status 200 OK */ DomainEntitiesProductionSchedulesProductionExtraPackingWithBatchesDtoRead;
export type GetApiV1ProductionScheduleExtraPackingByProductionExtraPackingIdApiArg =
  {
    /** The ID of the Extra Packing. */
    productionExtraPackingId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1ProductionScheduleExtraPackingByProductByProductionScheduleProductIdApiResponse =
  /** status 200 OK */ DomainEntitiesProductionSchedulesProductionExtraPackingWithBatchesDtoRead[];
export type GetApiV1ProductionScheduleExtraPackingByProductByProductionScheduleProductIdApiArg =
  {
    /** The production schedule product id */
    productionScheduleProductId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1ProductionScheduleExtraPackingBatchesToSupplyByExtraPackingMaterialIdApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsBatchBatchToSupplyRead[];
export type GetApiV1ProductionScheduleExtraPackingBatchesToSupplyByExtraPackingMaterialIdApiArg =
  {
    /** The ID of the Extra Packing Material. */
    extraPackingMaterialId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1ProductionScheduleExtraPackingApproveByProductionExtraPackingIdApiResponse = void;
export type PostApiV1ProductionScheduleExtraPackingApproveByProductionExtraPackingIdApiArg =
  {
    /** The ID of the Extra Packing. */
    productionExtraPackingId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    /** The list of batches for approval. */
    body: DomainEntitiesProductionSchedulesStockTransfersRequestBatchTransferRequest[];
  };
export type GetApiV1ProductionScheduleApprovedProductsApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsBatchApprovedProductDto[];
export type GetApiV1ProductionScheduleApprovedProductsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1ProductionScheduleApprovedProductsProductByProductIdApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsBatchApprovedProductDetailDto;
export type GetApiV1ProductionScheduleApprovedProductsProductByProductIdApiArg =
  {
    productId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1ProductionScheduleApprovedProductsByProductIdApiResponse =
  /** status 200 OK */ DomainEntitiesMaterialsBatchFinishedGoodsTransferNoteDto[];
export type GetApiV1ProductionScheduleApprovedProductsByProductIdApiArg = {
  productId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1ProductionScheduleSummaryReportApiResponse =
  /** status 200 OK */ DomainEntitiesProductionSchedulesProductionScheduleReportDtoRead[];
export type GetApiV1ProductionScheduleSummaryReportApiArg = {
  startDate?: string;
  endDate?: string;
  productId?: string;
  marketTypeId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1ProductionScheduleDetailedReportApiResponse =
  /** status 200 OK */ DomainEntitiesProductionSchedulesProductionScheduleDetailedReportDtoRead[];
export type GetApiV1ProductionScheduleDetailedReportApiArg = {
  startDate?: string;
  endDate?: string;
  productId?: string;
  marketTypeId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1ProductionScheduleForecastApiResponse =
  /** status 200 OK */ DomainEntitiesProductionSchedulesForecastMaterialDtoRead[];
export type GetApiV1ProductionScheduleForecastApiArg = {
  productId?: string;
  numberOfBatches?: number;
  productPackingId?: string;
  batchSize?: DomainEntitiesProductionSchedulesBatchSize;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1WorkOrderApiResponse = /** status 201 Created */ string;
export type PostApiV1WorkOrderApiArg = {
  /** The ID of the user creating the work order. */
  userId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  /** The CreateWorkOrderRequest object. */
  domainEntitiesWorkOrdersCreateWorkOrderRequest: DomainEntitiesWorkOrdersCreateWorkOrderRequest;
};
export type GetApiV1WorkOrderByWorkOrderIdApiResponse =
  /** status 200 OK */ DomainEntitiesWorkOrdersWorkOrderDto;
export type GetApiV1WorkOrderByWorkOrderIdApiArg = {
  /** The ID of the work order. */
  workOrderId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1WorkOrderByWorkOrderIdApiResponse = void;
export type PutApiV1WorkOrderByWorkOrderIdApiArg = {
  /** The ID of the work order to be updated. */
  workOrderId: string;
  /** The ID of the user performing the update. */
  userId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  /** The UpdateWorkOrderRequest object containing updated work order data. */
  domainEntitiesWorkOrdersUpdateWorkOrderRequest: DomainEntitiesWorkOrdersUpdateWorkOrderRequest;
};
export type DeleteApiV1WorkOrderByWorkOrderIdApiResponse = void;
export type DeleteApiV1WorkOrderByWorkOrderIdApiArg = {
  /** The ID of the work order to be deleted. */
  workOrderId: string;
  /** The ID of the user performing the deletion. */
  userId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1ProductionScheduleActivityByProductionActivityIdRepairProcedureApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionProductionProcedureRepairResult;
export type PostApiV1ProductionScheduleActivityByProductionActivityIdRepairProcedureApiArg =
  {
    /** The production activity (the batch's run) to repair. */
    productionActivityId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PreviewIssuedMaterialRepairApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionIssuedMaterialRepairPreviewDto;
export type PreviewIssuedMaterialRepairApiArg = {
  batchId: string;
  kind: DomainEntitiesProductsProductionIssuedMaterialRepairKind;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type ApplyIssuedMaterialRepairApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionIssuedMaterialRepairResultDto;
export type ApplyIssuedMaterialRepairApiArg = {
  batchId: string;
  kind: DomainEntitiesProductsProductionIssuedMaterialRepairKind;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductsProductionApplyIssuedMaterialRepairRequest: DomainEntitiesProductsProductionApplyIssuedMaterialRepairRequest;
};
export type PreviewProductionUnstartApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionProductionUnstartPreviewDto;
export type PreviewProductionUnstartApiArg = {
  activityId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type ApplyProductionUnstartApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionProductionUnstartResultDto;
export type ApplyProductionUnstartApiArg = {
  activityId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductsProductionProductionUnstartRequest: DomainEntitiesProductsProductionProductionUnstartRequest;
};
export type PreviewProductionBomRepairApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionProductionMaterialRepairPreview;
export type PreviewProductionBomRepairApiArg = {
  activityId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type ApplyProductionBomRepairApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionProductionMaterialRepairResult;
export type ApplyProductionBomRepairApiArg = {
  activityId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductsProductionApplyProductionMaterialRepair: DomainEntitiesProductsProductionApplyProductionMaterialRepair;
};
export type PreviewProductionPackagingRepairApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionProductionMaterialRepairPreview;
export type PreviewProductionPackagingRepairApiArg = {
  activityId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type ApplyProductionPackagingRepairApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionProductionMaterialRepairResult;
export type ApplyProductionPackagingRepairApiArg = {
  activityId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductsProductionApplyProductionMaterialRepair: DomainEntitiesProductsProductionApplyProductionMaterialRepair;
};
export type ListIssuedBmrRecordsApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionIssuedBmrPage;
export type ListIssuedBmrRecordsApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  departmentId?: string;
  productId?: string;
  issuedFrom?: string;
  issuedTo?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetIssuedBmrHistoryApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionIssuedBmrHistory;
export type GetIssuedBmrHistoryApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type CorrectIssuedBmrBatchNumberApiResponse = void;
export type CorrectIssuedBmrBatchNumberApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductsProductionCorrectIssuedBmrNumber: DomainEntitiesProductsProductionCorrectIssuedBmrNumber;
};
export type RequestIssuedBmrRevisionApiResponse = /** status 200 OK */ string;
export type RequestIssuedBmrRevisionApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductsProductionRequestIssuedBmrRevision: DomainEntitiesProductsProductionRequestIssuedBmrRevision;
};
export type ReviewIssuedBmrRevisionApiResponse = void;
export type ReviewIssuedBmrRevisionApiArg = {
  id: string;
  revisionId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductsProductionReviewIssuedBmrRevision: DomainEntitiesProductsProductionReviewIssuedBmrRevision;
};
export type PreviewScheduleProductRepairApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionScheduleRepairPreview;
export type PreviewScheduleProductRepairApiArg = {
  scheduleId: string;
  productId: string;
  kind: DomainEntitiesProductsProductionScheduleRepairKind;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type ApplyScheduleProductRepairApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionScheduleRepairResult;
export type ApplyScheduleProductRepairApiArg = {
  scheduleId: string;
  productId: string;
  kind: DomainEntitiesProductsProductionScheduleRepairKind;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductsProductionApplyScheduleRepair: DomainEntitiesProductsProductionApplyScheduleRepair;
};
export type PreviewReservationRepairApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionReservationRepairPreviewDto;
export type PreviewReservationRepairApiArg = {
  batchId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type ApplyReservationRepairApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionReservationRepairResultDto;
export type ApplyReservationRepairApiArg = {
  batchId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductsProductionReservationRepairRequest: DomainEntitiesProductsProductionReservationRepairRequest;
};
export type ListUpcomingBatchIssuesApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionUpcomingBatchIssuePage;
export type ListUpcomingBatchIssuesApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type ListUpcomingBatchAlternativesApiResponse =
  /** status 200 OK */ DomainEntitiesRequisitionsMaterialAlternativeBatchesDtoRead[];
export type ListUpcomingBatchAlternativesApiArg = {
  productionScheduleProductId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetIssuedBmrRegisterApiResponse =
  /** status 200 OK */ DomainEntitiesProductsProductionIssuedBmrRegister;
export type GetIssuedBmrRegisterApiArg = {
  searchQuery?: string;
  departmentId?: string;
  productId?: string;
  issuedFrom?: string;
  issuedTo?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinishedGoodsProformasByIdVerifyPoApiResponse = void;
export type PostApiV1FinishedGoodsProformasByIdVerifyPoApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProformaInvoicesVerifyFinishedGoodsCustomerPoRequest: DomainEntitiesProformaInvoicesVerifyFinishedGoodsCustomerPoRequest;
};
export type PostApiV1FinishedGoodsAllocationsByIdClearanceApiResponse = void;
export type PostApiV1FinishedGoodsAllocationsByIdClearanceApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductionOrdersClearFinishedGoodsDispatchRequest: DomainEntitiesProductionOrdersClearFinishedGoodsDispatchRequest;
};
export type PostApiV1FinishedGoodsAllocationsByIdDispatchApiResponse = void;
export type PostApiV1FinishedGoodsAllocationsByIdDispatchApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductionOrdersDispatchFinishedGoodsRequest: DomainEntitiesProductionOrdersDispatchFinishedGoodsRequest;
};
export type PostApiV1FinishedGoodsAllocationsByIdDeliveryApiResponse = void;
export type PostApiV1FinishedGoodsAllocationsByIdDeliveryApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductionOrdersDeliverFinishedGoodsRequest: DomainEntitiesProductionOrdersDeliverFinishedGoodsRequest;
};
export type PostApiV1FinishedGoodsTransfersByIdHoldApiResponse = void;
export type PostApiV1FinishedGoodsTransfersByIdHoldApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinishedGoodsRecallEvidenceRequest: DomainEntitiesFinishedGoodsRecallEvidenceRequest;
};
export type PostApiV1FinishedGoodsTransfersByIdReleaseHoldApiResponse = void;
export type PostApiV1FinishedGoodsTransfersByIdReleaseHoldApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinishedGoodsRecallEvidenceRequest: DomainEntitiesFinishedGoodsRecallEvidenceRequest;
};
export type GetApiV1FinishedGoodsRecallsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesFinishedGoodsFinishedGoodsRecallSummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinishedGoodsRecallsApiArg = {
  searchQuery?: string;
  page?: number;
  pageSize?: number;
  division?: DomainEntitiesProductsDivision;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  departmentId?: string;
};
export type PostApiV1FinishedGoodsRecallsApiResponse = void;
export type PostApiV1FinishedGoodsRecallsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinishedGoodsCreateFinishedGoodsRecallRequest: DomainEntitiesFinishedGoodsCreateFinishedGoodsRecallRequest;
};
export type GetApiV1FinishedGoodsRecallsByIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinishedGoodsFinishedGoodsRecallDetailDto;
export type GetApiV1FinishedGoodsRecallsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinishedGoodsRecallsByIdPrintApiResponse =
  /** status 200 OK */ DomainEntitiesFinishedGoodsFinishedGoodsRecallDetailDto;
export type GetApiV1FinishedGoodsRecallsByIdPrintApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinishedGoodsRecallsByIdContactsApiResponse = void;
export type PostApiV1FinishedGoodsRecallsByIdContactsApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinishedGoodsRecordRecallContactRequest: DomainEntitiesFinishedGoodsRecordRecallContactRequest;
};
export type PostApiV1FinishedGoodsRecallsByIdRecoveriesApiResponse = void;
export type PostApiV1FinishedGoodsRecallsByIdRecoveriesApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinishedGoodsRecordRecallRecoveryRequest: DomainEntitiesFinishedGoodsRecordRecallRecoveryRequest;
};
export type PostApiV1FinishedGoodsRecallsByIdRecoveriesAndRecoveryIdDisposeApiResponse = void;
export type PostApiV1FinishedGoodsRecallsByIdRecoveriesAndRecoveryIdDisposeApiArg =
  {
    id: string;
    recoveryId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinishedGoodsRecallEvidenceRequest: DomainEntitiesFinishedGoodsRecallEvidenceRequest;
  };
export type PostApiV1FinishedGoodsRecallsByIdCloseApiResponse = void;
export type PostApiV1FinishedGoodsRecallsByIdCloseApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinishedGoodsCloseFinishedGoodsRecallRequest: DomainEntitiesFinishedGoodsCloseFinishedGoodsRecallRequest;
};
export type PostApiV1FinishedGoodsInvoicesByIdVoidApiResponse = void;
export type PostApiV1FinishedGoodsInvoicesByIdVoidApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinishedGoodsRecallEvidenceRequest: DomainEntitiesFinishedGoodsRecallEvidenceRequest;
};
export type PostApiV1FinishedGoodsAllocationsByIdCancelApiResponse = void;
export type PostApiV1FinishedGoodsAllocationsByIdCancelApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinishedGoodsRecallEvidenceRequest: DomainEntitiesFinishedGoodsRecallEvidenceRequest;
};
export type PostApiV1FinishedGoodsRecallsByIdDisposeStockApiResponse = void;
export type PostApiV1FinishedGoodsRecallsByIdDisposeStockApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinishedGoodsDisposeRecalledStockRequest: DomainEntitiesFinishedGoodsDisposeRecalledStockRequest;
};
export type PostApiV1FinishedGoodsTransfersByIdReconcileApiResponse = void;
export type PostApiV1FinishedGoodsTransfersByIdReconcileApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinishedGoodsReconcileFinishedGoodsStockRequest: DomainEntitiesFinishedGoodsReconcileFinishedGoodsStockRequest;
};
export type PostApiV1FinishedGoodsAllocationsByIdLoadApiResponse = void;
export type PostApiV1FinishedGoodsAllocationsByIdLoadApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductionOrdersLoadFinishedGoodsRequest: DomainEntitiesProductionOrdersLoadFinishedGoodsRequest;
};
export type GetApiV1FinishedGoodsAllocationsByIdDocumentsApiResponse =
  /** status 200 OK */ AppServicesFinishedGoodsFinishedGoodsDocumentsDto;
export type GetApiV1FinishedGoodsAllocationsByIdDocumentsApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinishedGoodsRecallBatchesApiResponse =
  /** status 200 OK */ AppServicesFinishedGoodsFinishedGoodsBatchOptionDto[];
export type GetApiV1FinishedGoodsRecallBatchesApiArg = {
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinishedGoodsTransfersByIdReconciliationApiResponse =
  /** status 200 OK */ AppServicesFinishedGoodsFinishedGoodsReconciliationAllocationDto[];
export type GetApiV1FinishedGoodsTransfersByIdReconciliationApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinishedGoodsAllocationsByIdCostingApiResponse = void;
export type PostApiV1FinishedGoodsAllocationsByIdCostingApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductionOrdersConfirmFinishedGoodsCostingRequest: DomainEntitiesProductionOrdersConfirmFinishedGoodsCostingRequest;
};
export type PostApiV1FinishedGoodsRecallsByIdSettlementsApiResponse = void;
export type PostApiV1FinishedGoodsRecallsByIdSettlementsApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinishedGoodsRecordProductRecallSettlementRequest: DomainEntitiesFinishedGoodsRecordProductRecallSettlementRequest;
};
export type GetApiV1FinishedGoodsAllocationsByIdWaybillPrintApiResponse =
  /** status 200 OK */ AppServicesFinishedGoodsFinishedGoodsWaybillPrintDto;
export type GetApiV1FinishedGoodsAllocationsByIdWaybillPrintApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinishedGoodsRecallsByIdSettlementOptionsApiResponse =
  /** status 200 OK */ AppServicesFinishedGoodsFinishedGoodsSettlementOptionDto[];
export type GetApiV1FinishedGoodsRecallsByIdSettlementOptionsApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinishedGoodsRecallsByIdReplacementOrdersApiResponse =
  /** status 200 OK */ AppServicesFinishedGoodsFinishedGoodsBatchOptionDto[];
export type GetApiV1FinishedGoodsRecallsByIdReplacementOrdersApiArg = {
  id: string;
  invoiceId?: string;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinishedGoodsRecallsByIdReopenApiResponse = void;
export type PostApiV1FinishedGoodsRecallsByIdReopenApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinishedGoodsRecallEvidenceRequest: DomainEntitiesFinishedGoodsRecallEvidenceRequest;
};
export type PostApiV1FinishedGoodsRecallsByIdAuthorityDecisionApiResponse = void;
export type PostApiV1FinishedGoodsRecallsByIdAuthorityDecisionApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinishedGoodsUpdateFinishedGoodsRecallDecisionRequest: DomainEntitiesFinishedGoodsUpdateFinishedGoodsRecallDecisionRequest;
};
export type PostApiV1ProductionScheduleBatchPlanApiResponse =
  /** status 200 OK */ DomainEntitiesProductionSchedulesScheduleBatchPlanLineDto[];
export type PostApiV1ProductionScheduleBatchPlanApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductionSchedulesScheduleBatchPlanRequest: DomainEntitiesProductionSchedulesScheduleBatchPlanRequest;
};
export type GetApiV1DepartmentProductionOrdersSourcesApiResponse =
  /** status 200 OK */ DomainEntitiesProductionOrdersDepartmentProductionOrderSourcesDto;
export type GetApiV1DepartmentProductionOrdersSourcesApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1DepartmentProductionOrdersPreviewApiResponse =
  /** status 200 OK */ DomainEntitiesProductionOrdersDepartmentProductionOrderDto[];
export type PostApiV1DepartmentProductionOrdersPreviewApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductionOrdersGenerateDepartmentProductionOrdersRequest: DomainEntitiesProductionOrdersGenerateDepartmentProductionOrdersRequest;
};
export type PostApiV1DepartmentProductionOrdersApiResponse =
  /** status 200 OK */ DomainEntitiesProductionOrdersDepartmentProductionOrderGenerationDto;
export type PostApiV1DepartmentProductionOrdersApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductionOrdersGenerateDepartmentProductionOrdersRequest: DomainEntitiesProductionOrdersGenerateDepartmentProductionOrdersRequest;
};
export type GetApiV1DepartmentProductionOrdersApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProductionOrdersDepartmentProductionOrderListDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1DepartmentProductionOrdersApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  departmentId?: string;
  fulfilled?: boolean;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1DepartmentProductionOrdersByIdApiResponse =
  /** status 200 OK */ DomainEntitiesProductionOrdersDepartmentProductionOrderDto;
export type GetApiV1DepartmentProductionOrdersByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinishedGoodsAllocationsByIdReviseApiResponse = void;
export type PostApiV1FinishedGoodsAllocationsByIdReviseApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinishedGoodsRecallEvidenceRequest: DomainEntitiesFinishedGoodsRecallEvidenceRequest;
};
export type GetPackingDeviationStatusApiResponse =
  /** status 200 OK */ DomainEntitiesProductionSchedulesPackingPackingDeviationDto;
export type GetPackingDeviationStatusApiArg = {
  batchId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetQaPackingDeviationApiResponse =
  /** status 200 OK */ DomainEntitiesProductionSchedulesPackingPackingDeviationDto;
export type GetQaPackingDeviationApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type ApprovePackingDeviationApiResponse = void;
export type ApprovePackingDeviationApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductionSchedulesPackingPackingDeviationDecision: DomainEntitiesProductionSchedulesPackingPackingDeviationDecision;
};
export type RejectPackingDeviationApiResponse = void;
export type RejectPackingDeviationApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductionSchedulesPackingPackingDeviationDecision: DomainEntitiesProductionSchedulesPackingPackingDeviationDecision;
};
export type PutApiV1ProductionScheduleFinishedGoodsTransferNoteByIdReceiptApiResponse = void;
export type PutApiV1ProductionScheduleFinishedGoodsTransferNoteByIdReceiptApiArg =
  {
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesProductionSchedulesAdjustTransferNoteReceiptRequest: DomainEntitiesProductionSchedulesAdjustTransferNoteReceiptRequest;
  };
export type GetApiV1ProductionOrdersAllocateRequestsApiResponse =
  /** status 200 OK */ AppServicesFinishedGoodsPackingListRequestDto[];
export type GetApiV1ProductionOrdersAllocateRequestsApiArg = {
  customerId?: string;
  departmentId?: string;
  packingListId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1ShippingReadyForLoadingApiResponse =
  /** status 200 OK */ DomainEntitiesShippingReadyForLoadingDto[];
export type GetApiV1ShippingReadyForLoadingApiArg = {
  customerId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1ShippingLoadingRecordsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesShippingLoadingRecordDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1ShippingLoadingRecordsApiArg = {
  customerId?: string;
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1ShippingLoadingRecordsApiResponse =
  /** status 200 OK */ DomainEntitiesShippingShippingCreatedDto;
export type PostApiV1ShippingLoadingRecordsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesShippingCreateLoadingRecordRequest: DomainEntitiesShippingCreateLoadingRecordRequest;
};
export type GetApiV1ShippingLoadingSupervisorsApiResponse =
  /** status 200 OK */ DomainEntitiesShippingLoadingSupervisorDto[];
export type GetApiV1ShippingLoadingSupervisorsApiArg = {
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1ShippingWaybillsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesShippingShipmentWaybillDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1ShippingWaybillsApiArg = {
  customerId?: string;
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1ShippingWaybillsApiResponse =
  /** status 200 OK */ DomainEntitiesShippingShippingCreatedDto;
export type PostApiV1ShippingWaybillsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesShippingIssueWaybillRequest: DomainEntitiesShippingIssueWaybillRequest;
};
export type PutApiV1ShippingWaybillsByIdDispatchApiResponse = void;
export type PutApiV1ShippingWaybillsByIdDispatchApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1ShippingWaybillsByIdPodApiResponse = void;
export type PutApiV1ShippingWaybillsByIdPodApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesShippingRecordPodRequest: DomainEntitiesShippingRecordPodRequest;
};
export type GetApiV1ShippingBatchSubstitutionsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesShippingBatchSubstitutionDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1ShippingBatchSubstitutionsApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1ShippingBatchSubstitutionsApiResponse =
  /** status 200 OK */ DomainEntitiesShippingShippingCreatedDto;
export type PostApiV1ShippingBatchSubstitutionsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesShippingRequestBatchSubstitution: DomainEntitiesShippingRequestBatchSubstitution;
};
export type GetApiV1ShippingBatchSubstitutionsCandidatesApiResponse =
  /** status 200 OK */ DomainEntitiesShippingSubstitutablePackingListDto[];
export type GetApiV1ShippingBatchSubstitutionsCandidatesApiArg = {
  customerId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1ShippingBatchSubstitutionsByIdApproveApiResponse = void;
export type PutApiV1ShippingBatchSubstitutionsByIdApproveApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesShippingDecideBatchSubstitutionRequest: DomainEntitiesShippingDecideBatchSubstitutionRequest;
};
export type PutApiV1ShippingBatchSubstitutionsByIdRejectApiResponse = void;
export type PutApiV1ShippingBatchSubstitutionsByIdRejectApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesShippingDecideBatchSubstitutionRequest: DomainEntitiesShippingDecideBatchSubstitutionRequest;
};
export type GetApiV1FinishedGoodsRepackagingApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesFinishedGoodsFinishedGoodsRepackagingDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinishedGoodsRepackagingApiArg = {
  open?: boolean;
  departmentId?: string;
  division?: DomainEntitiesProductsDivision;
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinishedGoodsRepackagingByIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinishedGoodsFinishedGoodsRepackagingDto;
export type GetApiV1FinishedGoodsRepackagingByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1ProductionScheduleFinishedGoodsTransferNoteByIdReturnApiResponse = void;
export type PutApiV1ProductionScheduleFinishedGoodsTransferNoteByIdReturnApiArg =
  {
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinishedGoodsReturnTransferNoteRequest: DomainEntitiesFinishedGoodsReturnTransferNoteRequest;
  };
export type PutApiV1ShippingLoadingRecordsByIdUnloadApiResponse = void;
export type PutApiV1ShippingLoadingRecordsByIdUnloadApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesShippingUnloadRequest: DomainEntitiesShippingUnloadRequest;
};
export type GetApiV1CustomerStockTransfersApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesFinishedGoodsCustomerStockTransferDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version1000020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1CustomerStockTransfersApiArg = {
  customerId?: string;
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1CustomerStockTransfersApiResponse =
  /** status 200 OK */ string;
export type PostApiV1CustomerStockTransfersApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinishedGoodsLogCustomerStockTransferRequest: DomainEntitiesFinishedGoodsLogCustomerStockTransferRequest;
};
export type GetApiV1CustomerStockTransfersHoldingsApiResponse =
  /** status 200 OK */ DomainEntitiesFinishedGoodsCustomerHoldingDto[];
export type GetApiV1CustomerStockTransfersHoldingsApiArg = {
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1CustomerStockTransfersCustomersApiResponse =
  /** status 200 OK */ DomainEntitiesFinishedGoodsTransferCustomerDto[];
export type GetApiV1CustomerStockTransfersCustomersApiArg = {
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinishedGoodsExceptionsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesFinishedGoodsFinishedGoodsExceptionDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version1000020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinishedGoodsExceptionsApiArg = {
  type?: DomainEntitiesFinishedGoodsFinishedGoodsExceptionType;
  open?: boolean;
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinishedGoodsExceptionsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinishedGoodsExceptionsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinishedGoodsLogFinishedGoodsExceptionRequest: DomainEntitiesFinishedGoodsLogFinishedGoodsExceptionRequest;
};
export type GetApiV1FinishedGoodsExceptionsByIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinishedGoodsFinishedGoodsExceptionDto;
export type GetApiV1FinishedGoodsExceptionsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinishedGoodsExceptionsBatchesApiResponse =
  /** status 200 OK */ DomainEntitiesFinishedGoodsExceptionBatchDto[];
export type GetApiV1FinishedGoodsExceptionsBatchesApiArg = {
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinishedGoodsExceptionsBatchesByBatchIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinishedGoodsExceptionBatchHistoryDto;
export type GetApiV1FinishedGoodsExceptionsBatchesByBatchIdApiArg = {
  batchId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1FinishedGoodsExceptionsByIdCancelApiResponse = void;
export type PutApiV1FinishedGoodsExceptionsByIdCancelApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinishedGoodsCancelExceptionRequest: DomainEntitiesFinishedGoodsCancelExceptionRequest;
};
export type PutApiV1FinishedGoodsExceptionsByIdRepackageApiResponse = void;
export type PutApiV1FinishedGoodsExceptionsByIdRepackageApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinishedGoodsSendExceptionToDepartmentRequest: DomainEntitiesFinishedGoodsSendExceptionToDepartmentRequest;
};
export type PutApiV1FinishedGoodsExceptionsByIdReworkApiResponse = void;
export type PutApiV1FinishedGoodsExceptionsByIdReworkApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinishedGoodsSendExceptionToDepartmentRequest: DomainEntitiesFinishedGoodsSendExceptionToDepartmentRequest;
};
export type PutApiV1FinishedGoodsExceptionsByIdDestroyApiResponse = void;
export type PutApiV1FinishedGoodsExceptionsByIdDestroyApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinishedGoodsDestroyExceptionRequest: DomainEntitiesFinishedGoodsDestroyExceptionRequest;
};
export type GetApiV1FinishedGoodsExceptionsReadyApiResponse =
  /** status 200 OK */ DomainEntitiesFinishedGoodsFinishedGoodsExceptionDto[];
export type GetApiV1FinishedGoodsExceptionsReadyApiArg = {
  customerId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinishedGoodsExceptionsShipmentsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesFinishedGoodsReturnedGoodsShipmentDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version1000020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinishedGoodsExceptionsShipmentsApiArg = {
  status?: DomainEntitiesFinishedGoodsReturnedGoodsShipmentStatus;
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinishedGoodsExceptionsShipmentsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinishedGoodsExceptionsShipmentsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinishedGoodsLoadReturnedGoodsRequest: DomainEntitiesFinishedGoodsLoadReturnedGoodsRequest;
};
export type PutApiV1FinishedGoodsExceptionsShipmentsByIdUnloadApiResponse = void;
export type PutApiV1FinishedGoodsExceptionsShipmentsByIdUnloadApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinishedGoodsUnloadReturnedGoodsRequest: DomainEntitiesFinishedGoodsUnloadReturnedGoodsRequest;
};
export type PutApiV1FinishedGoodsExceptionsShipmentsByIdDispatchApiResponse = void;
export type PutApiV1FinishedGoodsExceptionsShipmentsByIdDispatchApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1FinishedGoodsExceptionsShipmentsByIdDeliverApiResponse = void;
export type PutApiV1FinishedGoodsExceptionsShipmentsByIdDeliverApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinishedGoodsDeliverReturnedGoodsRequest: DomainEntitiesFinishedGoodsDeliverReturnedGoodsRequest;
};
export type PutApiV1FinishedGoodsRepackagingByIdCompleteApiResponse = void;
export type PutApiV1FinishedGoodsRepackagingByIdCompleteApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinishedGoodsCompleteRepackagingRequest: DomainEntitiesFinishedGoodsCompleteRepackagingRequest;
};
export type RecordRawMaterialReconciliationApiResponse =
  /** status 200 OK */ string[];
export type RecordRawMaterialReconciliationApiArg = {
  stepId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductsProductionRecordRawMaterialReconciliationRequest: DomainEntitiesProductsProductionRecordRawMaterialReconciliationRequest;
};
export type ConfirmRawMaterialReconciliationApiResponse = void;
export type ConfirmRawMaterialReconciliationApiArg = {
  stepId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductsProductionConfirmRawMaterialReconciliationRequest: DomainEntitiesProductsProductionConfirmRawMaterialReconciliationRequest;
};
export type SendBackRawMaterialReconciliationApiResponse = void;
export type SendBackRawMaterialReconciliationApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesProductsProductionSendBackRawMaterialReconciliationRequest: DomainEntitiesProductsProductionSendBackRawMaterialReconciliationRequest;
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
export type DomainEntitiesProductionOrdersCreateProductionOrderProduct = {
  productId?: string;
  totalOrderQuantity?: number;
  volumePerPiece?: number;
  productPackingId?: string | null;
  shippers?: number;
  loose?: number;
};
export type DomainEntitiesProductionOrdersCreateProductionOrderRequest = {
  code?: string | null;
  customerId: string;
  products?:
    DomainEntitiesProductionOrdersCreateProductionOrderProduct[] | null;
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
export type DomainEntitiesBaseTermsOfPaymentDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  name?: string | null;
  description?: string | null;
  dueDays?: number | null;
};
export type DomainEntitiesCustomersCustomerType = 0 | 1 | 2 | 3 | 4;
export type DomainEntitiesCurrenciesCurrencyDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  name?: string | null;
  symbol?: string | null;
  description?: string | null;
  isBaseCurrency?: boolean;
};
export type DomainEntitiesCustomersCustomerDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  creditLimit?: number | null;
  termsOfPayment?: DomainEntitiesBaseTermsOfPaymentDto;
  type?: DomainEntitiesCustomersCustomerType;
  currency?: DomainEntitiesCurrenciesCurrencyDto;
  billingAddress?: string | null;
  shippingAddress?: string | null;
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
export type DomainEntitiesProductsEquipmentsEquipmentDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  name?: string | null;
  equipmentNumber?: string | null;
  isStorage?: boolean;
  capacityQuantity?: number;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  relevanceCheck?: boolean;
  department?: SharedCollectionItemDto;
  location?: string | null;
  model?: string | null;
  serialNumber?: string | null;
};
export type DomainEntitiesProductsProductListDto = {
  id?: string;
  code?: string | null;
  name?: string | null;
  description?: string | null;
  genericName?: string | null;
  storageCondition?: string | null;
  packageStyle?: string | null;
  filledWeight?: string | null;
  shelfLife?: string | null;
  actionUse?: string | null;
  fdaRegistrationNumber?: string | null;
  masterFormulaNumber?: string | null;
  primaryPackDescription?: string | null;
  secondaryPackDescription?: string | null;
  tertiaryPackDescription?: string | null;
  category?: SharedCollectionItemDto;
  baseQuantity?: number;
  fullBatchSize?: number;
  baseUoM?: DomainEntitiesBaseUnitOfMeasureDto;
  equipment?: DomainEntitiesProductsEquipmentsEquipmentDto;
  department?: SharedCollectionItemDto;
  createdAt?: string;
  price?: number;
  priceUoM?: string | null;
  priceCurrencyId?: string | null;
  division?: DomainEntitiesProductsDivision;
  labelClaim?: string | null;
  isVerified?: boolean;
  documentNumber?: string | null;
  revisionNumber?: number;
  batchStem?: string | null;
};
export type DomainEntitiesProductionOrdersProductionOrderProductQuantityDto = {
  quantity?: number;
};
export type DomainEntitiesProductsProductPackingListDto = {
  uom?: DomainEntitiesBaseUnitOfMeasureDto;
  quantity?: number;
  order?: number;
};
export type DomainEntitiesProductsProductPackingDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  name?: string | null;
  description?: string | null;
  packPerShipper?: number;
  basePackingUoM?: DomainEntitiesBaseUnitOfMeasureDto;
  basePackingQuantity?: number;
  expectedYield?: number;
  isDefault?: boolean;
  packingLists?: DomainEntitiesProductsProductPackingListDto[] | null;
  currentRevisionNumber?: number;
};
export type DomainEntitiesProductionOrdersProductionOrderProductsDto = {
  product?: DomainEntitiesProductsProductListDto;
  totalOrderQuantity?: number;
  volumePerPiece?: number;
  uoMId?: string | null;
  unitPrice?: number | null;
  discountPercent?: number;
  totalVolume?: number;
  totalBatches?: number;
  totalValue?: number;
  fulfilledQuantities?:
    DomainEntitiesProductionOrdersProductionOrderProductQuantityDto[] | null;
  fulfilled?: boolean;
  remainingQuantity?: number;
  productPacking?: DomainEntitiesProductsProductPackingDto;
  shippers?: number;
  loose?: number;
};
export type DomainEntitiesProductionOrdersProductionOrderStatus = 0 | 1 | 2;
export type DomainEntitiesProductionOrdersProductionOrderDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  code?: string | null;
  customer?: DomainEntitiesCustomersCustomerDto;
  products?: DomainEntitiesProductionOrdersProductionOrderProductsDto[] | null;
  totalValue?: number;
  status?: DomainEntitiesProductionOrdersProductionOrderStatus;
  approved?: boolean;
  promisedDeliveryDate?: string | null;
  deliveredAt?: string | null;
  sourceCustomerQuotationId?: string | null;
  approvalRejectedAt?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProductionOrdersProductionOrderDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesProductionOrdersProductionOrderDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesProductionOrdersProductionOrderInvoiceItemDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  product?: DomainEntitiesProductsProductListDto;
  quantity?: number;
};
export type DomainEntitiesProductionOrdersProductionOrderInvoiceDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  productionOrder?: SharedCollectionItemDto;
  items?: DomainEntitiesProductionOrdersProductionOrderInvoiceItemDto[] | null;
};
export type DomainEntitiesProductionOrdersProductionOrderDetailDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  code?: string | null;
  customer?: DomainEntitiesCustomersCustomerDto;
  products?: DomainEntitiesProductionOrdersProductionOrderProductsDto[] | null;
  totalValue?: number;
  status?: DomainEntitiesProductionOrdersProductionOrderStatus;
  approved?: boolean;
  promisedDeliveryDate?: string | null;
  deliveredAt?: string | null;
  sourceCustomerQuotationId?: string | null;
  invoice?: DomainEntitiesProductionOrdersProductionOrderInvoiceDto;
  approvalRejectedAt?: string | null;
};
export type DomainEntitiesProformaInvoicesCreateProformaInvoiceProduct = {
  productId?: string;
  quantity?: number;
  productPackingId?: string | null;
};
export type DomainEntitiesProformaInvoicesCreateProformaInvoice = {
  code?: string | null;
  allocateProductionOrderId?: string;
  products?:
    DomainEntitiesProformaInvoicesCreateProformaInvoiceProduct[] | null;
};
export type DomainEntitiesProductionOrdersFinishedGoodsDeliveryLine = {
  finishedGoodsTransferNoteId?: string;
  acceptedYield?: number;
  damagedYield?: number;
  shortYield?: number;
};
export type DomainEntitiesProductionOrdersProductionOrderListDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  code?: string | null;
  customer?: DomainEntitiesCustomersCustomerDto;
  totalValue?: number;
  status?: DomainEntitiesProductionOrdersProductionOrderStatus;
  approved?: boolean;
  promisedDeliveryDate?: string | null;
  deliveredAt?: string | null;
  sourceCustomerQuotationId?: string | null;
  approvalRejectedAt?: string | null;
};
export type DomainEntitiesWarehousesWarehouseType = 0 | 1 | 2 | 3;
export type DomainEntitiesWarehousesWarehouseDto = {
  id?: string;
  name?: string | null;
  description?: string | null;
  type?: DomainEntitiesWarehousesWarehouseType;
  division?: DomainEntitiesProductsDivision;
  locations?: SharedCollectionItemDto[] | null;
};
export type DomainEntitiesProductionSchedulesBatchSize = 0 | 1;
export type DomainEntitiesProductionSchedulesProductionScheduleProductDto = {
  id?: string;
  productionSchedule?: SharedCollectionItemDto;
  product?: DomainEntitiesProductsProductListDto;
  quantity?: number;
  batchNumber?: string | null;
  batchSize?: DomainEntitiesProductionSchedulesBatchSize;
  marketType?: DomainEntitiesCustomersCustomerDto;
  cancelled?: boolean;
  reasonForCancellation?: string | null;
  productPacking?: DomainEntitiesProductsProductPackingDto;
  hasStarted?: boolean;
  productionActivityId?: string | null;
};
export type DomainEntitiesProductsProductionBatchManufacturingStatus =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type DomainEntitiesProductsProductionBatchManufacturingRecordDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  productionScheduleProduct?: DomainEntitiesProductionSchedulesProductionScheduleProductDto;
  batchNumber?: string | null;
  manufacturingDate?: string | null;
  expiryDate?: string | null;
  batchQuantity?: number;
  status?: DomainEntitiesProductsProductionBatchManufacturingStatus;
  sampledQuantity?: number;
  issuedDate?: string | null;
};
export type DomainEntitiesBaseOperationDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  name?: string | null;
  description?: string | null;
  order?: number;
  departmentId?: string | null;
  departmentName?: string | null;
};
export type DomainEntitiesBaseResourceDto = {
  id?: string | null;
  name?: string | null;
  type?: string | null;
  isAvailable?: boolean;
};
export type DomainEntitiesProductsProductionProductionActivityStepResourceDto =
  {
    id?: string;
    createdBy?: DomainEntitiesUsersUserDto;
    createdAt?: string;
    resource?: DomainEntitiesBaseResourceDto;
  };
export type DomainEntitiesProductsProductionProductionActivityStepWorkCenterDto =
  {
    id?: string;
    createdBy?: DomainEntitiesUsersUserDto;
    createdAt?: string;
    workCenter?: SharedCollectionItemDto;
  };
export type DomainEntitiesAttachmentsAttachmentDto = {
  link?: string | null;
  name?: string | null;
  id?: string;
  reference?: string | null;
};
export type DomainEntitiesQualityRoutinesAnalysisType = 0 | 1;
export type DomainEntitiesAnalyticalTestRequestsTestStage = 0 | 1 | 2;
export type DomainEntitiesFormsFormType = 0 | 1;
export type DomainEntitiesProductsEquipmentsQcEquipmentCategoryDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  name?: string | null;
};
export type DomainEntitiesProductsEquipmentsQcEquipmentQualificationStatus =
  0 | 1 | 2 | 3;
export type DomainEntitiesProductsEquipmentsQcEquipmentDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  equipmentId?: string | null;
  name?: string | null;
  qcEquipmentCategory?: DomainEntitiesProductsEquipmentsQcEquipmentCategoryDto;
  serialNumber?: string | null;
  make?: string | null;
  model?: string | null;
  calibrationDueDate?: string | null;
  lastCalibratedAt?: string | null;
  calibrationCertificateAttachmentId?: string | null;
  qualificationStatus?: DomainEntitiesProductsEquipmentsQcEquipmentQualificationStatus;
};
export type DomainEntitiesFormsQuestionType =
  | 0
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16
  | 17
  | 18
  | 19
  | 20;
export type DomainEntitiesFormsQuestionValidationType = 0 | 1 | 2 | 3;
export type DomainEntitiesFormsQuestionOptionDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  question?: SharedCollectionItemDto;
  name?: string | null;
};
export type DomainEntitiesFormsQuestionDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  label?: string | null;
  type?: DomainEntitiesFormsQuestionType;
  validation?: DomainEntitiesFormsQuestionValidationType;
  isMultiSelect?: boolean;
  reference?: string | null;
  description?: string | null;
  options?: DomainEntitiesFormsQuestionOptionDto[] | null;
};
export type DomainEntitiesFormsFormFieldDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  formSection?: SharedCollectionItemDto;
  question?: DomainEntitiesFormsQuestionDto;
  required?: boolean;
  description?: string | null;
  rank?: number;
  formulaConfigurationHash?: string | null;
  reportOnCoa?: boolean;
};
export type DomainEntitiesFormsFormSectionDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  form?: SharedCollectionItemDto;
  name?: string | null;
  description?: string | null;
  instrument?: DomainEntitiesProductsEquipmentsQcEquipmentDto;
  order?: number;
  fields?: DomainEntitiesFormsFormFieldDto[] | null;
  value?: string | null;
  groupName?: string | null;
  complies?: boolean;
  analysisType?: DomainEntitiesQualityRoutinesAnalysisType;
};
export type DomainEntitiesProductSpecificationsAssayReportedResultDto = {
  key?: string | null;
  label?: string | null;
  sourceValue?: number;
  value?: number;
  displayValue?: string | null;
  unit?: string | null;
  minimum?: number;
  maximum?: number;
  complies?: boolean | null;
  nominalConcentration?: number;
  definitionHash?: string | null;
  converted?: boolean;
  decimalPlaces?: number;
};
export type DomainEntitiesFormsCoaUnitConversion = 0 | 1 | 2;
export type DomainEntitiesFormsCoaOutputChoiceDto = {
  reportedOutputKeys?: string[] | null;
  comparedOutputKey?: string | null;
  comparedUnit?: DomainEntitiesFormsCoaUnitConversion;
};
export type DomainEntitiesFormsFormResponseDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  attachments?: DomainEntitiesAttachmentsAttachmentDto[] | null;
  responseId?: string;
  productionActivityStepId?: string | null;
  formField?: DomainEntitiesFormsFormFieldDto;
  sectionName?: string | null;
  complies?: boolean;
  value?: string | null;
  checkedBy?: DomainEntitiesUsersUserDto;
  checkedAt?: string | null;
  formulaGoverned?: boolean;
  formulaResultFinalized?: boolean;
  formulaExecutionId?: string | null;
  formulaDisplayResultsJson?: string | null;
  formulaRepairPending?: boolean;
  formulaRepairEvaluated?: boolean;
  coaReportedResults?:
    DomainEntitiesProductSpecificationsAssayReportedResultDto[] | null;
  coaReportingError?: string | null;
  coaOutputChoice?: DomainEntitiesFormsCoaOutputChoiceDto;
};
export type DomainEntitiesFormsFormDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  name?: string | null;
  type?: DomainEntitiesFormsFormType;
  sections?: DomainEntitiesFormsFormSectionDto[] | null;
  responses?: DomainEntitiesFormsFormResponseDto[] | null;
};
export type DomainEntitiesProductStandardTestProceduresProductStandardTestProcedureDto =
  {
    id?: string;
    createdBy?: DomainEntitiesUsersUserDto;
    createdAt?: string;
    attachments?: DomainEntitiesAttachmentsAttachmentDto[] | null;
    stpNumber?: string | null;
    product?: SharedCollectionItemDto;
    description?: string | null;
  };
export type DomainEntitiesQualityRoutinesCommercialCoaItemRequest = {
  formFieldId?: string;
  displayLabel?: string | null;
  groupName?: string | null;
  specificationText?: string | null;
  unit?: string | null;
  reference?: string | null;
  displayOrder?: number;
};
export type DomainEntitiesProductAnalyticalRawDataProductAnalyticalRawDataDto =
  {
    id?: string;
    createdBy?: DomainEntitiesUsersUserDto;
    createdAt?: string;
    attachments?: DomainEntitiesAttachmentsAttachmentDto[] | null;
    analysisType?: DomainEntitiesQualityRoutinesAnalysisType;
    specNumber?: string | null;
    stage?: DomainEntitiesAnalyticalTestRequestsTestStage;
    description?: string | null;
    form?: DomainEntitiesFormsFormDto;
    productStandardTestProcedure?: DomainEntitiesProductStandardTestProceduresProductStandardTestProcedureDto;
    isVerified?: boolean;
    coaItems?: DomainEntitiesQualityRoutinesCommercialCoaItemRequest[] | null;
  };
export type DomainEntitiesRoutesOperationAction =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export type DomainEntitiesProductsProductionProductionActivityStepUserDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  user?: DomainEntitiesUsersUserDto;
  productAnalyticalRawData?: DomainEntitiesProductAnalyticalRawDataProductAnalyticalRawDataDto;
  action?: DomainEntitiesRoutesOperationAction;
};
export type DomainEntitiesBaseProductionStatus = 0 | 1 | 2 | 3 | 4;
export type DomainEntitiesProductsProductionProductionActivityStepDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  productionActivity?: SharedCollectionItemDto;
  operation?: DomainEntitiesBaseOperationDto;
  workFlow?: SharedCollectionItemDto;
  resources?:
    DomainEntitiesProductsProductionProductionActivityStepResourceDto[] | null;
  workCenters?:
    | DomainEntitiesProductsProductionProductionActivityStepWorkCenterDto[]
    | null;
  responsibleUsers?:
    DomainEntitiesProductsProductionProductionActivityStepUserDto[] | null;
  status?: DomainEntitiesBaseProductionStatus;
  startedAt?: string | null;
  completedAt?: string | null;
  order?: number;
  isCritical?: boolean;
};
export type DomainEntitiesFinishedGoodsFinishedGoodsReceiptAdjustmentDto = {
  id?: string;
  previousPhysicalCount?: number;
  previousReceived?: number;
  previousQuarantined?: number;
  previousDamaged?: number;
  previousNoLabel?: number;
  previousRejected?: number;
  physicalCount?: number;
  received?: number;
  quarantined?: number;
  damaged?: number;
  noLabel?: number;
  rejected?: number;
  reason?: string | null;
  adjustedBy?: string | null;
  adjustedAt?: string;
};
export type DomainEntitiesReviewsDocumentSignerRole = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type DomainEntitiesReviewsDocumentSignerDto = {
  role?: DomainEntitiesReviewsDocumentSignerRole;
  name?: string | null;
  signature?: string | null;
  signedAt?: string | null;
};
export type DomainEntitiesMaterialsBatchFinishedGoodsTransferNoteDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  approvalRejectedAt?: string | null;
  transferNoteNumber?: string | null;
  fromWarehouse?: DomainEntitiesWarehousesWarehouseDto;
  toWarehouse?: DomainEntitiesWarehousesWarehouseDto;
  quantityPerPack?: number;
  productPacking?: DomainEntitiesProductsProductPackingDto;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  totalQuantity?: number;
  quantityReceived?: number;
  notes?: string | null;
  qarNumber?: string | null;
  batchManufacturingRecord?: DomainEntitiesProductsProductionBatchManufacturingRecordDto;
  productionActivityStep?: DomainEntitiesProductsProductionProductionActivityStepDto;
  isApproved?: boolean;
  loose?: number;
  allocatedQuantity?: number;
  remainingQuantity?: number;
  availableQuantity?: number;
  adjustmentQuantity?: number;
  dispatchedQuantity?: number;
  physicalQuantity?: number;
  reservedQuantity?: number;
  packsPerShipperSnapshot?: number | null;
  packingStyleSnapshot?: string | null;
  requiresStockReconciliation?: boolean;
  isOnHold?: boolean;
  holdReason?: string | null;
  qualityReleased?: boolean;
  pendingAllocatedQuantity?: number;
  physicalCount?: number | null;
  quarantinedAtReceipt?: number;
  damagedAtReceipt?: number;
  noLabelAtReceipt?: number;
  rejectedAtReceipt?: number;
  repackagingId?: string | null;
  repackagingCode?: string | null;
  returnedAt?: string | null;
  returnedByName?: string | null;
  returnReason?: string | null;
  acceptedAt?: string | null;
  receivedByName?: string | null;
  departmentName?: string | null;
  receiptAdjustments?:
    DomainEntitiesFinishedGoodsFinishedGoodsReceiptAdjustmentDto[] | null;
  approved?: boolean;
  isPartial?: boolean;
  isFulfilled?: boolean;
  signers?: DomainEntitiesReviewsDocumentSignerDto[] | null;
};
export type DomainEntitiesProductsProductionBatchPackagingRecordDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  productionScheduleProductDto?: DomainEntitiesProductionSchedulesProductionScheduleProductDto;
  batchNumber?: string | null;
  manufacturingDate?: string | null;
  expiryDate?: string | null;
  productPacking?: DomainEntitiesProductsProductPackingDto;
  batchQuantity?: number;
};
export type DomainEntitiesProductionOrdersAllocateProductQuantityDto = {
  finishedGoodsTransferNote?: DomainEntitiesMaterialsBatchFinishedGoodsTransferNoteDto;
  batchPackagingRecord?: DomainEntitiesProductsProductionBatchPackagingRecordDto;
  quantity?: number;
};
export type DomainEntitiesProductionOrdersAllocateProductionOrderProductDto = {
  product?: DomainEntitiesProductsProductListDto;
  productPacking?: DomainEntitiesProductsProductPackingDto;
  fulfilledQuantities?:
    DomainEntitiesProductionOrdersAllocateProductQuantityDto[] | null;
  unitPrice?: number | null;
  priceCurrencyId?: string | null;
  priceListRevisionId?: string | null;
};
export type DomainEntitiesProductionOrdersAllocateProductionOrderStatus =
  0 | 1 | 2 | 3 | 4 | 5;
export type DomainEntitiesProductionOrdersAllocateProductionOrderDto = {
  code?: string | null;
  approvalRejectedAt?: string | null;
  fefoExceptionReason?: string | null;
  costingConfirmedAt?: string | null;
  loadedVehicle?: string | null;
  loadedDriver?: string | null;
  loadedDriverPhone?: string | null;
  loadingLocation?: string | null;
  loadingInspectionReference?: string | null;
  dispatchedAt?: string | null;
  exitReference?: string | null;
  commercialClearedAt?: string | null;
  commercialClearanceReason?: string | null;
  deliveryReceiver?: string | null;
  deliveryEvidence?: string | null;
  deliveryCondition?: string | null;
  deliveryLines?:
    DomainEntitiesProductionOrdersFinishedGoodsDeliveryLine[] | null;
  id?: string;
  productionOrder?: DomainEntitiesProductionOrdersProductionOrderListDto;
  invoiceCode?: string | null;
  approved?: boolean;
  products?:
    DomainEntitiesProductionOrdersAllocateProductionOrderProductDto[] | null;
  status?: DomainEntitiesProductionOrdersAllocateProductionOrderStatus;
  loadedAt?: string | null;
  deliveredAt?: string | null;
  createdAt?: string;
  hasInvoice?: boolean;
  hasWayBill?: boolean;
  cancelledAt?: string | null;
  cancellationReason?: string | null;
  revisionRequiredAt?: string | null;
  revisionRequiredByQuotationId?: string | null;
  revisionRequiredReason?: string | null;
  revisedAt?: string | null;
  revisionOfId?: string | null;
  revisionNumber?: number;
  departmentId?: string | null;
  departmentName?: string | null;
  departmentProductionOrderId?: string | null;
  departmentProductionOrderCode?: string | null;
  packingDate?: string | null;
  notes?: string | null;
  submittedAt?: string | null;
  totalPacks?: number;
  commercialTransactionCode?: string | null;
  customerPoMatched?: boolean;
};
export type DomainEntitiesProformaInvoicesProformaInvoiceStatus = 0 | 1 | 2;
export type DomainEntitiesProformaInvoicesProformaInvoiceProductDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  product?: DomainEntitiesProductsProductListDto;
  quantity?: number;
  productPackingId?: string | null;
  unitPrice?: number | null;
  priceCurrencyId?: string | null;
  priceListRevisionId?: string | null;
};
export type DomainEntitiesProformaInvoicesProformaInvoiceDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  approved?: boolean;
  issuedInvoiceId?: string | null;
  issuedInvoiceCode?: string | null;
  invoiceIssuedAt?: string | null;
  customerPoNumber?: string | null;
  customerPoDate?: string | null;
  customerPoAttachmentId?: string | null;
  customerPoVerifiedAt?: string | null;
  customerPoVerifiedById?: string | null;
  code?: string | null;
  allocateProductionOrder?: DomainEntitiesProductionOrdersAllocateProductionOrderDto;
  status?: DomainEntitiesProformaInvoicesProformaInvoiceStatus;
  products?: DomainEntitiesProformaInvoicesProformaInvoiceProductDto[] | null;
  approvalRejectedAt?: string | null;
  signers?: DomainEntitiesReviewsDocumentSignerDto[] | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProformaInvoicesProformaInvoiceDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesProformaInvoicesProformaInvoiceDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesInvoicesCreateInvoiceAmount = {
  currencyId?: string;
  amount?: number;
};
export type DomainEntitiesInvoicesCreateInvoice = {
  code?: string | null;
  proformaInvoiceId?: string;
  customerId?: string;
  termsOfPaymentId?: string | null;
  amounts?: DomainEntitiesInvoicesCreateInvoiceAmount[] | null;
};
export type DomainEntitiesInvoicesInvoiceStatus = 0 | 1;
export type DomainEntitiesInvoicesInvoiceAmountDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  currency?: DomainEntitiesCurrenciesCurrencyDto;
  amount?: number;
};
export type DomainEntitiesPaymentsPayableBalanceDto = {
  currencyId?: string;
  currencyName?: string | null;
  currencySymbol?: string | null;
  documentTotal?: number;
  amountPaid?: number;
  outstandingBalance?: number;
};
export type DomainEntitiesInvoicesInvoiceDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  attachments?: DomainEntitiesAttachmentsAttachmentDto[] | null;
  voided?: boolean;
  voidReason?: string | null;
  voidedAt?: string | null;
  voidedById?: string | null;
  code?: string | null;
  proformaInvoice?: DomainEntitiesProformaInvoicesProformaInvoiceDto;
  customer?: DomainEntitiesCustomersCustomerDto;
  status?: DomainEntitiesInvoicesInvoiceStatus;
  termsOfPayment?: DomainEntitiesBaseTermsOfPaymentDto;
  dueDate?: string | null;
  amounts?: DomainEntitiesInvoicesInvoiceAmountDto[] | null;
  balances?: DomainEntitiesPaymentsPayableBalanceDto[] | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesInvoicesInvoiceDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesInvoicesInvoiceDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesProductionOrdersAllocateProductQuantityRequest = {
  finishedGoodsTransferNoteId?: string;
  quantity?: number;
};
export type DomainEntitiesProductionOrdersAllocateProductionOrderProductRequest =
  {
    productId?: string;
    productPackingId: string;
    fulfilledQuantities?:
      DomainEntitiesProductionOrdersAllocateProductQuantityRequest[] | null;
  };
export type DomainEntitiesProductionOrdersAllocateProductionOrderRequest = {
  fefoExceptionReason?: string | null;
  productionOrderId?: string;
  departmentId?: string | null;
  departmentProductionOrderId?: string | null;
  packingDate?: string | null;
  notes?: string | null;
  submit?: boolean;
  products?:
    | DomainEntitiesProductionOrdersAllocateProductionOrderProductRequest[]
    | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesProductionOrdersAllocateProductionOrderDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesProductionOrdersAllocateProductionOrderDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesProductionOrdersCreateProductionOrderWaybill = {
  invoiceId?: string;
  vehicleRegistration?: string | null;
  driverName?: string | null;
  driverPhone?: string | null;
  transporter?: string | null;
  deliveryAddress?: string | null;
  storageConditions?: string | null;
  sealNumber?: string | null;
  code?: string | null;
  comment?: string | null;
};
export type DomainEntitiesProductionOrdersProductionOrderWaybillDto = {
  invoiceId?: string;
  vehicleRegistration?: string | null;
  driverName?: string | null;
  driverPhone?: string | null;
  transporter?: string | null;
  deliveryAddress?: string | null;
  storageConditions?: string | null;
  sealNumber?: string | null;
  id?: string;
  code?: string | null;
  allocateProductionOrder?: DomainEntitiesProductionOrdersAllocateProductionOrderDto;
  comment?: string | null;
  createdAt?: string;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProductionOrdersProductionOrderWaybillDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesProductionOrdersProductionOrderWaybillDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesAnalyticalTestRequestsAnalyticalTestStatus =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type DomainEntitiesAnalyticalTestRequestsAnalyticalTestRequestDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  batchManufacturingRecord?: DomainEntitiesProductsProductionBatchManufacturingRecordDto;
  productionScheduleProduct?: DomainEntitiesProductionSchedulesProductionScheduleProductDto;
  productionActivityStep?: DomainEntitiesProductsProductionProductionActivityStepDto;
  manufacturingDate?: string;
  expiryDate?: string;
  filled?: string | null;
  releasedAt?: string | null;
  sampledQuantity?: string | null;
  stage?: DomainEntitiesAnalyticalTestRequestsTestStage;
  state?: SharedCollectionItemDto;
  status?: DomainEntitiesAnalyticalTestRequestsAnalyticalTestStatus;
  numberOfContainers?: number;
  sampledBy?: DomainEntitiesUsersUserDto;
  releasedBy?: DomainEntitiesUsersUserDto;
  sampledAt?: string | null;
  acknowledgedBy?: DomainEntitiesUsersUserDto;
  acknowledgedAt?: string | null;
  assignedAt?: string | null;
  arNumber?: string | null;
  assignees?: DomainEntitiesUsersUserDto[] | null;
  issueNumber?: string | null;
  issuedAt?: string | null;
  issuedBy?: DomainEntitiesUsersUserDto;
  isRetest?: boolean;
  testedAt?: string | null;
  testedBy?: DomainEntitiesUsersUserDto;
  coaStatus?: string | null;
  chemicalArdId?: string | null;
  worksheetFormulaDefinitions?: {
    [key: string]: string | null;
  } | null;
};
export type DomainEntitiesProductsProductionProductionStepAnalysisDto = {
  request?: DomainEntitiesAnalyticalTestRequestsAnalyticalTestRequestDto;
  chemicalArdId?: string | null;
  microbialArdId?: string | null;
  microbialRequired?: boolean;
  testedAt?: string | null;
  testedBy?: SharedCollectionItemDto;
};
export type DomainEntitiesRequisitionsRequisitionType = 0 | 1 | 2;
export type DomainEntitiesRequisitionsRequestStatus = 0 | 1 | 2 | 3 | 4;
export type DomainEntitiesMaterialsMaterialKind = 0 | 1;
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
export type DomainEntitiesBasePackageStyleDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  name?: string | null;
  description?: string | null;
};
export type DomainEntitiesMaterialsBatchBatchStatus =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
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
export type DomainEntitiesShipmentsShipmentInvoiceKind = 0 | 1;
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
export type DomainEntitiesMaterialsBatchBatchToSupply = {
  batch?: DomainEntitiesMaterialsBatchMaterialBatchListDto;
  quantityToTake?: number;
  warehouseLocationShelfId?: string | null;
  warehouseLocationShelf?: DomainEntitiesWarehousesMaterialWarehouseLocationShelfDto;
  sourceQuantityToTake?: number | null;
};
export type DomainEntitiesMaterialsBatchBatchToSupplyRead = {
  batch?: DomainEntitiesMaterialsBatchMaterialBatchListDtoRead;
  quantityToTake?: number;
  warehouseLocationShelfId?: string | null;
  warehouseLocationShelf?: DomainEntitiesWarehousesMaterialWarehouseLocationShelfDto;
  sourceQuantityToTake?: number | null;
};
export type DomainEntitiesRequisitionsRequisitionItemDto = {
  id?: string;
  material?: DomainEntitiesMaterialsMaterialDto;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  quantity?: number;
  quantityReceived?: number;
  status?: DomainEntitiesRequisitionsRequestStatus;
  batches?: DomainEntitiesMaterialsBatchBatchToSupply[] | null;
  approvedQuantity?: number | null;
  substituteFor?: SharedCollectionItemDto;
  /** A packaging line issued over or under its requirement; null when issued exactly as requested. */
  issuedQuantity?: number | null;
  issueAdjustmentReason?: string | null;
  issueAdjustedBy?: SharedCollectionItemDto;
  issueAdjustedAt?: string | null;
};
export type DomainEntitiesRequisitionsRequisitionItemDtoRead = {
  id?: string;
  material?: DomainEntitiesMaterialsMaterialDto;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  quantity?: number;
  quantityReceived?: number;
  status?: DomainEntitiesRequisitionsRequestStatus;
  batches?: DomainEntitiesMaterialsBatchBatchToSupplyRead[] | null;
  approvedQuantity?: number | null;
  substituteFor?: SharedCollectionItemDto;
  /** A packaging line issued over or under its requirement; null when issued exactly as requested. */
  issuedQuantity?: number | null;
  issueAdjustmentReason?: string | null;
  issueAdjustedBy?: SharedCollectionItemDto;
  issueAdjustedAt?: string | null;
};
export type DomainEntitiesRequisitionsVoucherSignatoryDto = {
  userId?: string | null;
  name?: string | null;
  signature?: string | null;
  signedAt?: string | null;
};
export type DomainEntitiesRequisitionsStockIssueSignatoriesDto = {
  issuedBy?: DomainEntitiesRequisitionsVoucherSignatoryDto;
  checkedBy?: DomainEntitiesRequisitionsVoucherSignatoryDto;
  receivedBy?: DomainEntitiesRequisitionsVoucherSignatoryDto;
  /** Checked, Rejected, Pending (waiting for an approver) or NotAssigned (no issue-check workflow
    was configured when it was issued); null while the requisition has not been issued. */
  checkStatus?: string | null;
};
export type DomainEntitiesRequisitionsRequisitionTrialDto = {
  id?: string;
  batchCode?: string | null;
  projectTitle?: string | null;
  productName?: string | null;
};
export type DomainEntitiesRequisitionsRequisitionDto = {
  id?: string;
  code?: string | null;
  requisitionType?: DomainEntitiesRequisitionsRequisitionType;
  status?: DomainEntitiesRequisitionsRequestStatus;
  requestedBy?: SharedCollectionItemDto;
  department?: SharedCollectionItemDto;
  items?: DomainEntitiesRequisitionsRequisitionItemDto[] | null;
  approved?: boolean;
  expectedDelivery?: string | null;
  createdAt?: string;
  productionScheduleProduct?: DomainEntitiesProductionSchedulesProductionScheduleProductDto;
  comments?: string | null;
  signatories?: DomainEntitiesRequisitionsStockIssueSignatoriesDto;
  contentRevision?: number;
  whitePlaceboPreparationId?: string | null;
  approvalRejectedAt?: string | null;
  trial?: DomainEntitiesRequisitionsRequisitionTrialDto;
};
export type DomainEntitiesRequisitionsRequisitionDtoRead = {
  id?: string;
  code?: string | null;
  requisitionType?: DomainEntitiesRequisitionsRequisitionType;
  status?: DomainEntitiesRequisitionsRequestStatus;
  requestedBy?: SharedCollectionItemDto;
  department?: SharedCollectionItemDto;
  items?: DomainEntitiesRequisitionsRequisitionItemDtoRead[] | null;
  approved?: boolean;
  expectedDelivery?: string | null;
  createdAt?: string;
  productionScheduleProduct?: DomainEntitiesProductionSchedulesProductionScheduleProductDto;
  comments?: string | null;
  signatories?: DomainEntitiesRequisitionsStockIssueSignatoriesDto;
  contentRevision?: number;
  whitePlaceboPreparationId?: string | null;
  approvalRejectedAt?: string | null;
  trial?: DomainEntitiesRequisitionsRequisitionTrialDto;
};
export type DomainEntitiesProductsProductionProductionStepExtraMaterialDto = {
  id?: string;
  material?: SharedCollectionItemDto;
  unit?: SharedCollectionItemDto;
  quantity?: number;
  status?: number;
  approved?: boolean;
  createdAt?: string;
  createdBy?: SharedCollectionItemDto;
  issuedAt?: string | null;
  issuedBy?: SharedCollectionItemDto;
  approvalRejectedAt?: string | null;
};
export type DomainEntitiesProductionSchedulesPackingFinalPackingMaterialDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  material?: DomainEntitiesMaterialsMaterialDto;
  receivedQuantity?: number;
  subsequentDeliveredQuantity?: number;
  totalReceivedQuantity?: number;
  packedQuantity?: number;
  returnedQuantity?: number;
  rejectedQuantity?: number;
  sampledQuantity?: number;
  totalAccountedForQuantity?: number;
  percentageLoss?: number;
  percentageVarianceDescription?: string | null;
};
export type DomainEntitiesProductionSchedulesPackingFinalPackingDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  productionScheduleProduct?: DomainEntitiesProductionSchedulesProductionScheduleProductDto;
  materials?:
    DomainEntitiesProductionSchedulesPackingFinalPackingMaterialDto[] | null;
  numberOfBottlesPerShipper?: number;
  nUmberOfFullShipperPacked?: number;
  leftOver?: number;
  batchSize?: number;
  averageVolumeFilledPerBottle?: number;
  productPacking?: DomainEntitiesProductsProductPackingDto;
  expectedYield?: number;
  totalQuantityPacked?: number;
  qualityControlAnalyticalSample?: number;
  retainedSamples?: number;
  stabilitySamples?: number;
  totalNumberOfBottles?: number;
  yieldTotalQuantityPacked?: number;
  totalGainOrLoss?: number;
  totalWeightReceived?: number;
  comment?: string | null;
  percentageVarianceDescription?: string | null;
};
export type DomainEntitiesMaterialsMaterialReturnStatus = 0 | 1;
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
export type DomainEntitiesMaterialsMaterialReturnNoteFullReturnDto = {
  materialBatchReservedQuantity?: DomainEntitiesMaterialsBatchMaterialBatchReservedQuantityDto;
  destinationWarehouse?: SharedCollectionItemDto;
  sourceWarehouseLocationShelf?: DomainEntitiesWarehousesWarehouseLocationShelfDto;
  returned?: boolean;
};
export type DomainEntitiesMaterialsMaterialReturnNoteFullReturnDtoRead = {
  materialBatchReservedQuantity?: DomainEntitiesMaterialsBatchMaterialBatchReservedQuantityDtoRead;
  destinationWarehouse?: SharedCollectionItemDto;
  sourceWarehouseLocationShelf?: DomainEntitiesWarehousesWarehouseLocationShelfDtoRead;
  returned?: boolean;
};
export type DomainEntitiesMaterialsMaterialReturnNotePartialReturnDto = {
  material?: DomainEntitiesMaterialsMaterialDto;
  materialBatch?: DomainEntitiesMaterialsBatchMaterialBatchListDto;
  quantity?: number;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  destinationWarehouse?: SharedCollectionItemDto;
  sourceWarehouseLocationShelf?: DomainEntitiesWarehousesWarehouseLocationShelfDto;
  returned?: boolean;
};
export type DomainEntitiesMaterialsMaterialReturnNotePartialReturnDtoRead = {
  material?: DomainEntitiesMaterialsMaterialDto;
  materialBatch?: DomainEntitiesMaterialsBatchMaterialBatchListDtoRead;
  quantity?: number;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  destinationWarehouse?: SharedCollectionItemDto;
  sourceWarehouseLocationShelf?: DomainEntitiesWarehousesWarehouseLocationShelfDtoRead;
  returned?: boolean;
};
export type DomainEntitiesMaterialsMaterialReturnNoteDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  returnDate?: string;
  batchNumber?: string | null;
  productionScheduleProduct?: DomainEntitiesProductionSchedulesProductionScheduleProductDto;
  status?: DomainEntitiesMaterialsMaterialReturnStatus;
  fullReturns?: DomainEntitiesMaterialsMaterialReturnNoteFullReturnDto[] | null;
  partialReturns?:
    DomainEntitiesMaterialsMaterialReturnNotePartialReturnDto[] | null;
  isFullReturn?: boolean;
  signers?: DomainEntitiesReviewsDocumentSignerDto[] | null;
};
export type DomainEntitiesMaterialsMaterialReturnNoteDtoRead = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  returnDate?: string;
  batchNumber?: string | null;
  productionScheduleProduct?: DomainEntitiesProductionSchedulesProductionScheduleProductDto;
  status?: DomainEntitiesMaterialsMaterialReturnStatus;
  fullReturns?:
    DomainEntitiesMaterialsMaterialReturnNoteFullReturnDtoRead[] | null;
  partialReturns?:
    DomainEntitiesMaterialsMaterialReturnNotePartialReturnDtoRead[] | null;
  isFullReturn?: boolean;
  signers?: DomainEntitiesReviewsDocumentSignerDto[] | null;
};
export type DomainEntitiesProductsProductionRawMaterialReconciliationStatus =
  0 | 1 | 2;
export type DomainEntitiesProductsProductionRawMaterialReconciliationDto = {
  id?: string;
  material?: SharedCollectionItemDto;
  quantity?: number;
  unit?: string | null;
  numberOfContainers?: number;
  weightCheckOk?: boolean | null;
  labelCheckOk?: boolean;
  documentationCheckOk?: boolean;
  transferredTo?: string | null;
  remarks?: string | null;
  status?: DomainEntitiesProductsProductionRawMaterialReconciliationStatus;
  receivedBy?: SharedCollectionItemDto;
  receivedAt?: string;
  supervisor?: SharedCollectionItemDto;
  supervisedAt?: string | null;
  sentBackReason?: string | null;
};
export type DomainEntitiesProductsProductionRawMaterialToReconcileDto = {
  material?: SharedCollectionItemDto;
  quantity?: number;
  unit?: string | null;
  issued?: boolean;
};
export type DomainEntitiesProductsProductionProductionStepRecordsDto = {
  stepId?: string;
  productionScheduleProductId?: string;
  analyticalTests?:
    DomainEntitiesProductsProductionProductionStepAnalysisDto[] | null;
  batchRecords?:
    DomainEntitiesProductsProductionBatchManufacturingRecordDto[] | null;
  requisitions?: DomainEntitiesRequisitionsRequisitionDto[] | null;
  extraMaterialRequests?:
    DomainEntitiesProductsProductionProductionStepExtraMaterialDto[] | null;
  finalPackings?:
    DomainEntitiesProductionSchedulesPackingFinalPackingDto[] | null;
  transfers?: DomainEntitiesMaterialsBatchFinishedGoodsTransferNoteDto[] | null;
  materialReturns?: DomainEntitiesMaterialsMaterialReturnNoteDto[] | null;
  rawMaterialReconciliations?:
    DomainEntitiesProductsProductionRawMaterialReconciliationDto[] | null;
  rawMaterialsToReconcile?:
    DomainEntitiesProductsProductionRawMaterialToReconcileDto[] | null;
  batchScopedRecordIds?: string[] | null;
  startedBy?: SharedCollectionItemDto;
  completedBy?: SharedCollectionItemDto;
};
export type DomainEntitiesProductsProductionProductionStepRecordsDtoRead = {
  stepId?: string;
  productionScheduleProductId?: string;
  analyticalTests?:
    DomainEntitiesProductsProductionProductionStepAnalysisDto[] | null;
  batchRecords?:
    DomainEntitiesProductsProductionBatchManufacturingRecordDto[] | null;
  requisitions?: DomainEntitiesRequisitionsRequisitionDtoRead[] | null;
  extraMaterialRequests?:
    DomainEntitiesProductsProductionProductionStepExtraMaterialDto[] | null;
  finalPackings?:
    DomainEntitiesProductionSchedulesPackingFinalPackingDto[] | null;
  transfers?: DomainEntitiesMaterialsBatchFinishedGoodsTransferNoteDto[] | null;
  materialReturns?: DomainEntitiesMaterialsMaterialReturnNoteDtoRead[] | null;
  rawMaterialReconciliations?:
    DomainEntitiesProductsProductionRawMaterialReconciliationDto[] | null;
  rawMaterialsToReconcile?:
    DomainEntitiesProductsProductionRawMaterialToReconcileDto[] | null;
  batchScopedRecordIds?: string[] | null;
  startedBy?: SharedCollectionItemDto;
  completedBy?: SharedCollectionItemDto;
};
export type DomainEntitiesProductionSchedulesCreateProductionScheduleProduct = {
  productId?: string;
  marketTypeId?: string | null;
  quantity?: number;
  batchSize?: DomainEntitiesProductionSchedulesBatchSize;
  productPackingId?: string | null;
};
export type DomainEntitiesProductionSchedulesCreateProductionScheduleRequest = {
  code?: string | null;
  scheduledStartTime?: string;
  scheduledEndTime?: string;
  products?:
    DomainEntitiesProductionSchedulesCreateProductionScheduleProduct[] | null;
  remarks?: string | null;
};
export type DomainEntitiesProductionSchedulesProductionScheduleDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  code?: string | null;
  scheduledStartTime?: string;
  scheduledEndTime?: string;
  status?: DomainEntitiesBaseProductionStatus;
  remarks?: string | null;
  products?:
    DomainEntitiesProductionSchedulesProductionScheduleProductDto[] | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProductionSchedulesProductionScheduleDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesProductionSchedulesProductionScheduleDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesProductionSchedulesUpdateProductionScheduleRequest = {
  scheduledStartTime?: string;
  scheduledEndTime?: string;
  remarks?: string | null;
};
export type DomainEntitiesProductionSchedulesAddProductsToScheduleRequest = {
  products?:
    DomainEntitiesProductionSchedulesCreateProductionScheduleProduct[] | null;
};
export type SharedRequestsTypeResponse = {
  value?: number;
  name?: string | null;
};
export type DomainEntitiesProductionSchedulesMaterialRequisitionStatus =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export type DomainEntitiesProductionSchedulesMaterialDepartmentDetails = {
  department?: SharedCollectionItemDto;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  density?: number;
  reOrderLevel?: number;
  minimumStockLevel?: number;
  maximumStockLevel?: number;
};
export type DomainEntitiesMaterialsMaterialStockLotDto = {
  materialBatchId?: string;
  batchNumber?: string | null;
  arNumber?: string | null;
  quantity?: number;
  unit?: string | null;
};
export type DomainEntitiesProductionSchedulesProductionScheduleProcurementDto =
  {
    material?: DomainEntitiesMaterialsMaterialDto;
    baseUoM?: DomainEntitiesBaseUnitOfMeasureDto;
    baseQuantity?: number;
    prescribedQuantity?: number;
    quantityNeeded?: number;
    quantityOnHand?: number;
    status?: DomainEntitiesProductionSchedulesMaterialRequisitionStatus;
    storageWarehouseId?: string;
    productionWarehouseId?: string;
    materialDepartment?: DomainEntitiesProductionSchedulesMaterialDepartmentDetails;
    frozenQuantity?: number;
    totalFrozenQuantity?: number;
    consumedQuantity?: number;
    extraQuantity?: number;
    isSubstitute?: boolean;
    parentMaterial?: DomainEntitiesMaterialsMaterialDto;
    substituteUnavailableReason?: string | null;
    freeLots?: DomainEntitiesMaterialsMaterialStockLotDto[] | null;
    reservedLots?: DomainEntitiesMaterialsMaterialStockLotDto[] | null;
  };
export type DomainEntitiesProductionSchedulesProductionScheduleProcurementPackageDto =
  {
    material?: DomainEntitiesMaterialsMaterialDto;
    directLinkMaterial?: DomainEntitiesMaterialsMaterialDto;
    baseQuantity?: number;
    prescribedQuantity?: number;
    quantityNeeded?: number;
    quantityOnHand?: number;
    unitCapacity?: number;
    status?: DomainEntitiesProductionSchedulesMaterialRequisitionStatus;
    packingExcessMargin?: number;
    storageWarehouseId?: string;
    productionWarehouseId?: string;
    materialDepartment?: DomainEntitiesProductionSchedulesMaterialDepartmentDetails;
    frozenQuantity?: number;
    totalFrozenQuantity?: number;
    consumedQuantity?: number;
    extraQuantity?: number;
    isSubstitute?: boolean;
    parentMaterial?: DomainEntitiesMaterialsMaterialDto;
    substituteUnavailableReason?: string | null;
    freeLots?: DomainEntitiesMaterialsMaterialStockLotDto[] | null;
    reservedLots?: DomainEntitiesMaterialsMaterialStockLotDto[] | null;
  };
export type DomainEntitiesProductionSchedulesStartProductionMaterialChoice = {
  materialId?: string;
  useMaterialId?: string;
};
export type DomainEntitiesProductionSchedulesStartProductionRequest = {
  materialChoices?:
    DomainEntitiesProductionSchedulesStartProductionMaterialChoice[] | null;
};
export type DomainEntitiesProductsProductionProductionActivityLogDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  message?: string | null;
  user?: DomainEntitiesUsersUserDto;
  timestamp?: string;
};
export type DomainEntitiesProductsProductionProductionActivityDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  productionScheduleProduct?: DomainEntitiesProductionSchedulesProductionScheduleProductDto;
  steps?: DomainEntitiesProductsProductionProductionActivityStepDto[] | null;
  status?: DomainEntitiesBaseProductionStatus;
  startedAt?: string;
  completedAt?: string | null;
  responsibleUsers?:
    DomainEntitiesProductsProductionProductionActivityStepUserDto[] | null;
  currentStep?: DomainEntitiesProductsProductionProductionActivityStepDto;
  activityLogs?:
    DomainEntitiesProductsProductionProductionActivityLogDto[] | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProductsProductionProductionActivityDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesProductsProductionProductionActivityDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type SharedSortDirection = 0 | 1 | 2;
export type DomainEntitiesProductsProductionProductionActivityGroupDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  productionScheduleProduct?: DomainEntitiesProductionSchedulesProductionScheduleProductDto;
  status?: DomainEntitiesBaseProductionStatus;
  startedAt?: string;
  completedAt?: string | null;
  currentStep?: DomainEntitiesProductsProductionProductionActivityStepDto;
  batchNumber?: string | null;
  quantity?: number;
};
export type DomainEntitiesProductsProductionProductionActivityGroupResultDto = {
  operation?: DomainEntitiesBaseOperationDto;
  activities?:
    DomainEntitiesProductsProductionProductionActivityGroupDto[] | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProductsProductionProductionActivityStepDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesProductsProductionProductionActivityStepDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesProductsProductionCreateBatchManufacturingRecord = {
  productionScheduleProductId?: string;
  productionActivityStepId?: string;
  batchNumber: string;
  manufacturingDate?: string | null;
  expiryDate?: string | null;
  batchQuantity?: number;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProductsProductionBatchManufacturingRecordDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesProductsProductionBatchManufacturingRecordDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesMaterialsBatchCreateFinishedGoodsTransferNoteQuantityRequest =
  {
    batchManufacturingRecordId?: string;
    quantity?: number;
  };
export type DomainEntitiesMaterialsBatchCreateFinishedGoodsTransferNoteRequest =
  {
    transferNoteNumber?: string | null;
    batchManufacturingRecordId?: string;
    productionActivityStepId?: string | null;
    quantityPerPack?: number;
    productPackingId?: string | null;
    totalQuantity?: number;
    uoMId?: string | null;
    qarNumber?: string | null;
    isPartial?: boolean;
    repackagingId?: string | null;
  };
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsBatchFinishedGoodsTransferNoteDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesMaterialsBatchFinishedGoodsTransferNoteDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesProductsProductionUpdateBatchManufacturingRecord = {
  batchNumber?: string | null;
  manufacturingDate?: string | null;
  expiryDate?: string | null;
  batchQuantity?: number;
  productPackingId?: string | null;
};
export type DomainEntitiesProductsProductionCreateBatchPackagingRecord = {
  productionScheduleProductId?: string;
  productionActivityStepId?: string;
  batchNumber?: string | null;
  manufacturingDate?: string | null;
  expiryDate?: string | null;
  batchQuantity?: number;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProductsProductionBatchPackagingRecordDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesProductsProductionBatchPackagingRecordDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesProductsProductionUpdateBatchPackagingRecord = {
  batchNumber?: string | null;
  manufacturingDate?: string | null;
  expiryDate?: string | null;
  batchQuantity?: number;
  productPackingId?: string | null;
};
export type DomainEntitiesProductionSchedulesStockTransfersRequestStockTransferSourceRequest =
  {
    fromDepartmentId?: string;
    quantity?: number;
  };
export type DomainEntitiesProductionSchedulesStockTransfersRequestCreateStockTransferRequest =
  {
    code?: string | null;
    materialId?: string;
    uoMId?: string | null;
    reason?: string | null;
    requiredQuantity?: number;
    productId?: string | null;
    productionScheduleId?: string | null;
    productionActivityStepId?: string | null;
    sources?:
      | DomainEntitiesProductionSchedulesStockTransfersRequestStockTransferSourceRequest[]
      | null;
  };
export type DomainEntitiesProductionSchedulesStockTransfersStockTransferStatus =
  0 | 1 | 2 | 3;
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
export type DomainEntitiesProductionSchedulesStockTransfersStockTransferSourceDto =
  {
    id?: string;
    createdBy?: DomainEntitiesUsersUserDto;
    createdAt?: string;
    fromDepartment?: DomainEntitiesDepartmentsDepartmentDto;
    toDepartment?: DomainEntitiesDepartmentsDepartmentDto;
    quantity?: number;
    status?: DomainEntitiesProductionSchedulesStockTransfersStockTransferStatus;
    approvedAt?: string | null;
    issuedAt?: string | null;
  };
export type DomainEntitiesProductionSchedulesStockTransfersStockTransferDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  code?: string | null;
  material?: DomainEntitiesMaterialsMaterialDto;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  productionScheduleProduct?: DomainEntitiesProductionSchedulesProductionScheduleProductDto;
  reason?: string | null;
  requiredQuantity?: number;
  status?: DomainEntitiesProductionSchedulesStockTransfersStockTransferStatus;
  sources?:
    | DomainEntitiesProductionSchedulesStockTransfersStockTransferSourceDto[]
    | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProductionSchedulesStockTransfersStockTransferDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?:
      DomainEntitiesProductionSchedulesStockTransfersStockTransferDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesProductionSchedulesStockTransfersDepartmentStockTransferDto =
  {
    id?: string;
    createdBy?: DomainEntitiesUsersUserDto;
    createdAt?: string;
    material?: DomainEntitiesMaterialsMaterialDto;
    uoM?: DomainEntitiesBaseUnitOfMeasureDto;
    status?: DomainEntitiesProductionSchedulesStockTransfersStockTransferStatus;
    fromDepartment?: DomainEntitiesDepartmentsDepartmentDto;
    toDepartment?: DomainEntitiesDepartmentsDepartmentDto;
    quantity?: number;
    approvedAt?: string | null;
    issuedAt?: string | null;
    reason?: string | null;
    supplierQuantity?: number | null;
    supplierUoM?: DomainEntitiesBaseUnitOfMeasureDto;
    rejectionReason?: string | null;
    rejectedAt?: string | null;
    rejectedBy?: SharedCollectionItemDto;
  };
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProductionSchedulesStockTransfersDepartmentStockTransferDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?:
      | DomainEntitiesProductionSchedulesStockTransfersDepartmentStockTransferDto[]
      | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesProductionSchedulesStockTransfersRequestRejectStockTransferRequest =
  {
    reason?: string | null;
  };
export type DomainEntitiesProductionSchedulesStockTransfersRequestBatchTransferRequest =
  {
    batchId?: string;
    quantity?: number;
  };
export type DomainEntitiesProductionSchedulesPackingCreateFinalPackingMaterial =
  {
    materialId?: string;
    receivedQuantity?: number;
    subsequentDeliveredQuantity?: number;
    totalReceivedQuantity?: number;
    packedQuantity?: number;
    returnedQuantity?: number;
    rejectedQuantity?: number;
    sampledQuantity?: number;
    totalAccountedForQuantity?: number;
    percentageLoss?: number;
    percentageVarianceDescription?: string | null;
  };
export type DomainEntitiesProductionSchedulesPackingCreateFinalPacking = {
  productionScheduleProductId?: string;
  productionActivityStepId?: string | null;
  materials?:
    DomainEntitiesProductionSchedulesPackingCreateFinalPackingMaterial[] | null;
  numberOfBottlesPerShipper?: number;
  nUmberOfFullShipperPacked?: number;
  leftOver?: number;
  batchSize?: number;
  averageVolumeFilledPerBottle?: number;
  productPackingId?: string | null;
  totalQuantityPacked?: number;
  qualityControlAnalyticalSample?: number;
  retainedSamples?: number;
  stabilitySamples?: number;
  totalNumberOfBottles?: number;
  yieldTotalQuantityPacked?: number;
  totalGainOrLoss?: number;
  totalWeightReceived?: number;
  percentageVarianceDescription?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProductionSchedulesPackingFinalPackingDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesProductionSchedulesPackingFinalPackingDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesMaterialsPartialMaterialToReturn = {
  materialId?: string;
  uoMId?: string | null;
  quantity?: number;
  sourceWarehouseLocationShelfId?: string | null;
  returned?: boolean;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsMaterialReturnNoteDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesMaterialsMaterialReturnNoteDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesMaterialsMaterialReturnNoteDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798ERead =
  {
    data?: DomainEntitiesMaterialsMaterialReturnNoteDtoRead[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesProductionSchedulesCreateProductionExtraPacking = {
  materialId?: string;
  uoMId?: string;
  quantity?: number;
  repackagingId?: string | null;
};
export type DomainEntitiesProductionSchedulesProductionExtraPackingStatus =
  0 | 1 | 2;
export type DomainEntitiesProductionSchedulesProductionExtraPackingWithBatchesDto =
  {
    id?: string;
    createdBy?: DomainEntitiesUsersUserDto;
    createdAt?: string;
    productionScheduleProduct?: DomainEntitiesProductionSchedulesProductionScheduleProductDto;
    material?: DomainEntitiesMaterialsMaterialDto;
    uoM?: DomainEntitiesBaseUnitOfMeasureDto;
    status?: DomainEntitiesProductionSchedulesProductionExtraPackingStatus;
    quantity?: number;
    approved?: boolean;
    batches?: DomainEntitiesMaterialsBatchBatchToSupply[] | null;
    approvalRejectedAt?: string | null;
  };
export type DomainEntitiesProductionSchedulesProductionExtraPackingWithBatchesDtoRead =
  {
    id?: string;
    createdBy?: DomainEntitiesUsersUserDto;
    createdAt?: string;
    productionScheduleProduct?: DomainEntitiesProductionSchedulesProductionScheduleProductDto;
    material?: DomainEntitiesMaterialsMaterialDto;
    uoM?: DomainEntitiesBaseUnitOfMeasureDto;
    status?: DomainEntitiesProductionSchedulesProductionExtraPackingStatus;
    quantity?: number;
    approved?: boolean;
    batches?: DomainEntitiesMaterialsBatchBatchToSupplyRead[] | null;
    approvalRejectedAt?: string | null;
  };
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProductionSchedulesProductionExtraPackingWithBatchesDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?:
      | DomainEntitiesProductionSchedulesProductionExtraPackingWithBatchesDto[]
      | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProductionSchedulesProductionExtraPackingWithBatchesDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798ERead =
  {
    data?:
      | DomainEntitiesProductionSchedulesProductionExtraPackingWithBatchesDtoRead[]
      | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesMaterialsBatchApprovedProductStockDto = {
  transferNoteId?: string;
  productPackingId?: string | null;
  packingStyle?: string | null;
  baseUnit?: string | null;
  quantityPerPack?: number;
  packsPerShipper?: number | null;
  sent?: number;
  received?: number;
  physical?: number;
  reserved?: number;
  available?: number;
  dispatched?: number;
  quarantinedReturns?: number;
  quarantinedAtReceipt?: number;
};
export type DomainEntitiesMaterialsBatchApprovedProductDto = {
  stocks?: DomainEntitiesMaterialsBatchApprovedProductStockDto[] | null;
  product?: DomainEntitiesProductsProductListDto;
  totalQuantity?: number;
  totalRemainingQuantity?: number;
  quantityPerPack?: number;
  totalLoose?: number;
};
export type DomainEntitiesMaterialsBatchApprovedProductDetailDto = {
  product?: DomainEntitiesProductsProductListDto;
  totalQuantity?: number;
  totalRemainingQuantity?: number;
  quantityPerPack?: number;
  totalLoose?: number;
  finishedGoodsTransferNotes?:
    DomainEntitiesMaterialsBatchFinishedGoodsTransferNoteDto[] | null;
};
export type DomainEntitiesProductionSchedulesProductionScheduleReportDto = {
  product?: DomainEntitiesProductsProductListDto;
  unitPrice?: number;
  priceUoM?: string | null;
  currency?: DomainEntitiesCurrenciesCurrencyDto;
  batchSize?: number;
  batches?: number;
  actualQuantity?: number;
  marketType?: SharedCollectionItemDto;
};
export type DomainEntitiesProductionSchedulesProductionScheduleReportDtoRead = {
  product?: DomainEntitiesProductsProductListDto;
  unitPrice?: number;
  priceUoM?: string | null;
  currency?: DomainEntitiesCurrenciesCurrencyDto;
  batchSize?: number;
  batches?: number;
  expectedQuantity?: number;
  expectedAmount?: number;
  actualQuantity?: number;
  actualAmount?: number;
  marketType?: SharedCollectionItemDto;
};
export type DomainEntitiesProductionSchedulesProductionScheduleDetailedReportDto =
  {
    unitPrice?: number;
    priceUoM?: string | null;
    currency?: DomainEntitiesCurrenciesCurrencyDto;
    batchNumber?: string | null;
    packageStyle?: string | null;
    expectedQuantity?: number;
    actualQuantity?: number;
  };
export type DomainEntitiesProductionSchedulesProductionScheduleDetailedReportDtoRead =
  {
    unitPrice?: number;
    priceUoM?: string | null;
    currency?: DomainEntitiesCurrenciesCurrencyDto;
    batchNumber?: string | null;
    packageStyle?: string | null;
    expectedQuantity?: number;
    expectedAmount?: number;
    actualQuantity?: number;
    actualAmount?: number;
  };
export type DomainEntitiesProductionSchedulesForecastMaterialDto = {
  material?: DomainEntitiesMaterialsMaterialDto;
  quantityNeeded?: number;
  quantityOnHand?: number;
  expiredQuantity?: number;
  reservedQuantity?: number;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  isSubstitute?: boolean;
  substituteFor?: DomainEntitiesMaterialsMaterialDto;
  substituteUnavailableReason?: string | null;
};
export type DomainEntitiesProductionSchedulesForecastMaterialDtoRead = {
  material?: DomainEntitiesMaterialsMaterialDto;
  quantityNeeded?: number;
  quantityOnHand?: number;
  expiredQuantity?: number;
  reservedQuantity?: number;
  uoM?: DomainEntitiesBaseUnitOfMeasureDto;
  isAvailable?: boolean;
  isSubstitute?: boolean;
  substituteFor?: DomainEntitiesMaterialsMaterialDto;
  substituteUnavailableReason?: string | null;
};
export type DomainEntitiesWorkOrdersCreateProductionStepRequest = {
  description?: string | null;
  resourceId?: string;
  duration?: string;
  startDate?: string | null;
  endDate?: string | null;
  status?: DomainEntitiesBaseProductionStatus;
  sequence?: number;
};
export type DomainEntitiesWorkOrdersCreateWorkOrderRequest = {
  code?: string | null;
  productId?: string;
  masterProductionScheduleId?: string | null;
  quantity?: number;
  startDate?: string;
  endDate?: string;
  status?: DomainEntitiesBaseProductionStatus;
  batchNumber?: string | null;
  steps?: DomainEntitiesWorkOrdersCreateProductionStepRequest[] | null;
};
export type DomainEntitiesProductionSchedulesMasterProductionScheduleDto = {
  product?: SharedCollectionItemDto;
  plannedStartDate?: string;
  plannedEndDate?: string;
  plannedQuantity?: number;
  status?: DomainEntitiesBaseProductionStatus;
  workOrders?: DomainEntitiesWorkOrdersWorkOrderDto[] | null;
};
export type DomainEntitiesWorkOrdersProductionStepDto = {
  workOrder?: DomainEntitiesWorkOrdersWorkOrderDto;
  description?: string | null;
  resource?: DomainEntitiesBaseResourceDto;
  duration?: string;
  startDate?: string | null;
  endDate?: string | null;
  status?: DomainEntitiesBaseProductionStatus;
  sequence?: number;
};
export type DomainEntitiesWorkOrdersWorkOrderDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  code?: string | null;
  product?: SharedCollectionItemDto;
  masterProductionSchedule?: DomainEntitiesProductionSchedulesMasterProductionScheduleDto;
  quantity?: number;
  startDate?: string;
  endDate?: string;
  status?: DomainEntitiesBaseProductionStatus;
  batchNumber?: string | null;
  steps?: DomainEntitiesWorkOrdersProductionStepDto[] | null;
};
export type DomainEntitiesWorkOrdersUpdateWorkOrderRequest = {
  code?: string | null;
  productId?: string;
  masterProductionScheduleId?: string | null;
  quantity?: number;
  startDate?: string;
  endDate?: string;
  status?: DomainEntitiesBaseProductionStatus;
  batchNumber?: string | null;
  steps?: DomainEntitiesWorkOrdersCreateProductionStepRequest[] | null;
};
export type DomainEntitiesProductsProductionProductionProcedureRepairResult = {
  stepsUpdated?: number;
  stepsAdded?: number;
  stepsRemoved?: number;
  /** Steps already started that the procedure no longer has: they are kept as they are. */
  stepsKept?: string[] | null;
};
export type DomainEntitiesProductsProductionIssuedMaterialRepairKind = 0 | 1;
export type DomainEntitiesProductsProductionIssuedMaterialRepairLotDto = {
  materialBatchId?: string;
  shelfId?: string;
  batchNumber?: string | null;
  adjustment?: number;
};
export type DomainEntitiesProductsProductionIssuedMaterialRepairRowDto = {
  materialId?: string;
  code?: string | null;
  name?: string | null;
  unit?: string | null;
  approvedQuantity?: number;
  beforeQuantity?: number;
  targetQuantity?: number;
  adjustment?: number;
  availableQuantity?: number;
  lots?: DomainEntitiesProductsProductionIssuedMaterialRepairLotDto[] | null;
};
export type DomainEntitiesProductsProductionIssuedMaterialRepairHistoryDto = {
  id?: string;
  actorId?: string;
  appliedAt?: string;
  reason?: string | null;
  rows?: DomainEntitiesProductsProductionIssuedMaterialRepairRowDto[] | null;
};
export type DomainEntitiesProductsProductionIssuedMaterialRepairPreviewDto = {
  batchId?: string;
  batchNumber?: string | null;
  kind?: DomainEntitiesProductsProductionIssuedMaterialRepairKind;
  requisitionCode?: string | null;
  previewToken?: string | null;
  canApply?: boolean;
  hasChanges?: boolean;
  blockers?: string[] | null;
  rows?: DomainEntitiesProductsProductionIssuedMaterialRepairRowDto[] | null;
  history?:
    DomainEntitiesProductsProductionIssuedMaterialRepairHistoryDto[] | null;
};
export type DomainEntitiesProductsProductionIssuedMaterialRepairResultDto = {
  repairId?: string | null;
  applied?: boolean;
  alreadyApplied?: boolean;
};
export type DomainEntitiesProductsProductionApplyIssuedMaterialRepairRequest = {
  requestId?: string;
  previewToken: string;
  reason: string;
};
export type DomainEntitiesProductsProductionProductionUnstartReservationDto = {
  id?: string;
  materialCode?: string | null;
  materialName?: string | null;
  lotNumber?: string | null;
  unit?: string | null;
  quantity?: number;
};
export type DomainEntitiesProductsProductionProductionUnstartPreviewDto = {
  activityId?: string;
  batchId?: string;
  scheduleId?: string;
  productName?: string | null;
  batchNumber?: string | null;
  previewToken?: string | null;
  canApply?: boolean;
  alreadyUnstarted?: boolean;
  blockers?: string[] | null;
  stepsToArchive?: number;
  draftDocumentsToArchive?: number;
  scheduleStatusBefore?: number;
  scheduleStatusAfter?: number;
  reservations?:
    DomainEntitiesProductsProductionProductionUnstartReservationDto[] | null;
};
export type DomainEntitiesProductsProductionProductionUnstartResultDto = {
  repairId?: string;
  batchId?: string;
  scheduleId?: string;
  alreadyApplied?: boolean;
};
export type DomainEntitiesProductsProductionProductionUnstartRequest = {
  requestId?: string;
  previewToken: string;
  reason: string;
};
export type DomainEntitiesProductsProductionProductionMaterialRepairLine = {
  materialId?: string;
  name?: string | null;
  unit?: string | null;
  before?: number;
  after?: number;
  reservedBefore?: number;
  reservedAfter?: number;
  shortage?: number;
};
export type DomainEntitiesProductsProductionProductionMaterialRepairPreview = {
  activityId?: string;
  batchId?: string;
  kind?: DomainEntitiesMaterialsMaterialKind;
  previewHash?: string | null;
  sourceHash?: string | null;
  baseline?: string | null;
  hasChanges?: boolean;
  approvalRequired?: boolean;
  requisitionId?: string | null;
  lines?: DomainEntitiesProductsProductionProductionMaterialRepairLine[] | null;
  blockers?: string[] | null;
};
export type DomainEntitiesProductsProductionProductionMaterialRepairResult = {
  repairId?: string;
  changed?: boolean;
  approvalRequired?: boolean;
  revision?: number;
};
export type DomainEntitiesProductsProductionApplyProductionMaterialRepair = {
  requestId?: string;
  previewHash: string;
  reason: string;
};
export type DomainEntitiesProductsProductionIssuedBmrRow = {
  id?: string;
  scheduleProductId?: string;
  productId?: string;
  productName?: string | null;
  productCode?: string | null;
  departmentName?: string | null;
  scheduleCode?: string | null;
  batchNumber?: string | null;
  manufacturingDate?: string | null;
  expiryDate?: string | null;
  issuedAt?: string;
  isRetired?: boolean;
  pendingRevisions?: number;
};
export type DomainEntitiesProductsProductionIssuedBmrPage = {
  data?: DomainEntitiesProductsProductionIssuedBmrRow[] | null;
  pageIndex?: number;
  pageCount?: number;
  totalRecordCount?: number;
};
export type DomainEntitiesProductsProductionIssuedBmrChangeDto = {
  id?: string;
  revisionId?: string | null;
  actorName?: string | null;
  occurredAt?: string;
  reason?: string | null;
  previousBatchNumber?: string | null;
  batchNumber?: string | null;
  previousManufacturingDate?: string | null;
  previousExpiryDate?: string | null;
  manufacturingDate?: string | null;
  expiryDate?: string | null;
};
export type DomainEntitiesProductsProductionIssuedBmrRevisionStatus = 0 | 1 | 2;
export type DomainEntitiesProductsProductionIssuedBmrRevisionDto = {
  id?: string;
  requestedByName?: string | null;
  requestedAt?: string;
  reason?: string | null;
  batchNumber?: string | null;
  previousManufacturingDate?: string | null;
  previousExpiryDate?: string | null;
  manufacturingDate?: string;
  expiryDate?: string;
  status?: DomainEntitiesProductsProductionIssuedBmrRevisionStatus;
  reviewedByName?: string | null;
  reviewedAt?: string | null;
  reviewReason?: string | null;
  isRequester?: boolean;
};
export type DomainEntitiesProductsProductionIssuedBmrHistory = {
  changes?: DomainEntitiesProductsProductionIssuedBmrChangeDto[] | null;
  revisions?: DomainEntitiesProductsProductionIssuedBmrRevisionDto[] | null;
};
export type DomainEntitiesProductsProductionCorrectIssuedBmrNumber = {
  expectedBatchNumber: string;
  expectedManufacturingDate?: string | null;
  expectedExpiryDate?: string | null;
  reason: string;
  batchNumber: string;
};
export type DomainEntitiesProductsProductionRequestIssuedBmrRevision = {
  expectedBatchNumber: string;
  expectedManufacturingDate?: string | null;
  expectedExpiryDate?: string | null;
  reason: string;
  manufacturingDate?: string;
  expiryDate?: string;
};
export type DomainEntitiesProductsProductionReviewIssuedBmrRevision = {
  approve?: boolean;
  reason: string;
};
export type DomainEntitiesProductsProductionScheduleRepairKind = 0 | 1 | 2;
export type DomainEntitiesProductsProductionScheduleRepairBatchPreview = {
  batchId?: string;
  activityId?: string | null;
  batchNumber?: string | null;
  status?: string | null;
  message?: string | null;
  materials?: DomainEntitiesProductsProductionProductionMaterialRepairPreview;
  procedure?: DomainEntitiesProductsProductionProductionProcedureRepairResult;
  evidenceHash?: string | null;
};
export type DomainEntitiesProductsProductionScheduleRepairPreview = {
  scheduleId?: string;
  productId?: string;
  kind?: DomainEntitiesProductsProductionScheduleRepairKind;
  previewHash?: string | null;
  canApply?: boolean;
  blockers?: string[] | null;
  batches?: DomainEntitiesProductsProductionScheduleRepairBatchPreview[] | null;
};
export type DomainEntitiesProductsProductionScheduleRepairResult = {
  repairId?: string;
  alreadyApplied?: boolean;
  repaired?: number;
  unchanged?: number;
  skipped?: number;
  requiringApproval?: number;
};
export type DomainEntitiesProductsProductionApplyScheduleRepair = {
  requestId?: string;
  previewHash: string;
  reason: string;
};
export type DomainEntitiesProductsProductionReservationRepairCandidateDto = {
  batchId?: string;
  batchNumber?: string | null;
  shelfId?: string;
  shelf?: string | null;
  availableQuantity?: number;
};
export type DomainEntitiesProductsProductionReservationRepairRowDto = {
  reservationId?: string;
  requisitionCode?: string | null;
  materialCode?: string | null;
  materialName?: string | null;
  unit?: string | null;
  quantity?: number;
  oldBatchId?: string;
  oldBatchNumber?: string | null;
  oldShelf?: string | null;
  candidates?:
    DomainEntitiesProductsProductionReservationRepairCandidateDto[] | null;
};
export type DomainEntitiesProductsProductionReservationRepairHistoryDto = {
  id?: string;
  actorId?: string;
  actorName?: string | null;
  appliedAt?: string;
  reason?: string | null;
  rows?: DomainEntitiesProductsProductionReservationRepairRowDto[] | null;
};
export type DomainEntitiesProductsProductionReservationRepairPreviewDto = {
  batchId?: string;
  batchNumber?: string | null;
  migrationId?: string;
  migrationFile?: string | null;
  previewToken?: string | null;
  hasChanges?: boolean;
  canApply?: boolean;
  blockers?: string[] | null;
  rows?: DomainEntitiesProductsProductionReservationRepairRowDto[] | null;
  history?:
    DomainEntitiesProductsProductionReservationRepairHistoryDto[] | null;
};
export type DomainEntitiesProductsProductionReservationRepairResultDto = {
  repairId?: string;
  alreadyApplied?: boolean;
};
export type DomainEntitiesProductsProductionReservationRepairRequest = {
  requestId?: string;
  previewToken: string;
  reason: string;
};
export type DomainEntitiesProductsProductionUpcomingBatchMaterial = {
  materialId?: string;
  materialCode?: string | null;
  materialName?: string | null;
  kind?: DomainEntitiesMaterialsMaterialKind;
  lotNumber?: string | null;
  warehouse?: string | null;
  location?: string | null;
  quantity?: number;
  unit?: string | null;
  arNumber?: string | null;
};
export type DomainEntitiesProductsProductionUpcomingBatchIssue = {
  bmrId?: string;
  productionScheduleProductId?: string;
  productCode?: string | null;
  productName?: string | null;
  scheduleCode?: string | null;
  startedAt?: string;
  batchNumber?: string | null;
  batchQuantity?: number;
  batchUnit?: string | null;
  materials?: DomainEntitiesProductsProductionUpcomingBatchMaterial[] | null;
};
export type DomainEntitiesProductsProductionUpcomingBatchIssuePage = {
  data?: DomainEntitiesProductsProductionUpcomingBatchIssue[] | null;
  totalRecordCount?: number;
  pageIndex?: number;
  pageCount?: number;
};
export type DomainEntitiesRequisitionsAlternativeBatchDto = {
  batch?: DomainEntitiesMaterialsBatchMaterialBatchListDto;
  quantityAvailable?: number;
  warehouse?: SharedCollectionItemDto;
  warehouseLocationShelfId?: string | null;
  warehouseLocationShelf?: DomainEntitiesWarehousesMaterialWarehouseLocationShelfDto;
};
export type DomainEntitiesRequisitionsAlternativeBatchDtoRead = {
  batch?: DomainEntitiesMaterialsBatchMaterialBatchListDtoRead;
  quantityAvailable?: number;
  warehouse?: SharedCollectionItemDto;
  warehouseLocationShelfId?: string | null;
  warehouseLocationShelf?: DomainEntitiesWarehousesMaterialWarehouseLocationShelfDto;
};
export type DomainEntitiesRequisitionsMaterialAlternativeBatchesDto = {
  material?: DomainEntitiesMaterialsMaterialDto;
  requestedQuantity?: number;
  currentReservedBatches?: DomainEntitiesMaterialsBatchBatchToSupply[] | null;
  alternativeBatches?: DomainEntitiesRequisitionsAlternativeBatchDto[] | null;
};
export type DomainEntitiesRequisitionsMaterialAlternativeBatchesDtoRead = {
  material?: DomainEntitiesMaterialsMaterialDto;
  requestedQuantity?: number;
  currentReservedBatches?:
    DomainEntitiesMaterialsBatchBatchToSupplyRead[] | null;
  alternativeBatches?:
    DomainEntitiesRequisitionsAlternativeBatchDtoRead[] | null;
};
export type DomainEntitiesProductsProductionIssuedBmrProductTotal = {
  productId?: string;
  productName?: string | null;
  productCode?: string | null;
  departmentName?: string | null;
  batches?: number;
  retired?: number;
  firstIssuedAt?: string;
  lastIssuedAt?: string;
};
export type DomainEntitiesProductsProductionIssuedBmrRegister = {
  rows?: DomainEntitiesProductsProductionIssuedBmrRow[] | null;
  byProduct?: DomainEntitiesProductsProductionIssuedBmrProductTotal[] | null;
  total?: number;
  truncated?: boolean;
};
export type DomainEntitiesProformaInvoicesVerifyFinishedGoodsCustomerPoLine = {
  proformaInvoiceProductId?: string;
  quantity?: number;
  unitPrice?: number;
  currencyId?: string;
};
export type DomainEntitiesProformaInvoicesVerifyFinishedGoodsCustomerPoRequest =
  {
    customerPoNumber?: string | null;
    customerPoDate?: string;
    attachmentId?: string;
    lines?:
      DomainEntitiesProformaInvoicesVerifyFinishedGoodsCustomerPoLine[] | null;
  };
export type DomainEntitiesProductionOrdersClearFinishedGoodsDispatchRequest = {
  reason?: string | null;
  paymentOrCreditConfirmed?: boolean;
  customerAuthorisationReference?: string | null;
  minimumRemainingShelfLifeDays?: number;
};
export type DomainEntitiesProductionOrdersDispatchFinishedGoodsRequest = {
  exitReference?: string | null;
  vehicleInspected?: boolean;
  conditionsConfirmed?: boolean;
};
export type DomainEntitiesProductionOrdersDeliverFinishedGoodsRequest = {
  receiverName?: string | null;
  evidenceReference?: string | null;
  conditionNotes?: string | null;
  lines?: DomainEntitiesProductionOrdersFinishedGoodsDeliveryLine[] | null;
};
export type DomainEntitiesFinishedGoodsRecallEvidenceRequest = {
  evidence?: string | null;
};
export type DomainEntitiesFinishedGoodsFinishedGoodsRecallSummaryDto = {
  id?: string;
  code?: string | null;
  batchManufacturingRecordId?: string;
  batchNumber?: string | null;
  productName?: string | null;
  reason?: string | null;
  regulatoryClassification?: string | null;
  authorityReference?: string | null;
  closed?: boolean;
  createdAt?: string;
  closedAt?: string | null;
  closureReport?: string | null;
  unrecoverableYield?: number;
  unrecoverableReason?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesFinishedGoodsFinishedGoodsRecallSummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinishedGoodsFinishedGoodsRecallSummaryDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinishedGoodsCreateFinishedGoodsRecallRequest = {
  batchManufacturingRecordId?: string;
  code?: string | null;
  reason?: string | null;
  regulatoryClassification?: string | null;
  authorityReference?: string | null;
};
export type DomainEntitiesFinishedGoodsFinishedGoodsRecallHistoryDto = {
  id?: string;
  event?: string | null;
  evidence?: string | null;
  actor?: string | null;
  at?: string;
};
export type DomainEntitiesFinishedGoodsFinishedGoodsRecallSettlementDto = {
  id?: string;
  invoiceCode?: string | null;
  kind?: string | null;
  amount?: number;
  currency?: string | null;
  reference?: string | null;
  evidence?: string | null;
  replacementProductionOrderId?: string | null;
  createdAt?: string;
};
export type DomainEntitiesFinishedGoodsFinishedGoodsTraceDto = {
  allocationId?: string;
  transferNoteId?: string;
  transferNoteNumber?: string | null;
  batchNumber?: string | null;
  productName?: string | null;
  packingStyle?: string | null;
  customer?: string | null;
  contact?: string | null;
  deliveryAddress?: string | null;
  stage?: string | null;
  packs?: number;
  yield?: number;
  waybill?: string | null;
  vehicle?: string | null;
  dispatchedAt?: string | null;
  deliveredAt?: string | null;
  notified?: boolean;
  acknowledged?: boolean;
  effectivenessConfirmed?: boolean;
  recoveredYield?: number;
};
export type DomainEntitiesFinishedGoodsFinishedGoodsRecallRecoveryDto = {
  id?: string;
  allocationId?: string;
  finishedGoodsTransferNoteId?: string;
  quantity?: number;
  evidence?: string | null;
  condition?: string | null;
  disposed?: boolean;
  dispositionEvidence?: string | null;
};
export type DomainEntitiesFinishedGoodsFinishedGoodsRecallStockDto = {
  transferNoteId?: string;
  transferNoteNumber?: string | null;
  packingStyle?: string | null;
  unitsPerPack?: number;
  physical?: number;
  reserved?: number;
  quarantinedReturns?: number;
};
export type DomainEntitiesFinishedGoodsCustomerStockTransferDto = {
  id?: string;
  code?: string | null;
  batchManufacturingRecordId?: string;
  batchNumber?: string | null;
  productName?: string | null;
  packingStyle?: string | null;
  packsPerShipper?: number | null;
  fromCustomerId?: string;
  fromCustomerName?: string | null;
  toCustomerId?: string;
  toCustomerName?: string | null;
  toCustomerContact?: string | null;
  packs?: number;
  transferredAt?: string;
  reference?: string | null;
  notes?: string | null;
  createdAt?: string;
  createdByName?: string | null;
};
export type DomainEntitiesFinishedGoodsFinishedGoodsRecallDetailDto = {
  id?: string;
  code?: string | null;
  batchManufacturingRecordId?: string;
  batchNumber?: string | null;
  productName?: string | null;
  reason?: string | null;
  regulatoryClassification?: string | null;
  authorityReference?: string | null;
  closed?: boolean;
  createdAt?: string;
  closedAt?: string | null;
  closureReport?: string | null;
  unrecoverableYield?: number;
  unrecoverableReason?: string | null;
  transferVariance?: number;
  history?: DomainEntitiesFinishedGoodsFinishedGoodsRecallHistoryDto[] | null;
  settlements?:
    DomainEntitiesFinishedGoodsFinishedGoodsRecallSettlementDto[] | null;
  consignments?: DomainEntitiesFinishedGoodsFinishedGoodsTraceDto[] | null;
  recoveries?:
    DomainEntitiesFinishedGoodsFinishedGoodsRecallRecoveryDto[] | null;
  stocks?: DomainEntitiesFinishedGoodsFinishedGoodsRecallStockDto[] | null;
  onSiteYield?: number;
  dispatchedYield?: number;
  recoveredYield?: number;
  signers?: DomainEntitiesReviewsDocumentSignerDto[] | null;
  customerTransfers?:
    DomainEntitiesFinishedGoodsCustomerStockTransferDto[] | null;
};
export type DomainEntitiesFinishedGoodsRecordRecallContactRequest = {
  allocationId?: string;
  acknowledged?: boolean;
  effectivenessConfirmed?: boolean;
  evidence?: string | null;
};
export type DomainEntitiesFinishedGoodsRecordRecallRecoveryRequest = {
  allocationId?: string;
  finishedGoodsTransferNoteId?: string;
  quantity?: number;
  evidence?: string | null;
  condition?: string | null;
};
export type DomainEntitiesFinishedGoodsCloseFinishedGoodsRecallRequest = {
  evidence?: string | null;
  unrecoverableYield?: number;
  unrecoverableReason?: string | null;
};
export type DomainEntitiesFinishedGoodsDisposeRecalledStockRequest = {
  transferNoteId?: string;
  quantity?: number;
  evidence?: string | null;
};
export type DomainEntitiesFinishedGoodsReconcileFinishedGoodsDeparture = {
  allocationId?: string;
  departedAt?: string;
  evidence?: string | null;
};
export type DomainEntitiesFinishedGoodsReconcileFinishedGoodsStockRequest = {
  countedPhysicalYield?: number;
  verifiedUnitsPerPack?: number;
  verifiedPacksPerShipper?: number;
  verifiedPackingStyleName?: string | null;
  evidence?: string | null;
  departures?:
    DomainEntitiesFinishedGoodsReconcileFinishedGoodsDeparture[] | null;
};
export type DomainEntitiesProductionOrdersLoadFinishedGoodsRequest = {
  vehicleRegistration?: string | null;
  driverName?: string | null;
  driverPhone?: string | null;
  loadingLocation?: string | null;
  inspectionReference?: string | null;
  conditionsConfirmed?: boolean;
};
export type AppServicesFinishedGoodsFinishedGoodsInvoiceHistoryDto = {
  id?: string;
  code?: string | null;
  voided?: boolean;
  voidedAt?: string | null;
  createdAt?: string;
  voidReason?: string | null;
};
export type AppServicesFinishedGoodsFinishedGoodsCostBasisDto = {
  productId?: string;
  productPackingId?: string;
  manufacturingCostPerPack?: number;
  currencyId?: string;
  currencyLabel?: string | null;
  approvedCostBasisReference?: string | null;
};
export type AppServicesFinishedGoodsFinishedGoodsDocumentsDto = {
  invoiceHistory?:
    AppServicesFinishedGoodsFinishedGoodsInvoiceHistoryDto[] | null;
  costingConfirmedAt?: string | null;
  costingLines?: AppServicesFinishedGoodsFinishedGoodsCostBasisDto[] | null;
  proformaId?: string | null;
  proformaCode?: string | null;
  customerPoNumber?: string | null;
  customerPoVerifiedAt?: string | null;
  invoiceId?: string | null;
  invoiceCode?: string | null;
  waybillId?: string | null;
  waybillCode?: string | null;
  vehicle?: string | null;
  driver?: string | null;
  driverPhone?: string | null;
  transporter?: string | null;
  deliveryAddress?: string | null;
  storageConditions?: string | null;
  seal?: string | null;
};
export type AppServicesFinishedGoodsFinishedGoodsBatchOptionDto = {
  id?: string;
  batchNumber?: string | null;
  productName?: string | null;
};
export type AppServicesFinishedGoodsFinishedGoodsReconciliationAllocationDto = {
  id?: string;
  orderCode?: string | null;
  customer?: string | null;
  packs?: number;
  deliveredAt?: string | null;
  dispatchedAt?: string | null;
  loadedAt?: string | null;
  cancelled?: boolean;
  departureEvidence?: string | null;
};
export type DomainEntitiesProductionOrdersFinishedGoodsCostingLine = {
  productId?: string;
  productPackingId?: string;
  manufacturingCostPerPack?: number;
  currencyId?: string;
  approvedCostBasisReference?: string | null;
};
export type DomainEntitiesProductionOrdersConfirmFinishedGoodsCostingRequest = {
  approvedBasisConfirmed?: boolean;
  lines?: DomainEntitiesProductionOrdersFinishedGoodsCostingLine[] | null;
};
export type DomainEntitiesFinishedGoodsRecordProductRecallSettlementRequest = {
  invoiceId?: string;
  kind?: string | null;
  amount?: number;
  currencyId?: string;
  reference?: string | null;
  evidence?: string | null;
  replacementProductionOrderId?: string | null;
};
export type AppServicesFinishedGoodsFinishedGoodsWaybillLineDto = {
  product?: string | null;
  packingStyle?: string | null;
  batch?: string | null;
  expiry?: string | null;
  packs?: number;
  baseUnits?: number;
};
export type AppServicesFinishedGoodsFinishedGoodsWaybillPrintDto = {
  documents?: AppServicesFinishedGoodsFinishedGoodsDocumentsDto;
  customer?: string | null;
  customerPhone?: string | null;
  orderCode?: string | null;
  departedAt?: string | null;
  exitReference?: string | null;
  lines?: AppServicesFinishedGoodsFinishedGoodsWaybillLineDto[] | null;
};
export type AppServicesFinishedGoodsFinishedGoodsSettlementCurrencyDto = {
  id?: string;
  label?: string | null;
  invoicedAmount?: number;
};
export type AppServicesFinishedGoodsFinishedGoodsSettlementOptionDto = {
  invoiceId?: string;
  code?: string | null;
  customer?: string | null;
  currencies?:
    AppServicesFinishedGoodsFinishedGoodsSettlementCurrencyDto[] | null;
};
export type DomainEntitiesFinishedGoodsUpdateFinishedGoodsRecallDecisionRequest =
  {
    regulatoryClassification?: string | null;
    authorityReference?: string | null;
    evidence?: string | null;
  };
export type DomainEntitiesProductionSchedulesScheduleBatchPlanLineDto = {
  productId?: string;
  productPackingId?: string;
  packs?: number;
  unitsPerPack?: number | null;
  expectedYieldPerBatch?: number | null;
  fullBatches?: number | null;
  halfBatch?: boolean;
  expectedPacks?: number | null;
  problem?: string | null;
};
export type DomainEntitiesProductionSchedulesScheduleBatchPlanLineRequest = {
  productId?: string;
  productPackingId?: string;
  packs?: number;
};
export type DomainEntitiesProductionSchedulesScheduleBatchPlanRequest = {
  lines?:
    DomainEntitiesProductionSchedulesScheduleBatchPlanLineRequest[] | null;
};
export type DomainEntitiesProductionOrdersDepartmentOrderCustomerDto = {
  id?: string;
  name?: string | null;
  address?: string | null;
};
export type DomainEntitiesProductionOrdersDepartmentOrderProductDto = {
  id?: string;
  code?: string | null;
  name?: string | null;
  packingId?: string | null;
  packingName?: string | null;
  packPerShipper?: number;
};
export type DomainEntitiesProductionOrdersDepartmentOrderNamedDto = {
  id?: string;
  code?: string | null;
  name?: string | null;
};
export type DomainEntitiesProductionOrdersDepartmentOrderSourceLineDto = {
  product?: DomainEntitiesProductionOrdersDepartmentOrderProductDto;
  department?: DomainEntitiesProductionOrdersDepartmentOrderNamedDto;
  quantity?: number;
};
export type DomainEntitiesProductionOrdersDepartmentOrderSourceDto = {
  id?: string;
  code?: string | null;
  customer?: DomainEntitiesProductionOrdersDepartmentOrderCustomerDto;
  createdAt?: string;
  validUntil?: string | null;
  lines?: DomainEntitiesProductionOrdersDepartmentOrderSourceLineDto[] | null;
};
export type DomainEntitiesProductionOrdersDepartmentProductionOrderSourcesDto =
  {
    quotations?:
      DomainEntitiesProductionOrdersDepartmentOrderSourceDto[] | null;
    customerOrders?:
      DomainEntitiesProductionOrdersDepartmentOrderSourceDto[] | null;
  };
export type DomainEntitiesProductionOrdersDepartmentOrderDemandDto = {
  customer?: DomainEntitiesProductionOrdersDepartmentOrderCustomerDto;
  customerOrderId?: string | null;
  customerOrderCode?: string | null;
  quotationId?: string | null;
  quotationCode?: string | null;
  ordered?: number;
  shippers?: number;
  loose?: number;
  fulfilled?: number;
  remaining?: number;
  approved?: boolean;
  rejected?: boolean;
  promisedDeliveryDate?: string | null;
};
export type DomainEntitiesProductionOrdersDepartmentOrderLineDto = {
  product?: DomainEntitiesProductionOrdersDepartmentOrderProductDto;
  ordered?: number;
  fulfilled?: number;
  remaining?: number;
  customers?: DomainEntitiesProductionOrdersDepartmentOrderDemandDto[] | null;
};
export type DomainEntitiesProductionOrdersDepartmentProductionOrderDto = {
  id?: string;
  code?: string | null;
  generationId?: string;
  generationCode?: string | null;
  department?: DomainEntitiesProductionOrdersDepartmentOrderNamedDto;
  createdAt?: string;
  createdBy?: string | null;
  products?: number;
  customers?: number;
  ordered?: number;
  remaining?: number;
  fulfilled?: boolean;
  lines?: DomainEntitiesProductionOrdersDepartmentOrderLineDto[] | null;
  signers?: DomainEntitiesReviewsDocumentSignerDto[] | null;
};
export type DomainEntitiesProductionOrdersGenerateDepartmentProductionOrdersRequest =
  {
    quotationIds?: string[] | null;
    customerOrderIds?: string[] | null;
  };
export type DomainEntitiesProductionOrdersDepartmentProductionOrderListDto = {
  id?: string;
  code?: string | null;
  generationId?: string;
  generationCode?: string | null;
  department?: DomainEntitiesProductionOrdersDepartmentOrderNamedDto;
  createdAt?: string;
  createdBy?: string | null;
  products?: number;
  customers?: number;
  ordered?: number;
  remaining?: number;
  fulfilled?: boolean;
};
export type DomainEntitiesProductionOrdersDepartmentProductionOrderGenerationDto =
  {
    generationId?: string;
    generationCode?: string | null;
    orders?:
      DomainEntitiesProductionOrdersDepartmentProductionOrderListDto[] | null;
  };
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesProductionOrdersDepartmentProductionOrderListDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?:
      DomainEntitiesProductionOrdersDepartmentProductionOrderListDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesProductionSchedulesPackingPackingDeviationDto = {
  id?: string;
  batchNumber?: string | null;
  productName?: string | null;
  packingStyle?: string | null;
  requestedAt?: string;
  expectedYield?: number;
  submission?: DomainEntitiesProductionSchedulesPackingCreateFinalPacking;
  status?: string | null;
  comments?: string | null;
  decidedAt?: string | null;
};
export type DomainEntitiesProductionSchedulesPackingPackingDeviationDecision = {
  comments?: string | null;
};
export type DomainEntitiesProductionSchedulesAdjustTransferNoteReceiptRequest =
  {
    physicalCount?: number;
    damaged?: number;
    noLabel?: number;
    quarantined?: number;
    rejected?: number;
    quantityReceived?: number;
    notes?: string | null;
    seenQuantityReceived?: number;
    seenQuarantined?: number;
  };
export type AppServicesFinishedGoodsPackingListBatchDto = {
  finishedGoodsTransferNoteId?: string;
  batchNumber?: string | null;
  manufacturingDate?: string | null;
  expiryDate?: string | null;
  packingStyle?: string | null;
  packsPerShipper?: number | null;
  availablePacks?: number;
};
export type AppServicesFinishedGoodsPackingListRequestProductDto = {
  productId?: string;
  productName?: string | null;
  productCode?: string | null;
  productPackingId?: string | null;
  packingStyle?: string | null;
  packsPerShipper?: number | null;
  requested?: number;
  available?: number;
  batches?: AppServicesFinishedGoodsPackingListBatchDto[] | null;
};
export type AppServicesFinishedGoodsPackingListRequestDto = {
  departmentProductionOrderId?: string;
  code?: string | null;
  productionOrderId?: string;
  orderCode?: string | null;
  products?: AppServicesFinishedGoodsPackingListRequestProductDto[] | null;
};
export type DomainEntitiesShippingLoadableLineDto = {
  allocateProductionOrderId?: string;
  packingListCode?: string | null;
  productId?: string;
  productName?: string | null;
  productPackingId?: string | null;
  packingStyle?: string | null;
  packsPerShipper?: number | null;
  finishedGoodsTransferNoteId?: string;
  batchNumber?: string | null;
  plannedPacks?: number;
};
export type DomainEntitiesShippingOwedPacksDto = {
  allocateProductionOrderId?: string;
  packingListCode?: string | null;
  productId?: string;
  productName?: string | null;
  productPackingId?: string | null;
  packingStyle?: string | null;
  packsPerShipper?: number | null;
  packs?: number;
};
export type DomainEntitiesShippingReplacementStockDto = {
  finishedGoodsTransferNoteId?: string;
  batchNumber?: string | null;
  expiryDate?: string | null;
  availablePacks?: number;
  productPackingId?: string | null;
};
export type DomainEntitiesShippingReadyForLoadingDto = {
  commercialTransactionId?: string;
  code?: string | null;
  customerId?: string;
  customerName?: string | null;
  orderApproved?: boolean;
  status?: string | null;
  packingLists?: string[] | null;
  lines?: DomainEntitiesShippingLoadableLineDto[] | null;
  owed?: DomainEntitiesShippingOwedPacksDto[] | null;
  stock?: DomainEntitiesShippingReplacementStockDto[] | null;
};
export type DomainEntitiesShippingLoadingRecordLineDto = {
  id?: string;
  packingListCode?: string | null;
  productName?: string | null;
  packingStyle?: string | null;
  packsPerShipper?: number | null;
  batchNumber?: string | null;
  plannedPacks?: number;
  loadedPacks?: number;
  damagedPacks?: number;
  isReplacement?: boolean;
  shortageReason?: string | null;
};
export type DomainEntitiesShippingLoadingRecordDto = {
  id?: string;
  code?: string | null;
  commercialTransactionCode?: string | null;
  customerName?: string | null;
  vehicle?: string | null;
  containerReference?: string | null;
  loadingSupervisorName?: string | null;
  driverName?: string | null;
  driverPhone?: string | null;
  completedAt?: string;
  orderApproved?: boolean;
  dispatched?: boolean;
  status?: string | null;
  waybillCode?: string | null;
  totalLoaded?: number;
  lines?: DomainEntitiesShippingLoadingRecordLineDto[] | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesShippingLoadingRecordDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesShippingLoadingRecordDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesShippingShippingCreatedDto = {
  id?: string;
  code?: string | null;
};
export type DomainEntitiesShippingCreateLoadingRecordLine = {
  allocateProductionOrderId?: string;
  finishedGoodsTransferNoteId?: string;
  loadedPacks?: number;
  damagedPacks?: number;
  damageNotes?: string | null;
  shortageReason?: string | null;
};
export type DomainEntitiesShippingLoadingReplacementRequest = {
  allocateProductionOrderId?: string;
  productPackingId?: string;
  finishedGoodsTransferNoteId?: string;
  packs?: number;
};
export type DomainEntitiesShippingCreateLoadingRecordRequest = {
  commercialTransactionId?: string;
  vehicle?: string | null;
  containerReference?: string | null;
  loadingSupervisorId?: string;
  driverName?: string | null;
  driverPhone?: string | null;
  lines?: DomainEntitiesShippingCreateLoadingRecordLine[] | null;
  replacements?: DomainEntitiesShippingLoadingReplacementRequest[] | null;
};
export type DomainEntitiesShippingLoadingSupervisorDto = {
  id?: string;
  name?: string | null;
  departmentName?: string | null;
};
export type DomainEntitiesShippingDeliveryMethod = 0 | 1 | 2;
export type DomainEntitiesShippingShipmentWaybillStatus = 0 | 1 | 2;
export type DomainEntitiesShippingShipmentStatus = 0 | 1 | 2 | 3 | 4;
export type DomainEntitiesShippingShipmentWaybillLineDto = {
  id?: string;
  packingListCode?: string | null;
  productId?: string;
  productName?: string | null;
  packingStyle?: string | null;
  packsPerShipper?: number | null;
  batchNumber?: string | null;
  manufacturingDate?: string | null;
  expiryDate?: string | null;
  loadedPacks?: number;
  deliveredPacks?: number | null;
};
export type DomainEntitiesShippingShipmentWaybillDto = {
  id?: string;
  code?: string | null;
  loadingRecordCode?: string | null;
  commercialTransactionCode?: string | null;
  customerName?: string | null;
  customerAddress?: string | null;
  deliveryMethod?: DomainEntitiesShippingDeliveryMethod;
  status?: DomainEntitiesShippingShipmentWaybillStatus;
  shipmentStatus?: DomainEntitiesShippingShipmentStatus;
  vehicle?: string | null;
  containerReference?: string | null;
  driverName?: string | null;
  driverPhone?: string | null;
  issuedAt?: string;
  dispatchedAt?: string | null;
  podReference?: string | null;
  receivedBy?: string | null;
  deliveryNotes?: string | null;
  totalLoaded?: number;
  totalDelivered?: number;
  lines?: DomainEntitiesShippingShipmentWaybillLineDto[] | null;
  signers?: DomainEntitiesReviewsDocumentSignerDto[] | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesShippingShipmentWaybillDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesShippingShipmentWaybillDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesShippingIssueWaybillRequest = {
  loadingRecordId?: string;
  deliveryMethod?: DomainEntitiesShippingDeliveryMethod;
};
export type DomainEntitiesShippingRecordPodLine = {
  lineId?: string;
  deliveredPacks?: number;
};
export type DomainEntitiesShippingRecordPodRequest = {
  shipmentStatus?: DomainEntitiesShippingShipmentStatus;
  podReference?: string | null;
  receivedBy?: string | null;
  deliveryNotes?: string | null;
  lines?: DomainEntitiesShippingRecordPodLine[] | null;
};
export type DomainEntitiesShippingBatchSubstitutionStatus = 0 | 1 | 2;
export type DomainEntitiesShippingBatchSubstitutionDto = {
  id?: string;
  code?: string | null;
  allocateProductionOrderId?: string;
  packingListCode?: string | null;
  productName?: string | null;
  originalBatch?: string | null;
  replacementBatch?: string | null;
  packs?: number;
  reason?: string | null;
  supervisorName?: string | null;
  status?: DomainEntitiesShippingBatchSubstitutionStatus;
  createdAt?: string;
  decisionComments?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesShippingBatchSubstitutionDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesShippingBatchSubstitutionDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesShippingRequestBatchSubstitution = {
  allocateProductionOrderId?: string;
  originalNoteId?: string;
  replacementNoteId?: string;
  packs?: number;
  reason?: string | null;
};
export type DomainEntitiesShippingReplacementBatchDto = {
  finishedGoodsTransferNoteId?: string;
  batchNumber?: string | null;
  expiryDate?: string | null;
  availablePacks?: number;
};
export type DomainEntitiesShippingSubstitutableBatchDto = {
  finishedGoodsTransferNoteId?: string;
  batchNumber?: string | null;
  productId?: string;
  productName?: string | null;
  packingStyle?: string | null;
  packs?: number;
  replacements?: DomainEntitiesShippingReplacementBatchDto[] | null;
};
export type DomainEntitiesShippingSubstitutablePackingListDto = {
  id?: string;
  code?: string | null;
  customerName?: string | null;
  batches?: DomainEntitiesShippingSubstitutableBatchDto[] | null;
};
export type DomainEntitiesShippingDecideBatchSubstitutionRequest = {
  comments?: string | null;
};
export type DomainEntitiesFinishedGoodsFinishedGoodsRepackagingSource =
  0 | 1 | 2 | 3;
export type DomainEntitiesFinishedGoodsFinishedGoodsRepackagingNoteDto = {
  id?: string;
  transferNoteNumber?: string | null;
  quantity?: number;
  createdAt?: string;
  received?: boolean;
  returned?: boolean;
};
export type DomainEntitiesFinishedGoodsFinishedGoodsRepackagingMaterialDto = {
  id?: string;
  materialName?: string | null;
  quantity?: number;
  unit?: string | null;
  status?: string | null;
};
export type DomainEntitiesFinishedGoodsFinishedGoodsRepackagingDto = {
  id?: string;
  code?: string | null;
  source?: DomainEntitiesFinishedGoodsFinishedGoodsRepackagingSource;
  finishedGoodsTransferNoteId?: string;
  transferNoteNumber?: string | null;
  loadingRecordCode?: string | null;
  packingListCode?: string | null;
  batchManufacturingRecordId?: string;
  productionScheduleProductId?: string;
  productionActivityId?: string | null;
  productionActivityStepId?: string | null;
  batchNumber?: string | null;
  productId?: string;
  productName?: string | null;
  productCode?: string | null;
  departmentId?: string | null;
  departmentName?: string | null;
  productPackingId?: string | null;
  uoMId?: string | null;
  packingStyle?: string | null;
  unitsPerPack?: number;
  packsPerShipper?: number | null;
  damagedQuantity?: number;
  noLabelQuantity?: number;
  resentQuantity?: number;
  remainingQuantity?: number;
  notes?: string | null;
  createdAt?: string;
  createdByName?: string | null;
  resentNotes?:
    DomainEntitiesFinishedGoodsFinishedGoodsRepackagingNoteDto[] | null;
  extraMaterials?:
    DomainEntitiesFinishedGoodsFinishedGoodsRepackagingMaterialDto[] | null;
  exceptionCode?: string | null;
  customerName?: string | null;
  rework?: boolean;
  repackedQuantity?: number;
  completedAt?: string | null;
  completionNotes?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesFinishedGoodsFinishedGoodsRepackagingDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinishedGoodsFinishedGoodsRepackagingDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinishedGoodsReturnTransferNoteRequest = {
  reason?: string | null;
};
export type DomainEntitiesShippingUnloadRequest = {
  reason?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesFinishedGoodsCustomerStockTransferDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version1000020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinishedGoodsCustomerStockTransferDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinishedGoodsLogCustomerStockTransferRequest = {
  finishedGoodsTransferNoteId?: string;
  fromCustomerId?: string;
  toCustomerId?: string;
  packs?: number;
  transferredAt?: string;
  reference?: string | null;
  notes?: string | null;
};
export type DomainEntitiesFinishedGoodsCustomerHoldingDto = {
  batchManufacturingRecordId?: string;
  batchNumber?: string | null;
  productName?: string | null;
  expiryDate?: string | null;
  finishedGoodsTransferNoteId?: string;
  packingStyle?: string | null;
  packsPerShipper?: number | null;
  customerId?: string;
  customerName?: string | null;
  dispatchedPacks?: number;
  returnedPacks?: number;
  sentBackPacks?: number;
  transferredInPacks?: number;
  transferredOutPacks?: number;
  heldPacks?: number;
  refusablePacks?: number;
};
export type DomainEntitiesFinishedGoodsTransferCustomerDto = {
  id?: string;
  name?: string | null;
};
export type DomainEntitiesFinishedGoodsFinishedGoodsExceptionType =
  0 | 1 | 2 | 3 | 4 | 5 | 6;
export type DomainEntitiesFinishedGoodsFinishedGoodsExceptionStatus =
  0 | 1 | 2 | 3 | 4 | 5;
export type DomainEntitiesFinishedGoodsExceptionRepackagingDto = {
  id?: string;
  code?: string | null;
  rework?: boolean;
  packs?: number;
  repackedPacks?: number | null;
  createdAt?: string;
  completedAt?: string | null;
};
export type DomainEntitiesFinishedGoodsReturnedGoodsShipmentStatus = 0 | 1 | 2;
export type DomainEntitiesFinishedGoodsExceptionShipmentDto = {
  id?: string;
  waybillCode?: string | null;
  status?: DomainEntitiesFinishedGoodsReturnedGoodsShipmentStatus;
  packs?: number;
};
export type DomainEntitiesFinishedGoodsFinishedGoodsExceptionDto = {
  id?: string;
  code?: string | null;
  type?: DomainEntitiesFinishedGoodsFinishedGoodsExceptionType;
  status?: DomainEntitiesFinishedGoodsFinishedGoodsExceptionStatus;
  batchManufacturingRecordId?: string;
  batchNumber?: string | null;
  productName?: string | null;
  packingStyle?: string | null;
  packsPerShipper?: number | null;
  departmentName?: string | null;
  customerId?: string | null;
  customerName?: string | null;
  packingListCode?: string | null;
  originalWaybill?: string | null;
  recalled?: boolean;
  packs?: number;
  restrictedPacks?: number;
  withDepartmentPacks?: number;
  readyPacks?: number;
  loadedPacks?: number;
  sentBackPacks?: number;
  destroyedPacks?: number;
  returnedToDepartmentPacks?: number;
  reason?: string | null;
  notes?: string | null;
  destructionEvidence?: string | null;
  destroyedAt?: string | null;
  cancellationReason?: string | null;
  createdAt?: string;
  createdByName?: string | null;
  repackagings?: DomainEntitiesFinishedGoodsExceptionRepackagingDto[] | null;
  shipments?: DomainEntitiesFinishedGoodsExceptionShipmentDto[] | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesFinishedGoodsFinishedGoodsExceptionDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version1000020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinishedGoodsFinishedGoodsExceptionDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinishedGoodsLogFinishedGoodsExceptionRequest = {
  type?: DomainEntitiesFinishedGoodsFinishedGoodsExceptionType;
  finishedGoodsTransferNoteId?: string;
  customerId?: string | null;
  packingListId?: string | null;
  originalWaybill?: string | null;
  packs?: number;
  reason?: string | null;
  notes?: string | null;
};
export type DomainEntitiesFinishedGoodsExceptionBatchDto = {
  batchManufacturingRecordId?: string;
  batchNumber?: string | null;
  productId?: string;
  productName?: string | null;
  productCode?: string | null;
  departmentName?: string | null;
  manufacturingDate?: string | null;
  expiryDate?: string | null;
  status?: DomainEntitiesProductsProductionBatchManufacturingStatus;
  recallCode?: string | null;
  recallOpen?: boolean;
};
export type DomainEntitiesFinishedGoodsBatchStockDto = {
  finishedGoodsTransferNoteId?: string;
  transferNoteNumber?: string | null;
  packingStyle?: string | null;
  packsPerShipper?: number | null;
  receivedPacks?: number;
  freePacks?: number;
  reservedPacks?: number;
  restrictedPacks?: number;
};
export type DomainEntitiesFinishedGoodsBatchConsignmentDto = {
  finishedGoodsTransferNoteId?: string;
  customerId?: string;
  customerName?: string | null;
  packingListId?: string;
  packingListCode?: string | null;
  loadingCode?: string | null;
  waybillCode?: string | null;
  invoiceNumber?: string | null;
  packingStyle?: string | null;
  packsPerShipper?: number | null;
  dispatchedAt?: string | null;
  deliveredAt?: string | null;
  dispatchedPacks?: number;
  receivedPacks?: number;
};
export type DomainEntitiesFinishedGoodsExceptionBatchHistoryDto = {
  batchManufacturingRecordId?: string;
  batchNumber?: string | null;
  productId?: string;
  productName?: string | null;
  productCode?: string | null;
  departmentName?: string | null;
  manufacturingDate?: string | null;
  expiryDate?: string | null;
  status?: DomainEntitiesProductsProductionBatchManufacturingStatus;
  recallCode?: string | null;
  recallOpen?: boolean;
  stocks?: DomainEntitiesFinishedGoodsBatchStockDto[] | null;
  consignments?: DomainEntitiesFinishedGoodsBatchConsignmentDto[] | null;
  holdings?: DomainEntitiesFinishedGoodsCustomerHoldingDto[] | null;
  exceptions?: DomainEntitiesFinishedGoodsFinishedGoodsExceptionDto[] | null;
  transfers?: DomainEntitiesFinishedGoodsCustomerStockTransferDto[] | null;
};
export type DomainEntitiesFinishedGoodsCancelExceptionRequest = {
  reason?: string | null;
};
export type DomainEntitiesFinishedGoodsSendExceptionToDepartmentRequest = {
  packs?: number;
  notes?: string | null;
};
export type DomainEntitiesFinishedGoodsDestroyExceptionRequest = {
  packs?: number;
  evidence?: string | null;
};
export type DomainEntitiesFinishedGoodsReturnedGoodsShipmentLineDto = {
  exceptionId?: string;
  exceptionCode?: string | null;
  productName?: string | null;
  packingStyle?: string | null;
  packsPerShipper?: number | null;
  batchNumber?: string | null;
  expiryDate?: string | null;
  packs?: number;
};
export type DomainEntitiesFinishedGoodsReturnedGoodsShipmentDto = {
  id?: string;
  code?: string | null;
  waybillCode?: string | null;
  status?: DomainEntitiesFinishedGoodsReturnedGoodsShipmentStatus;
  customerId?: string;
  customerName?: string | null;
  deliveryAddress?: string | null;
  customerPhone?: string | null;
  vehicle?: string | null;
  driverName?: string | null;
  driverPhone?: string | null;
  loadingSupervisorName?: string | null;
  loadedAt?: string;
  dispatchedAt?: string | null;
  deliveredAt?: string | null;
  podReference?: string | null;
  receivedBy?: string | null;
  deliveryNotes?: string | null;
  lines?: DomainEntitiesFinishedGoodsReturnedGoodsShipmentLineDto[] | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesFinishedGoodsReturnedGoodsShipmentDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version1000020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinishedGoodsReturnedGoodsShipmentDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinishedGoodsLoadReturnedGoodsLine = {
  exceptionId?: string;
  packs?: number;
};
export type DomainEntitiesFinishedGoodsLoadReturnedGoodsRequest = {
  customerId?: string;
  vehicle?: string | null;
  driverName?: string | null;
  driverPhone?: string | null;
  loadingSupervisorId?: string;
  lines?: DomainEntitiesFinishedGoodsLoadReturnedGoodsLine[] | null;
};
export type DomainEntitiesFinishedGoodsUnloadReturnedGoodsRequest = {
  reason?: string | null;
};
export type DomainEntitiesFinishedGoodsDeliverReturnedGoodsRequest = {
  podReference?: string | null;
  receivedBy?: string | null;
  notes?: string | null;
};
export type DomainEntitiesFinishedGoodsCompleteRepackagingRequest = {
  repackedPacks?: number;
  notes?: string | null;
};
export type DomainEntitiesProductsProductionRawMaterialReconciliationLine = {
  materialId?: string;
  numberOfContainers?: number;
  weightCheckOk?: boolean | null;
  labelCheckOk?: boolean | null;
  documentationCheckOk?: boolean | null;
  remarks?: string | null;
};
export type DomainEntitiesProductsProductionRecordRawMaterialReconciliationRequest =
  {
    materials?:
      DomainEntitiesProductsProductionRawMaterialReconciliationLine[] | null;
    transferToStepId?: string;
    signingReason?: string | null;
  };
export type DomainEntitiesProductsProductionConfirmRawMaterialReconciliationRequest =
  {
    ids?: string[] | null;
    signingReason?: string | null;
  };
export type DomainEntitiesProductsProductionSendBackRawMaterialReconciliationRequest =
  {
    reason?: string | null;
  };
export const {
  usePostApiV1ProductionOrdersMutation,
  useGetApiV1ProductionOrdersQuery,
  useLazyGetApiV1ProductionOrdersQuery,
  useGetApiV1ProductionOrdersByIdQuery,
  useLazyGetApiV1ProductionOrdersByIdQuery,
  usePutApiV1ProductionOrdersByIdMutation,
  useDeleteApiV1ProductionOrdersByIdMutation,
  usePostApiV1ProductionOrdersProformaInvoiceMutation,
  useGetApiV1ProductionOrdersProformaInvoiceQuery,
  useLazyGetApiV1ProductionOrdersProformaInvoiceQuery,
  usePostApiV1ProductionOrdersProformaInvoiceByProformaInvoiceIdCustomerMutation,
  useGetApiV1ProductionOrdersProformaInvoiceByProformaInvoiceIdQuery,
  useLazyGetApiV1ProductionOrdersProformaInvoiceByProformaInvoiceIdQuery,
  usePutApiV1ProductionOrdersProformaInvoiceByIdMutation,
  useDeleteApiV1ProductionOrdersProformaInvoiceByIdMutation,
  usePostApiV1ProductionOrdersInvoiceMutation,
  useGetApiV1ProductionOrdersInvoiceQuery,
  useLazyGetApiV1ProductionOrdersInvoiceQuery,
  useGetApiV1ProductionOrdersInvoiceByIdQuery,
  useLazyGetApiV1ProductionOrdersInvoiceByIdQuery,
  usePutApiV1ProductionOrdersInvoiceByIdMutation,
  useDeleteApiV1ProductionOrdersInvoiceByIdMutation,
  usePostApiV1ProductionOrdersAllocateMutation,
  useGetApiV1ProductionOrdersAllocateQuery,
  useLazyGetApiV1ProductionOrdersAllocateQuery,
  usePutApiV1ProductionOrdersAllocateByAllocateProductionOrderIdMutation,
  useGetApiV1ProductionOrdersAllocateByAllocateProductionOrderIdQuery,
  useLazyGetApiV1ProductionOrdersAllocateByAllocateProductionOrderIdQuery,
  usePutApiV1ProductionOrdersDeliverByAllocateProductionOrderIdMutation,
  usePutApiV1ProductionOrdersLoadByAllocateProductionOrderIdMutation,
  usePostApiV1ProductionOrdersByAllocateProductionOrderIdWaybillMutation,
  useGetApiV1ProductionOrdersWaybillQuery,
  useLazyGetApiV1ProductionOrdersWaybillQuery,
  useGetApiV1ProductionOrdersWaybillByProductionOrderWaybillIdQuery,
  useLazyGetApiV1ProductionOrdersWaybillByProductionOrderWaybillIdQuery,
  usePostApiV1ProductionOrdersWaybillByAllocateProductionOrderIdCustomerMutation,
  useGetProductionStepRecordsQuery,
  useLazyGetProductionStepRecordsQuery,
  usePostApiV1ProductionScheduleMutation,
  useGetApiV1ProductionScheduleQuery,
  useLazyGetApiV1ProductionScheduleQuery,
  useGetApiV1ProductionScheduleByScheduleIdQuery,
  useLazyGetApiV1ProductionScheduleByScheduleIdQuery,
  usePutApiV1ProductionScheduleByScheduleIdMutation,
  useDeleteApiV1ProductionScheduleByScheduleIdMutation,
  useGetApiV1ProductionScheduleProductionScheduleProductByProductionScheduleProductIdQuery,
  useLazyGetApiV1ProductionScheduleProductionScheduleProductByProductionScheduleProductIdQuery,
  usePutApiV1ProductionScheduleByScheduleIdAddProductsMutation,
  useDeleteApiV1ProductionScheduleProductByProductionScheduleProductIdMutation,
  useGetApiV1ProductionScheduleProductionStatusQuery,
  useLazyGetApiV1ProductionScheduleProductionStatusQuery,
  useGetApiV1ProductionScheduleByScheduleIdDetailsQuery,
  useLazyGetApiV1ProductionScheduleByScheduleIdDetailsQuery,
  useGetApiV1ProductionScheduleMaterialStockByProductionScheduleProductIdQuery,
  useLazyGetApiV1ProductionScheduleMaterialStockByProductionScheduleProductIdQuery,
  useGetApiV1ProductionSchedulePackageMaterialStockByProductionScheduleProductIdQuery,
  useLazyGetApiV1ProductionSchedulePackageMaterialStockByProductionScheduleProductIdQuery,
  useGetApiV1ProductionScheduleByProductionScheduleProductIdMaterialsWithInsufficientStockQuery,
  useLazyGetApiV1ProductionScheduleByProductionScheduleProductIdMaterialsWithInsufficientStockQuery,
  useGetApiV1ProductionScheduleByProductionScheduleProductIdPackageMaterialsWithInsufficientStockQuery,
  useLazyGetApiV1ProductionScheduleByProductionScheduleProductIdPackageMaterialsWithInsufficientStockQuery,
  usePostApiV1ProductionScheduleActivityStartByProductionScheduleProductIdMutation,
  useGetApiV1ProductionScheduleActivityQuery,
  useLazyGetApiV1ProductionScheduleActivityQuery,
  useGetApiV1ProductionScheduleActivityByProductionActivityIdQuery,
  useLazyGetApiV1ProductionScheduleActivityByProductionActivityIdQuery,
  useGetApiV1ProductionScheduleActivityProductByProductionScheduleProductIdQuery,
  useLazyGetApiV1ProductionScheduleActivityProductByProductionScheduleProductIdQuery,
  useGetApiV1ProductionScheduleActivityStatusGroupedQuery,
  useLazyGetApiV1ProductionScheduleActivityStatusGroupedQuery,
  useGetApiV1ProductionScheduleActivityOperationGroupedQuery,
  useLazyGetApiV1ProductionScheduleActivityOperationGroupedQuery,
  usePutApiV1ProductionScheduleActivityStepByProductionStepIdStatusMutation,
  useGetApiV1ProductionScheduleActivityStepQuery,
  useLazyGetApiV1ProductionScheduleActivityStepQuery,
  useGetApiV1ProductionScheduleActivityStepByProductionActivityStepIdQuery,
  useLazyGetApiV1ProductionScheduleActivityStepByProductionActivityStepIdQuery,
  useGetApiV1ProductionScheduleActivityStepStatusGroupedQuery,
  useLazyGetApiV1ProductionScheduleActivityStepStatusGroupedQuery,
  useGetApiV1ProductionScheduleActivityStepOperationGroupedQuery,
  useLazyGetApiV1ProductionScheduleActivityStepOperationGroupedQuery,
  usePostApiV1ProductionScheduleManufacturingMutation,
  useGetApiV1ProductionScheduleManufacturingQuery,
  useLazyGetApiV1ProductionScheduleManufacturingQuery,
  useGetApiV1ProductionScheduleManufacturingProductByProductionScheduleProductIdQuery,
  useLazyGetApiV1ProductionScheduleManufacturingProductByProductionScheduleProductIdQuery,
  usePostApiV1ProductionScheduleFinishedGoodsTransferNoteQuantityMutation,
  useGetApiV1ProductionScheduleFinishedGoodsTransferNoteBmrQuantityByBatchManufacturingRecordIdQuery,
  useLazyGetApiV1ProductionScheduleFinishedGoodsTransferNoteBmrQuantityByBatchManufacturingRecordIdQuery,
  usePostApiV1ProductionScheduleFinishedGoodsTransferNoteMutation,
  useGetApiV1ProductionScheduleFinishedGoodsTransferNoteQuery,
  useLazyGetApiV1ProductionScheduleFinishedGoodsTransferNoteQuery,
  useGetApiV1ProductionScheduleFinishedGoodsTransferNoteByIdQuery,
  useLazyGetApiV1ProductionScheduleFinishedGoodsTransferNoteByIdQuery,
  useGetApiV1ProductionScheduleFinishedGoodsTransferNoteBmrByBatchManufacturingRecordIdQuery,
  useLazyGetApiV1ProductionScheduleFinishedGoodsTransferNoteBmrByBatchManufacturingRecordIdQuery,
  useGetApiV1ProductionScheduleFinishedGoodsTransferNoteByProductIdProductQuery,
  useLazyGetApiV1ProductionScheduleFinishedGoodsTransferNoteByProductIdProductQuery,
  usePutApiV1ProductionScheduleByIdMutation,
  useGetApiV1ProductionScheduleManufacturingByBatchManufacturingRecordIdQuery,
  useLazyGetApiV1ProductionScheduleManufacturingByBatchManufacturingRecordIdQuery,
  usePutApiV1ProductionScheduleManufacturingByIdMutation,
  usePutApiV1ProductionScheduleManufacturingIssueByIdMutation,
  usePostApiV1ProductionSchedulePackagingMutation,
  useGetApiV1ProductionSchedulePackagingQuery,
  useLazyGetApiV1ProductionSchedulePackagingQuery,
  useGetApiV1ProductionSchedulePackagingByIdQuery,
  useLazyGetApiV1ProductionSchedulePackagingByIdQuery,
  usePutApiV1ProductionSchedulePackagingByIdMutation,
  usePutApiV1ProductionSchedulePackagingIssueByIdMutation,
  usePostApiV1ProductionScheduleStockTransferMutation,
  useGetApiV1ProductionScheduleStockTransferQuery,
  useLazyGetApiV1ProductionScheduleStockTransferQuery,
  useGetApiV1ProductionScheduleStockTransferUserQuery,
  useLazyGetApiV1ProductionScheduleStockTransferUserQuery,
  useGetApiV1ProductionScheduleStockTransferInBoundQuery,
  useLazyGetApiV1ProductionScheduleStockTransferInBoundQuery,
  useGetApiV1ProductionScheduleStockTransferOutBoundQuery,
  useLazyGetApiV1ProductionScheduleStockTransferOutBoundQuery,
  useGetApiV1ProductionScheduleStockTransferByStockTransferIdQuery,
  useLazyGetApiV1ProductionScheduleStockTransferByStockTransferIdQuery,
  usePutApiV1ProductionScheduleStockTransferApproveByStockTransferIdMutation,
  usePutApiV1ProductionScheduleStockTransferRejectByStockTransferIdMutation,
  useGetApiV1ProductionScheduleStockTransferBatchByStockTransferIdQuery,
  useLazyGetApiV1ProductionScheduleStockTransferBatchByStockTransferIdQuery,
  usePutApiV1ProductionScheduleStockTransferIssueByStockTransferIdMutation,
  usePostApiV1ProductionScheduleFinalPackingMutation,
  useGetApiV1ProductionScheduleFinalPackingQuery,
  useLazyGetApiV1ProductionScheduleFinalPackingQuery,
  useGetApiV1ProductionScheduleFinalPackingByFinalPackingIdQuery,
  useLazyGetApiV1ProductionScheduleFinalPackingByFinalPackingIdQuery,
  usePutApiV1ProductionScheduleFinalPackingByFinalPackingIdMutation,
  useDeleteApiV1ProductionScheduleFinalPackingByFinalPackingIdMutation,
  useGetApiV1ProductionScheduleFinalPackingProductByProductionScheduleProductIdQuery,
  useLazyGetApiV1ProductionScheduleFinalPackingProductByProductionScheduleProductIdQuery,
  useGetApiV1ProductionScheduleStockRequisitionRawByProductionScheduleProductIdQuery,
  useLazyGetApiV1ProductionScheduleStockRequisitionRawByProductionScheduleProductIdQuery,
  useGetApiV1ProductionScheduleStockRequisitionPackageByProductionScheduleProductIdQuery,
  useLazyGetApiV1ProductionScheduleStockRequisitionPackageByProductionScheduleProductIdQuery,
  usePostApiV1ProductionScheduleReturnBeforeProductionMutation,
  usePostApiV1ProductionScheduleReturnAfterProductionMutation,
  useGetApiV1ProductionScheduleMaterialReturnNoteQuery,
  useLazyGetApiV1ProductionScheduleMaterialReturnNoteQuery,
  useGetApiV1ProductionScheduleMaterialReturnNoteByMaterialReturnNoteIdQuery,
  useLazyGetApiV1ProductionScheduleMaterialReturnNoteByMaterialReturnNoteIdQuery,
  usePutApiV1ProductionScheduleMaterialReturnNoteCompleteByMaterialReturnNoteIdMutation,
  usePostApiV1ProductionScheduleExtraPackingByProductionScheduleProductIdMutation,
  useGetApiV1ProductionScheduleExtraPackingQuery,
  useLazyGetApiV1ProductionScheduleExtraPackingQuery,
  useGetApiV1ProductionScheduleExtraPackingByProductionExtraPackingIdQuery,
  useLazyGetApiV1ProductionScheduleExtraPackingByProductionExtraPackingIdQuery,
  useGetApiV1ProductionScheduleExtraPackingByProductByProductionScheduleProductIdQuery,
  useLazyGetApiV1ProductionScheduleExtraPackingByProductByProductionScheduleProductIdQuery,
  useGetApiV1ProductionScheduleExtraPackingBatchesToSupplyByExtraPackingMaterialIdQuery,
  useLazyGetApiV1ProductionScheduleExtraPackingBatchesToSupplyByExtraPackingMaterialIdQuery,
  usePostApiV1ProductionScheduleExtraPackingApproveByProductionExtraPackingIdMutation,
  useGetApiV1ProductionScheduleApprovedProductsQuery,
  useLazyGetApiV1ProductionScheduleApprovedProductsQuery,
  useGetApiV1ProductionScheduleApprovedProductsProductByProductIdQuery,
  useLazyGetApiV1ProductionScheduleApprovedProductsProductByProductIdQuery,
  useGetApiV1ProductionScheduleApprovedProductsByProductIdQuery,
  useLazyGetApiV1ProductionScheduleApprovedProductsByProductIdQuery,
  useGetApiV1ProductionScheduleSummaryReportQuery,
  useLazyGetApiV1ProductionScheduleSummaryReportQuery,
  useGetApiV1ProductionScheduleDetailedReportQuery,
  useLazyGetApiV1ProductionScheduleDetailedReportQuery,
  useGetApiV1ProductionScheduleForecastQuery,
  useLazyGetApiV1ProductionScheduleForecastQuery,
  usePostApiV1WorkOrderMutation,
  useGetApiV1WorkOrderByWorkOrderIdQuery,
  useLazyGetApiV1WorkOrderByWorkOrderIdQuery,
  usePutApiV1WorkOrderByWorkOrderIdMutation,
  useDeleteApiV1WorkOrderByWorkOrderIdMutation,
  usePostApiV1ProductionScheduleActivityByProductionActivityIdRepairProcedureMutation,
  usePreviewIssuedMaterialRepairQuery,
  useLazyPreviewIssuedMaterialRepairQuery,
  useApplyIssuedMaterialRepairMutation,
  usePreviewProductionUnstartQuery,
  useLazyPreviewProductionUnstartQuery,
  useApplyProductionUnstartMutation,
  usePreviewProductionBomRepairQuery,
  useLazyPreviewProductionBomRepairQuery,
  useApplyProductionBomRepairMutation,
  usePreviewProductionPackagingRepairQuery,
  useLazyPreviewProductionPackagingRepairQuery,
  useApplyProductionPackagingRepairMutation,
  useListIssuedBmrRecordsQuery,
  useLazyListIssuedBmrRecordsQuery,
  useGetIssuedBmrHistoryQuery,
  useLazyGetIssuedBmrHistoryQuery,
  useCorrectIssuedBmrBatchNumberMutation,
  useRequestIssuedBmrRevisionMutation,
  useReviewIssuedBmrRevisionMutation,
  usePreviewScheduleProductRepairQuery,
  useLazyPreviewScheduleProductRepairQuery,
  useApplyScheduleProductRepairMutation,
  usePreviewReservationRepairQuery,
  useLazyPreviewReservationRepairQuery,
  useApplyReservationRepairMutation,
  useListUpcomingBatchIssuesQuery,
  useLazyListUpcomingBatchIssuesQuery,
  useListUpcomingBatchAlternativesQuery,
  useLazyListUpcomingBatchAlternativesQuery,
  useGetIssuedBmrRegisterQuery,
  useLazyGetIssuedBmrRegisterQuery,
  usePostApiV1FinishedGoodsProformasByIdVerifyPoMutation,
  usePostApiV1FinishedGoodsAllocationsByIdClearanceMutation,
  usePostApiV1FinishedGoodsAllocationsByIdDispatchMutation,
  usePostApiV1FinishedGoodsAllocationsByIdDeliveryMutation,
  usePostApiV1FinishedGoodsTransfersByIdHoldMutation,
  usePostApiV1FinishedGoodsTransfersByIdReleaseHoldMutation,
  useGetApiV1FinishedGoodsRecallsQuery,
  useLazyGetApiV1FinishedGoodsRecallsQuery,
  usePostApiV1FinishedGoodsRecallsMutation,
  useGetApiV1FinishedGoodsRecallsByIdQuery,
  useLazyGetApiV1FinishedGoodsRecallsByIdQuery,
  useGetApiV1FinishedGoodsRecallsByIdPrintQuery,
  useLazyGetApiV1FinishedGoodsRecallsByIdPrintQuery,
  usePostApiV1FinishedGoodsRecallsByIdContactsMutation,
  usePostApiV1FinishedGoodsRecallsByIdRecoveriesMutation,
  usePostApiV1FinishedGoodsRecallsByIdRecoveriesAndRecoveryIdDisposeMutation,
  usePostApiV1FinishedGoodsRecallsByIdCloseMutation,
  usePostApiV1FinishedGoodsInvoicesByIdVoidMutation,
  usePostApiV1FinishedGoodsAllocationsByIdCancelMutation,
  usePostApiV1FinishedGoodsRecallsByIdDisposeStockMutation,
  usePostApiV1FinishedGoodsTransfersByIdReconcileMutation,
  usePostApiV1FinishedGoodsAllocationsByIdLoadMutation,
  useGetApiV1FinishedGoodsAllocationsByIdDocumentsQuery,
  useLazyGetApiV1FinishedGoodsAllocationsByIdDocumentsQuery,
  useGetApiV1FinishedGoodsRecallBatchesQuery,
  useLazyGetApiV1FinishedGoodsRecallBatchesQuery,
  useGetApiV1FinishedGoodsTransfersByIdReconciliationQuery,
  useLazyGetApiV1FinishedGoodsTransfersByIdReconciliationQuery,
  usePostApiV1FinishedGoodsAllocationsByIdCostingMutation,
  usePostApiV1FinishedGoodsRecallsByIdSettlementsMutation,
  useGetApiV1FinishedGoodsAllocationsByIdWaybillPrintQuery,
  useLazyGetApiV1FinishedGoodsAllocationsByIdWaybillPrintQuery,
  useGetApiV1FinishedGoodsRecallsByIdSettlementOptionsQuery,
  useLazyGetApiV1FinishedGoodsRecallsByIdSettlementOptionsQuery,
  useGetApiV1FinishedGoodsRecallsByIdReplacementOrdersQuery,
  useLazyGetApiV1FinishedGoodsRecallsByIdReplacementOrdersQuery,
  usePostApiV1FinishedGoodsRecallsByIdReopenMutation,
  usePostApiV1FinishedGoodsRecallsByIdAuthorityDecisionMutation,
  usePostApiV1ProductionScheduleBatchPlanMutation,
  useGetApiV1DepartmentProductionOrdersSourcesQuery,
  useLazyGetApiV1DepartmentProductionOrdersSourcesQuery,
  usePostApiV1DepartmentProductionOrdersPreviewMutation,
  usePostApiV1DepartmentProductionOrdersMutation,
  useGetApiV1DepartmentProductionOrdersQuery,
  useLazyGetApiV1DepartmentProductionOrdersQuery,
  useGetApiV1DepartmentProductionOrdersByIdQuery,
  useLazyGetApiV1DepartmentProductionOrdersByIdQuery,
  usePostApiV1FinishedGoodsAllocationsByIdReviseMutation,
  useGetPackingDeviationStatusQuery,
  useLazyGetPackingDeviationStatusQuery,
  useGetQaPackingDeviationQuery,
  useLazyGetQaPackingDeviationQuery,
  useApprovePackingDeviationMutation,
  useRejectPackingDeviationMutation,
  usePutApiV1ProductionScheduleFinishedGoodsTransferNoteByIdReceiptMutation,
  useGetApiV1ProductionOrdersAllocateRequestsQuery,
  useLazyGetApiV1ProductionOrdersAllocateRequestsQuery,
  useGetApiV1ShippingReadyForLoadingQuery,
  useLazyGetApiV1ShippingReadyForLoadingQuery,
  useGetApiV1ShippingLoadingRecordsQuery,
  useLazyGetApiV1ShippingLoadingRecordsQuery,
  usePostApiV1ShippingLoadingRecordsMutation,
  useGetApiV1ShippingLoadingSupervisorsQuery,
  useLazyGetApiV1ShippingLoadingSupervisorsQuery,
  useGetApiV1ShippingWaybillsQuery,
  useLazyGetApiV1ShippingWaybillsQuery,
  usePostApiV1ShippingWaybillsMutation,
  usePutApiV1ShippingWaybillsByIdDispatchMutation,
  usePutApiV1ShippingWaybillsByIdPodMutation,
  useGetApiV1ShippingBatchSubstitutionsQuery,
  useLazyGetApiV1ShippingBatchSubstitutionsQuery,
  usePostApiV1ShippingBatchSubstitutionsMutation,
  useGetApiV1ShippingBatchSubstitutionsCandidatesQuery,
  useLazyGetApiV1ShippingBatchSubstitutionsCandidatesQuery,
  usePutApiV1ShippingBatchSubstitutionsByIdApproveMutation,
  usePutApiV1ShippingBatchSubstitutionsByIdRejectMutation,
  useGetApiV1FinishedGoodsRepackagingQuery,
  useLazyGetApiV1FinishedGoodsRepackagingQuery,
  useGetApiV1FinishedGoodsRepackagingByIdQuery,
  useLazyGetApiV1FinishedGoodsRepackagingByIdQuery,
  usePutApiV1ProductionScheduleFinishedGoodsTransferNoteByIdReturnMutation,
  usePutApiV1ShippingLoadingRecordsByIdUnloadMutation,
  useGetApiV1CustomerStockTransfersQuery,
  useLazyGetApiV1CustomerStockTransfersQuery,
  usePostApiV1CustomerStockTransfersMutation,
  useGetApiV1CustomerStockTransfersHoldingsQuery,
  useLazyGetApiV1CustomerStockTransfersHoldingsQuery,
  useGetApiV1CustomerStockTransfersCustomersQuery,
  useLazyGetApiV1CustomerStockTransfersCustomersQuery,
  useGetApiV1FinishedGoodsExceptionsQuery,
  useLazyGetApiV1FinishedGoodsExceptionsQuery,
  usePostApiV1FinishedGoodsExceptionsMutation,
  useGetApiV1FinishedGoodsExceptionsByIdQuery,
  useLazyGetApiV1FinishedGoodsExceptionsByIdQuery,
  useGetApiV1FinishedGoodsExceptionsBatchesQuery,
  useLazyGetApiV1FinishedGoodsExceptionsBatchesQuery,
  useGetApiV1FinishedGoodsExceptionsBatchesByBatchIdQuery,
  useLazyGetApiV1FinishedGoodsExceptionsBatchesByBatchIdQuery,
  usePutApiV1FinishedGoodsExceptionsByIdCancelMutation,
  usePutApiV1FinishedGoodsExceptionsByIdRepackageMutation,
  usePutApiV1FinishedGoodsExceptionsByIdReworkMutation,
  usePutApiV1FinishedGoodsExceptionsByIdDestroyMutation,
  useGetApiV1FinishedGoodsExceptionsReadyQuery,
  useLazyGetApiV1FinishedGoodsExceptionsReadyQuery,
  useGetApiV1FinishedGoodsExceptionsShipmentsQuery,
  useLazyGetApiV1FinishedGoodsExceptionsShipmentsQuery,
  usePostApiV1FinishedGoodsExceptionsShipmentsMutation,
  usePutApiV1FinishedGoodsExceptionsShipmentsByIdUnloadMutation,
  usePutApiV1FinishedGoodsExceptionsShipmentsByIdDispatchMutation,
  usePutApiV1FinishedGoodsExceptionsShipmentsByIdDeliverMutation,
  usePutApiV1FinishedGoodsRepackagingByIdCompleteMutation,
  useRecordRawMaterialReconciliationMutation,
  useConfirmRawMaterialReconciliationMutation,
  useSendBackRawMaterialReconciliationMutation,
} = injectedRtkApi;
