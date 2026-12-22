import { api } from "../base-api";
const injectedRtkApi = api.injectEndpoints({
  endpoints: (build) => ({
    postApiV1Customers: build.mutation<
      PostApiV1CustomersApiResponse,
      PostApiV1CustomersApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "customer", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/customers`,
        method: "POST",
        body: queryArg.domainEntitiesCustomersCreateCustomerRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1Customers: build.query<
      GetApiV1CustomersApiResponse,
      GetApiV1CustomersApiArg
    >({
      providesTags: [{ type: "customer", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/customers`,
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
    getApiV1CustomersById: build.query<
      GetApiV1CustomersByIdApiResponse,
      GetApiV1CustomersByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "customer", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/customers/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1CustomersById: build.mutation<
      PutApiV1CustomersByIdApiResponse,
      PutApiV1CustomersByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "customer", id: "LIST" }, { type: "customer", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/customers/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesCustomersCreateCustomerRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    deleteApiV1CustomersById: build.mutation<
      DeleteApiV1CustomersByIdApiResponse,
      DeleteApiV1CustomersByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "customer", id: "LIST" }, { type: "customer", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/customers/${queryArg.id}`,
        method: "DELETE",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1CustomersByIdPricingAgreements: build.query<
      GetApiV1CustomersByIdPricingAgreementsApiResponse,
      GetApiV1CustomersByIdPricingAgreementsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "customer", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/customers/${queryArg.id}/pricing-agreements`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1CustomersByIdPricingAgreements: build.mutation<
      PostApiV1CustomersByIdPricingAgreementsApiResponse,
      PostApiV1CustomersByIdPricingAgreementsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "customer", id: "LIST" }, { type: "customer", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/customers/${queryArg.id}/pricing-agreements`,
        method: "POST",
        body: queryArg.domainEntitiesCustomersCustomerPricingAgreementRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1CustomersByIdPricingAgreementsActive: build.query<
      GetApiV1CustomersByIdPricingAgreementsActiveApiResponse,
      GetApiV1CustomersByIdPricingAgreementsActiveApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "customer", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/customers/${queryArg.id}/pricing-agreements/active`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          productId: queryArg.productId,
          productPackingId: queryArg.productPackingId,
          asOf: queryArg.asOf,
        },
      }),
    }),
    putApiV1CustomersByIdPricingAgreementsAndAgreementId: build.mutation<
      PutApiV1CustomersByIdPricingAgreementsAndAgreementIdApiResponse,
      PutApiV1CustomersByIdPricingAgreementsAndAgreementIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "customer", id: "LIST" }, { type: "customer", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/customers/${queryArg.id}/pricing-agreements/${queryArg.agreementId}`,
        method: "PUT",
        body: queryArg.domainEntitiesCustomersCustomerPricingAgreementRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    deleteApiV1CustomersByIdPricingAgreementsAndAgreementId: build.mutation<
      DeleteApiV1CustomersByIdPricingAgreementsAndAgreementIdApiResponse,
      DeleteApiV1CustomersByIdPricingAgreementsAndAgreementIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "customer", id: "LIST" }, { type: "customer", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/customers/${queryArg.id}/pricing-agreements/${queryArg.agreementId}`,
        method: "DELETE",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1Payments: build.query<
      GetApiV1PaymentsApiResponse,
      GetApiV1PaymentsApiArg
    >({
      providesTags: [{ type: "payment", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/payments`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
          status: queryArg.status,
          isReceipt: queryArg.isReceipt,
        },
      }),
    }),
    postApiV1Payments: build.mutation<
      PostApiV1PaymentsApiResponse,
      PostApiV1PaymentsApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "payment", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/payments`,
        method: "POST",
        body: queryArg.domainEntitiesPaymentsRecordPaymentRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1PaymentsCurrencyConfiguration: build.query<
      GetApiV1PaymentsCurrencyConfigurationApiResponse,
      GetApiV1PaymentsCurrencyConfigurationApiArg
    >({
      providesTags: [{ type: "payment/currency-configuration", id: "LIST" }, { type: "payment", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/payments/currency-configuration`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
        },
      }),
    }),
    getApiV1PaymentsByPaymentId: build.query<
      GetApiV1PaymentsByPaymentIdApiResponse,
      GetApiV1PaymentsByPaymentIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "payment", id: queryArg.paymentId }],
      query: (queryArg) => ({
        url: `/api/v1/payments/${queryArg.paymentId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1PaymentsByPaymentIdApprovalDetails: build.query<
      GetApiV1PaymentsByPaymentIdApprovalDetailsApiResponse,
      GetApiV1PaymentsByPaymentIdApprovalDetailsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "payment", id: queryArg.paymentId }],
      query: (queryArg) => ({
        url: `/api/v1/payments/${queryArg.paymentId}/approval-details`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1PaymentsByPaymentIdReview: build.mutation<
      PostApiV1PaymentsByPaymentIdReviewApiResponse,
      PostApiV1PaymentsByPaymentIdReviewApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "payment", id: "LIST" }, { type: "payment", id: queryArg.paymentId }]),
      query: (queryArg) => ({
        url: `/api/v1/payments/${queryArg.paymentId}/review`,
        method: "POST",
        body: queryArg.domainEntitiesPaymentsReviewPaymentRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1PaymentsApAging: build.query<
      GetApiV1PaymentsApAgingApiResponse,
      GetApiV1PaymentsApAgingApiArg
    >({
      providesTags: [{ type: "payment/ap-aging", id: "LIST" }, { type: "payment", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/payments/ap-aging`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
        },
      }),
    }),
    getApiV1PaymentsArAging: build.query<
      GetApiV1PaymentsArAgingApiResponse,
      GetApiV1PaymentsArAgingApiArg
    >({
      providesTags: [{ type: "payment/ar-aging", id: "LIST" }, { type: "payment", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/payments/ar-aging`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
        },
      }),
    }),
    getApiV1PaymentsCashflowSummary: build.query<
      GetApiV1PaymentsCashflowSummaryApiResponse,
      GetApiV1PaymentsCashflowSummaryApiArg
    >({
      providesTags: [{ type: "payment/cashflow-summary", id: "LIST" }, { type: "payment", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/payments/cashflow-summary`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
        },
      }),
    }),
    putApiV1PaymentsBaseCurrencyByCurrencyId: build.mutation<
      PutApiV1PaymentsBaseCurrencyByCurrencyIdApiResponse,
      PutApiV1PaymentsBaseCurrencyByCurrencyIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "payment/base-currency", id: "LIST" }, { type: "payment", id: "LIST" }, { type: "payment/base-currency", id: queryArg.currencyId }]),
      query: (queryArg) => ({
        url: `/api/v1/payments/base-currency/${queryArg.currencyId}`,
        method: "PUT",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1PaymentsExchangeRates: build.mutation<
      PostApiV1PaymentsExchangeRatesApiResponse,
      PostApiV1PaymentsExchangeRatesApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "payment/exchange-rate", id: "LIST" }, { type: "payment", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/payments/exchange-rates`,
        method: "POST",
        body: queryArg.domainEntitiesCurrenciesCreateExchangeRateRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1PaymentsExchangeRatesByCurrencyId: build.query<
      GetApiV1PaymentsExchangeRatesByCurrencyIdApiResponse,
      GetApiV1PaymentsExchangeRatesByCurrencyIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "payment/exchange-rate", id: queryArg.currencyId }],
      query: (queryArg) => ({
        url: `/api/v1/payments/exchange-rates/${queryArg.currencyId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
        },
      }),
    }),
    getApiV1CostingListPrices: build.query<
      GetApiV1CostingListPricesApiResponse,
      GetApiV1CostingListPricesApiArg
    >({
      providesTags: [{ type: "costing/list-price", id: "LIST" }, { type: "costing", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/costing/list-prices`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
          departmentId: queryArg.departmentId,
          currencyId: queryArg.currencyId,
          division: queryArg.division,
        },
      }),
    }),
    getApiV1CostingListPricesByProductIdHistory: build.query<
      GetApiV1CostingListPricesByProductIdHistoryApiResponse,
      GetApiV1CostingListPricesByProductIdHistoryApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "costing/list-price", id: queryArg.productId }],
      query: (queryArg) => ({
        url: `/api/v1/costing/list-prices/${queryArg.productId}/history`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1CostingListPricesByProductId: build.mutation<
      PutApiV1CostingListPricesByProductIdApiResponse,
      PutApiV1CostingListPricesByProductIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "costing/list-price", id: "LIST" }, { type: "costing", id: "LIST" }, { type: "costing/list-price", id: queryArg.productId }]),
      query: (queryArg) => ({
        url: `/api/v1/costing/list-prices/${queryArg.productId}`,
        method: "PUT",
        body: queryArg.domainEntitiesCostingSetListPriceRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1CostingPricingAgreements: build.query<
      GetApiV1CostingPricingAgreementsApiResponse,
      GetApiV1CostingPricingAgreementsApiArg
    >({
      providesTags: [{ type: "costing/pricing-agreement", id: "LIST" }, { type: "costing", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/costing/pricing-agreements`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
          customerId: queryArg.customerId,
          productId: queryArg.productId,
          activeOn: queryArg.activeOn,
        },
      }),
    }),
    getApiV1CostingPricingAgreementsById: build.query<
      GetApiV1CostingPricingAgreementsByIdApiResponse,
      GetApiV1CostingPricingAgreementsByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "costing/pricing-agreement", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/costing/pricing-agreements/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1CostingPriceListsProducts: build.query<
      GetApiV1CostingPriceListsProductsApiResponse,
      GetApiV1CostingPriceListsProductsApiArg
    >({
      providesTags: [{ type: "costing/price-list", id: "LIST" }, { type: "costing", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/costing/price-lists/products`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          division: queryArg.division,
          departmentId: queryArg.departmentId,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    getApiV1CostingPriceLists: build.query<
      GetApiV1CostingPriceListsApiResponse,
      GetApiV1CostingPriceListsApiArg
    >({
      providesTags: [{ type: "costing/price-list", id: "LIST" }, { type: "costing", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/costing/price-lists`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          division: queryArg.division,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    postApiV1CostingPriceLists: build.mutation<
      PostApiV1CostingPriceListsApiResponse,
      PostApiV1CostingPriceListsApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "costing/price-list", id: "LIST" }, { type: "costing", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/costing/price-lists`,
        method: "POST",
        body: queryArg.domainEntitiesCostingPrepareCostingPriceListRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1CostingPriceListsById: build.query<
      GetApiV1CostingPriceListsByIdApiResponse,
      GetApiV1CostingPriceListsByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "costing/price-list", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/costing/price-lists/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1CostingPriceListsById: build.mutation<
      PutApiV1CostingPriceListsByIdApiResponse,
      PutApiV1CostingPriceListsByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "costing/price-list", id: "LIST" }, { type: "costing", id: "LIST" }, { type: "costing/price-list", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/costing/price-lists/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesCostingUpdateCostingPriceListRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    deleteApiV1CostingPriceListsById: build.mutation<
      DeleteApiV1CostingPriceListsByIdApiResponse,
      DeleteApiV1CostingPriceListsByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "costing/price-list", id: "LIST" }, { type: "costing", id: "LIST" }, { type: "costing/price-list", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/costing/price-lists/${queryArg.id}`,
        method: "DELETE",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          version: queryArg.version,
        },
      }),
    }),
    getApiV1CostingPriceListsByIdLines: build.query<
      GetApiV1CostingPriceListsByIdLinesApiResponse,
      GetApiV1CostingPriceListsByIdLinesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "costing/price-list", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/costing/price-lists/${queryArg.id}/lines`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
          departmentId: queryArg.departmentId,
          division: queryArg.division,
        },
      }),
    }),
    putApiV1CostingPriceListsByIdLines: build.mutation<
      PutApiV1CostingPriceListsByIdLinesApiResponse,
      PutApiV1CostingPriceListsByIdLinesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "costing/price-list", id: "LIST" }, { type: "costing", id: "LIST" }, { type: "costing/price-list", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/costing/price-lists/${queryArg.id}/lines`,
        method: "PUT",
        body: queryArg.domainEntitiesCostingSaveCostingPriceListLineRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1CostingPriceListsByIdPrint: build.query<
      GetApiV1CostingPriceListsByIdPrintApiResponse,
      GetApiV1CostingPriceListsByIdPrintApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "costing/price-list", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/costing/price-lists/${queryArg.id}/print`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1CostingPriceListsRevise: build.mutation<
      PostApiV1CostingPriceListsReviseApiResponse,
      PostApiV1CostingPriceListsReviseApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "costing/price-list", id: "LIST" }, { type: "costing", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/costing/price-lists/revise`,
        method: "POST",
        body: queryArg.domainEntitiesCostingPrepareCostingPriceListRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1CostingPriceListsByIdSubmit: build.mutation<
      PostApiV1CostingPriceListsByIdSubmitApiResponse,
      PostApiV1CostingPriceListsByIdSubmitApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "costing/price-list", id: "LIST" }, { type: "costing", id: "LIST" }, { type: "costing/price-list", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/costing/price-lists/${queryArg.id}/submit`,
        method: "POST",
        body: queryArg.domainEntitiesCostingSubmitCostingPriceListRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1CostingPriceListsByIdCorrection: build.mutation<
      PostApiV1CostingPriceListsByIdCorrectionApiResponse,
      PostApiV1CostingPriceListsByIdCorrectionApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "costing/price-list", id: "LIST" }, { type: "costing", id: "LIST" }, { type: "costing/price-list", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/costing/price-lists/${queryArg.id}/correction`,
        method: "POST",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          version: queryArg.version,
        },
      }),
    }),
    postApiV1CostingPriceListsByIdReturn: build.mutation<
      PostApiV1CostingPriceListsByIdReturnApiResponse,
      PostApiV1CostingPriceListsByIdReturnApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "costing/price-list", id: "LIST" }, { type: "costing", id: "LIST" }, { type: "costing/price-list", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/costing/price-lists/${queryArg.id}/return`,
        method: "POST",
        body: queryArg.domainEntitiesCostingReturnCostingPriceListRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1CommercialTransactionsPendingCustomers: build.query<
      GetApiV1CommercialTransactionsPendingCustomersApiResponse,
      GetApiV1CommercialTransactionsPendingCustomersApiArg
    >({
      providesTags: [{ type: "commercial-transaction/pending-customer", id: "LIST" }, { type: "commercial-transaction", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/commercial-transactions/pending-customers`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1CommercialTransactionsPendingPackingLists: build.query<
      GetApiV1CommercialTransactionsPendingPackingListsApiResponse,
      GetApiV1CommercialTransactionsPendingPackingListsApiArg
    >({
      providesTags: [{ type: "commercial-transaction/pending-packing-list", id: "LIST" }, { type: "commercial-transaction", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/commercial-transactions/pending-packing-lists`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          customerId: queryArg.customerId,
          departmentId: queryArg.departmentId,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    postApiV1CommercialTransactionsPreview: build.mutation<
      PostApiV1CommercialTransactionsPreviewApiResponse,
      PostApiV1CommercialTransactionsPreviewApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "commercial-transaction/preview", id: "LIST" }, { type: "commercial-transaction", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/commercial-transactions/preview`,
        method: "POST",
        body: queryArg.domainEntitiesCommercialTransactionsCreateCommercialTransactionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1CommercialTransactions: build.mutation<
      PostApiV1CommercialTransactionsApiResponse,
      PostApiV1CommercialTransactionsApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "commercial-transaction", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/commercial-transactions`,
        method: "POST",
        body: queryArg.domainEntitiesCommercialTransactionsCreateCommercialTransactionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1CommercialTransactions: build.query<
      GetApiV1CommercialTransactionsApiResponse,
      GetApiV1CommercialTransactionsApiArg
    >({
      providesTags: [{ type: "commercial-transaction", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/commercial-transactions`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          status: queryArg.status,
          customerId: queryArg.customerId,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    getApiV1CommercialTransactionsById: build.query<
      GetApiV1CommercialTransactionsByIdApiResponse,
      GetApiV1CommercialTransactionsByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "commercial-transaction", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/commercial-transactions/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1CommercialTransactionsByIdCancel: build.mutation<
      PostApiV1CommercialTransactionsByIdCancelApiResponse,
      PostApiV1CommercialTransactionsByIdCancelApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "commercial-transaction", id: "LIST" }, { type: "commercial-transaction", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/commercial-transactions/${queryArg.id}/cancel`,
        method: "POST",
        body: queryArg.domainEntitiesCommercialTransactionsCancelCommercialTransactionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1CommercialTransactionsByIdPfi: build.mutation<
      PostApiV1CommercialTransactionsByIdPfiApiResponse,
      PostApiV1CommercialTransactionsByIdPfiApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "commercial-transaction", id: "LIST" }, { type: "commercial-transaction", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/commercial-transactions/${queryArg.id}/pfi`,
        method: "POST",
        body: queryArg.domainEntitiesCommercialTransactionsCommercialTransactionStepRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1CommercialTransactionsByIdInvoice: build.mutation<
      PostApiV1CommercialTransactionsByIdInvoiceApiResponse,
      PostApiV1CommercialTransactionsByIdInvoiceApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "commercial-transaction", id: "LIST" }, { type: "commercial-transaction", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/commercial-transactions/${queryArg.id}/invoice`,
        method: "POST",
        body: queryArg.domainEntitiesCommercialTransactionsCommercialTransactionStepRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1CommercialTransactionsByIdSendPfi: build.mutation<
      PostApiV1CommercialTransactionsByIdSendPfiApiResponse,
      PostApiV1CommercialTransactionsByIdSendPfiApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "commercial-transaction", id: "LIST" }, { type: "commercial-transaction", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/commercial-transactions/${queryArg.id}/send-pfi`,
        method: "POST",
        body: queryArg.domainEntitiesCommercialTransactionsSendCommercialTransactionPfiRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1CommercialTransactionsByIdCustomerPo: build.mutation<
      PostApiV1CommercialTransactionsByIdCustomerPoApiResponse,
      PostApiV1CommercialTransactionsByIdCustomerPoApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "commercial-transaction", id: "LIST" }, { type: "commercial-transaction", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/commercial-transactions/${queryArg.id}/customer-po`,
        method: "POST",
        body: queryArg.domainEntitiesCommercialTransactionsRecordCustomerPoRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1CommercialTransactionsByIdApprove: build.mutation<
      PostApiV1CommercialTransactionsByIdApproveApiResponse,
      PostApiV1CommercialTransactionsByIdApproveApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "commercial-transaction", id: "LIST" }, { type: "commercial-transaction", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/commercial-transactions/${queryArg.id}/approve`,
        method: "POST",
        body: queryArg.domainEntitiesCommercialTransactionsDecideCommercialTransactionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1CommercialTransactionsByIdReject: build.mutation<
      PostApiV1CommercialTransactionsByIdRejectApiResponse,
      PostApiV1CommercialTransactionsByIdRejectApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "commercial-transaction", id: "LIST" }, { type: "commercial-transaction", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/commercial-transactions/${queryArg.id}/reject`,
        method: "POST",
        body: queryArg.domainEntitiesCommercialTransactionsDecideCommercialTransactionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1CommercialTransactionsCustomerOrders: build.query<
      GetApiV1CommercialTransactionsCustomerOrdersApiResponse,
      GetApiV1CommercialTransactionsCustomerOrdersApiArg
    >({
      providesTags: [{ type: "commercial-transaction/customer-order", id: "LIST" }, { type: "commercial-transaction", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/commercial-transactions/customer-orders`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          approved: queryArg.approved,
          customerId: queryArg.customerId,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    getApiV1CrmQuotations: build.query<
      GetApiV1CrmQuotationsApiResponse,
      GetApiV1CrmQuotationsApiArg
    >({
      providesTags: [{ type: "crm/quotation", id: "LIST" }, { type: "crm", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/crm/quotations`,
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
    postApiV1CrmQuotations: build.mutation<
      PostApiV1CrmQuotationsApiResponse,
      PostApiV1CrmQuotationsApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "crm/quotation", id: "LIST" }, { type: "crm", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/crm/quotations`,
        method: "POST",
        body: queryArg.domainEntitiesCustomersSaveCrmQuotationRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1CrmQuotationsById: build.query<
      GetApiV1CrmQuotationsByIdApiResponse,
      GetApiV1CrmQuotationsByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "crm/quotation", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/crm/quotations/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1CrmQuotationsById: build.mutation<
      PutApiV1CrmQuotationsByIdApiResponse,
      PutApiV1CrmQuotationsByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "crm/quotation", id: "LIST" }, { type: "crm", id: "LIST" }, { type: "crm/quotation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/crm/quotations/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesCustomersSaveCrmQuotationRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    deleteApiV1CrmQuotationsById: build.mutation<
      DeleteApiV1CrmQuotationsByIdApiResponse,
      DeleteApiV1CrmQuotationsByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "crm/quotation", id: "LIST" }, { type: "crm", id: "LIST" }, { type: "crm/quotation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/crm/quotations/${queryArg.id}`,
        method: "DELETE",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1CrmQuotationsByIdCopy: build.mutation<
      PostApiV1CrmQuotationsByIdCopyApiResponse,
      PostApiV1CrmQuotationsByIdCopyApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "crm/quotation", id: "LIST" }, { type: "crm", id: "LIST" }, { type: "crm/quotation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/crm/quotations/${queryArg.id}/copy`,
        method: "POST",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1CrmQuotationsByIdHold: build.mutation<
      PostApiV1CrmQuotationsByIdHoldApiResponse,
      PostApiV1CrmQuotationsByIdHoldApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "crm/quotation", id: "LIST" }, { type: "crm", id: "LIST" }, { type: "crm/quotation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/crm/quotations/${queryArg.id}/hold`,
        method: "POST",
        body: queryArg.domainEntitiesCustomersCrmQuotationNoteRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1CrmQuotationsByIdRelease: build.mutation<
      PostApiV1CrmQuotationsByIdReleaseApiResponse,
      PostApiV1CrmQuotationsByIdReleaseApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "crm/quotation", id: "LIST" }, { type: "crm", id: "LIST" }, { type: "crm/quotation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/crm/quotations/${queryArg.id}/release`,
        method: "POST",
        body: queryArg.domainEntitiesCustomersCrmQuotationNoteRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1CrmProductionOrders: build.query<
      GetApiV1CrmProductionOrdersApiResponse,
      GetApiV1CrmProductionOrdersApiArg
    >({
      providesTags: [{ type: "crm/production-order", id: "LIST" }, { type: "crm", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/crm/production-orders`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          departmentId: queryArg.departmentId,
        },
      }),
    }),
    getApiV1CrmProductionOrdersMyDepartment: build.query<
      GetApiV1CrmProductionOrdersMyDepartmentApiResponse,
      GetApiV1CrmProductionOrdersMyDepartmentApiArg
    >({
      providesTags: [{ type: "crm/production-order", id: "LIST" }, { type: "crm", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/crm/production-orders/my-department`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1CommercialTransactionsByIdRecost: build.mutation<
      PostApiV1CommercialTransactionsByIdRecostApiResponse,
      PostApiV1CommercialTransactionsByIdRecostApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "commercial-transaction", id: "LIST" }, { type: "commercial-transaction", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/commercial-transactions/${queryArg.id}/recost`,
        method: "POST",
        body: queryArg.domainEntitiesCommercialTransactionsCommercialTransactionStepRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1CostingLandedCostsPending: build.query<
      GetApiV1CostingLandedCostsPendingApiResponse,
      GetApiV1CostingLandedCostsPendingApiArg
    >({
      providesTags: [{ type: "costing/landed-cost", id: "LIST" }, { type: "costing", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/costing/landed-costs/pending`,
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
    getApiV1CostingLandedCosts: build.query<
      GetApiV1CostingLandedCostsApiResponse,
      GetApiV1CostingLandedCostsApiArg
    >({
      providesTags: [{ type: "costing/landed-cost", id: "LIST" }, { type: "costing", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/costing/landed-costs`,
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
    postApiV1CostingLandedCosts: build.mutation<
      PostApiV1CostingLandedCostsApiResponse,
      PostApiV1CostingLandedCostsApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "costing/landed-cost", id: "LIST" }, { type: "costing", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/costing/landed-costs`,
        method: "POST",
        body: queryArg.domainEntitiesCostingLandedCostRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1CostingLandedCostsById: build.query<
      GetApiV1CostingLandedCostsByIdApiResponse,
      GetApiV1CostingLandedCostsByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "costing/landed-cost", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/costing/landed-costs/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1CostingLandedCostsPreview: build.mutation<
      PostApiV1CostingLandedCostsPreviewApiResponse,
      PostApiV1CostingLandedCostsPreviewApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "costing/landed-cost", id: "LIST" }, { type: "costing", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/costing/landed-costs/preview`,
        method: "POST",
        body: queryArg.domainEntitiesCostingLandedCostRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1CostingLandedCostsByIdTopUps: build.mutation<
      PostApiV1CostingLandedCostsByIdTopUpsApiResponse,
      PostApiV1CostingLandedCostsByIdTopUpsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "costing/landed-cost", id: "LIST" }, { type: "costing", id: "LIST" }, { type: "costing/landed-cost", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/costing/landed-costs/${queryArg.id}/top-ups`,
        method: "POST",
        body: queryArg.domainEntitiesCostingPostLandedCostTopUpRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1CostingLandedCostsByIdCancel: build.mutation<
      PostApiV1CostingLandedCostsByIdCancelApiResponse,
      PostApiV1CostingLandedCostsByIdCancelApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "costing/landed-cost", id: "LIST" }, { type: "costing", id: "LIST" }, { type: "costing/landed-cost", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/costing/landed-costs/${queryArg.id}/cancel`,
        method: "POST",
        body: queryArg.domainEntitiesCostingCancelLandedCostRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1CostingMaterialBatchCosts: build.query<
      GetApiV1CostingMaterialBatchCostsApiResponse,
      GetApiV1CostingMaterialBatchCostsApiArg
    >({
      providesTags: [{ type: "costing/material-batch-cost", id: "LIST" }, { type: "costing", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/costing/material-batch-costs`,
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
    getApiV1CostingFreeZonesRates: build.query<
      GetApiV1CostingFreeZonesRatesApiResponse,
      GetApiV1CostingFreeZonesRatesApiArg
    >({
      providesTags: [{ type: "costing/free-zones-rate", id: "LIST" }, { type: "costing", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/costing/free-zones-rates`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1CostingFreeZonesRates: build.mutation<
      PostApiV1CostingFreeZonesRatesApiResponse,
      PostApiV1CostingFreeZonesRatesApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "costing/free-zones-rate", id: "LIST" }, { type: "costing", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/costing/free-zones-rates`,
        method: "POST",
        body: queryArg.domainEntitiesCostingSetFreeZonesRateRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1CostingCreditNotes: build.query<
      GetApiV1CostingCreditNotesApiResponse,
      GetApiV1CostingCreditNotesApiArg
    >({
      providesTags: [{ type: "costing/credit-note", id: "LIST" }, { type: "costing", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/costing/credit-notes`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          status: queryArg.status,
          customerId: queryArg.customerId,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    postApiV1CostingCreditNotes: build.mutation<
      PostApiV1CostingCreditNotesApiResponse,
      PostApiV1CostingCreditNotesApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "costing/credit-note", id: "LIST" }, { type: "costing", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/costing/credit-notes`,
        method: "POST",
        body: queryArg.domainEntitiesCostingCreateCreditNoteRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1CostingCreditNotesById: build.query<
      GetApiV1CostingCreditNotesByIdApiResponse,
      GetApiV1CostingCreditNotesByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "costing/credit-note", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/costing/credit-notes/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1CostingCreditNotesSoldBatches: build.query<
      GetApiV1CostingCreditNotesSoldBatchesApiResponse,
      GetApiV1CostingCreditNotesSoldBatchesApiArg
    >({
      providesTags: [{ type: "costing/credit-note", id: "LIST" }, { type: "costing", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/costing/credit-notes/sold-batches`,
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
    postApiV1CostingCreditNotesByIdApprove: build.mutation<
      PostApiV1CostingCreditNotesByIdApproveApiResponse,
      PostApiV1CostingCreditNotesByIdApproveApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "costing/credit-note", id: "LIST" }, { type: "costing", id: "LIST" }, { type: "costing/credit-note", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/costing/credit-notes/${queryArg.id}/approve`,
        method: "POST",
        body: queryArg.domainEntitiesCostingDecideCreditNoteRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1CostingCreditNotesByIdReject: build.mutation<
      PostApiV1CostingCreditNotesByIdRejectApiResponse,
      PostApiV1CostingCreditNotesByIdRejectApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "costing/credit-note", id: "LIST" }, { type: "costing", id: "LIST" }, { type: "costing/credit-note", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/costing/credit-notes/${queryArg.id}/reject`,
        method: "POST",
        body: queryArg.domainEntitiesCostingDecideCreditNoteRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1CostingCreditNotesByIdCancel: build.mutation<
      PostApiV1CostingCreditNotesByIdCancelApiResponse,
      PostApiV1CostingCreditNotesByIdCancelApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "costing/credit-note", id: "LIST" }, { type: "costing", id: "LIST" }, { type: "costing/credit-note", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/costing/credit-notes/${queryArg.id}/cancel`,
        method: "POST",
        body: queryArg.domainEntitiesCostingCancelCreditNoteRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1CostingMaterialCostSchedule: build.query<
      GetApiV1CostingMaterialCostScheduleApiResponse,
      GetApiV1CostingMaterialCostScheduleApiArg
    >({
      providesTags: [{ type: "costing/material-cost-schedule", id: "LIST" }, { type: "costing", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/costing/material-cost-schedule`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          year: queryArg.year,
          month: queryArg.month,
        },
      }),
    }),
    getApiV1CostingProductCostingSchedule: build.query<
      GetApiV1CostingProductCostingScheduleApiResponse,
      GetApiV1CostingProductCostingScheduleApiArg
    >({
      providesTags: [{ type: "costing/product-costing-schedule", id: "LIST" }, { type: "costing", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/costing/product-costing-schedule`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          year: queryArg.year,
          month: queryArg.month,
        },
      }),
    }),
  }),
  overrideExisting: false,
});
export { injectedRtkApi as salesApi };
export type PostApiV1CustomersApiResponse = /** status 200 OK */ string;
export type PostApiV1CustomersApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCustomersCreateCustomerRequest: DomainEntitiesCustomersCreateCustomerRequest;
};
export type GetApiV1CustomersApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesCustomersCustomerDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1CustomersApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1CustomersByIdApiResponse =
  /** status 200 OK */ DomainEntitiesCustomersCustomerDto;
export type GetApiV1CustomersByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1CustomersByIdApiResponse =
  /** status 204 No Content */ DomainEntitiesCustomersCustomerDto;
export type PutApiV1CustomersByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCustomersCreateCustomerRequest: DomainEntitiesCustomersCreateCustomerRequest;
};
export type DeleteApiV1CustomersByIdApiResponse = void;
export type DeleteApiV1CustomersByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1CustomersByIdPricingAgreementsApiResponse =
  /** status 200 OK */ DomainEntitiesCustomersCustomerPricingAgreementDto[];
export type GetApiV1CustomersByIdPricingAgreementsApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1CustomersByIdPricingAgreementsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1CustomersByIdPricingAgreementsApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCustomersCustomerPricingAgreementRequest: DomainEntitiesCustomersCustomerPricingAgreementRequest;
};
export type GetApiV1CustomersByIdPricingAgreementsActiveApiResponse =
  /** status 200 OK */ DomainEntitiesCustomersCustomerPricingAgreementDto;
export type GetApiV1CustomersByIdPricingAgreementsActiveApiArg = {
  id: string;
  productId?: string;
  productPackingId?: string;
  asOf?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1CustomersByIdPricingAgreementsAndAgreementIdApiResponse = void;
export type PutApiV1CustomersByIdPricingAgreementsAndAgreementIdApiArg = {
  id: string;
  agreementId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCustomersCustomerPricingAgreementRequest: DomainEntitiesCustomersCustomerPricingAgreementRequest;
};
export type DeleteApiV1CustomersByIdPricingAgreementsAndAgreementIdApiResponse = void;
export type DeleteApiV1CustomersByIdPricingAgreementsAndAgreementIdApiArg = {
  id: string;
  agreementId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1PaymentsApiResponse =
  /** status 200 OK */ DomainEntitiesPaymentsPaymentListDto;
export type GetApiV1PaymentsApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  status?: DomainEntitiesPaymentsPaymentStatus;
  isReceipt?: boolean;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1PaymentsApiResponse = /** status 200 OK */ string;
export type PostApiV1PaymentsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesPaymentsRecordPaymentRequest: DomainEntitiesPaymentsRecordPaymentRequest;
};
export type GetApiV1PaymentsCurrencyConfigurationApiResponse =
  /** status 200 OK */ DomainEntitiesPaymentsCashflowCurrencyDto;
export type GetApiV1PaymentsCurrencyConfigurationApiArg = {
  asOf?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1PaymentsByPaymentIdApiResponse =
  /** status 200 OK */ DomainEntitiesPaymentsPaymentDto;
export type GetApiV1PaymentsByPaymentIdApiArg = {
  paymentId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1PaymentsByPaymentIdApprovalDetailsApiResponse =
  /** status 200 OK */ DomainEntitiesPaymentsPaymentDto;
export type GetApiV1PaymentsByPaymentIdApprovalDetailsApiArg = {
  paymentId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1PaymentsByPaymentIdReviewApiResponse = void;
export type PostApiV1PaymentsByPaymentIdReviewApiArg = {
  paymentId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesPaymentsReviewPaymentRequest: DomainEntitiesPaymentsReviewPaymentRequest;
};
export type GetApiV1PaymentsApAgingApiResponse =
  /** status 200 OK */ DomainEntitiesPaymentsAgingReportDto;
export type GetApiV1PaymentsApAgingApiArg = {
  asOf?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1PaymentsArAgingApiResponse =
  /** status 200 OK */ DomainEntitiesPaymentsAgingReportDto;
export type GetApiV1PaymentsArAgingApiArg = {
  asOf?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1PaymentsCashflowSummaryApiResponse =
  /** status 200 OK */ DomainEntitiesPaymentsCashflowSummaryDto;
export type GetApiV1PaymentsCashflowSummaryApiArg = {
  asOf?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1PaymentsBaseCurrencyByCurrencyIdApiResponse = void;
export type PutApiV1PaymentsBaseCurrencyByCurrencyIdApiArg = {
  currencyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1PaymentsExchangeRatesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1PaymentsExchangeRatesApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCurrenciesCreateExchangeRateRequest: DomainEntitiesCurrenciesCreateExchangeRateRequest;
};
export type GetApiV1PaymentsExchangeRatesByCurrencyIdApiResponse =
  /** status 200 OK */ DomainEntitiesCurrenciesExchangeRateDto;
export type GetApiV1PaymentsExchangeRatesByCurrencyIdApiArg = {
  currencyId: string;
  asOf?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1CostingListPricesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesCostingProductListPriceDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1CostingListPricesApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  departmentId?: string;
  currencyId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  division?: DomainEntitiesProductsDivision;
};
export type GetApiV1CostingListPricesByProductIdHistoryApiResponse =
  /** status 200 OK */ DomainEntitiesCostingListPriceHistoryDto[];
export type GetApiV1CostingListPricesByProductIdHistoryApiArg = {
  productId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1CostingListPricesByProductIdApiResponse = void;
export type PutApiV1CostingListPricesByProductIdApiArg = {
  productId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCostingSetListPriceRequest: DomainEntitiesCostingSetListPriceRequest;
};
export type GetApiV1CostingPricingAgreementsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesCustomersCustomerPricingAgreementDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1CostingPricingAgreementsApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  customerId?: string;
  productId?: string;
  activeOn?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1CostingPricingAgreementsByIdApiResponse =
  /** status 200 OK */ DomainEntitiesCustomersCustomerPricingAgreementDto;
export type GetApiV1CostingPricingAgreementsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1CostingPriceListsProductsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesCostingCostingPackingOptionDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1CostingPriceListsProductsApiArg = {
  division?: DomainEntitiesProductsDivision;
  departmentId?: string;
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1CostingPriceListsApiResponse =
  /** status 200 OK */ DomainEntitiesCostingCostingPriceListPageDto;
export type GetApiV1CostingPriceListsApiArg = {
  division?: DomainEntitiesProductsDivision;
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1CostingPriceListsApiResponse =
  /** status 201 Created */ string;
export type PostApiV1CostingPriceListsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCostingPrepareCostingPriceListRequest: DomainEntitiesCostingPrepareCostingPriceListRequest;
};
export type GetApiV1CostingPriceListsByIdApiResponse =
  /** status 200 OK */ DomainEntitiesCostingCostingPriceListDetailDto;
export type GetApiV1CostingPriceListsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1CostingPriceListsByIdApiResponse = void;
export type PutApiV1CostingPriceListsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCostingUpdateCostingPriceListRequest: DomainEntitiesCostingUpdateCostingPriceListRequest;
};
export type DeleteApiV1CostingPriceListsByIdApiResponse = void;
export type DeleteApiV1CostingPriceListsByIdApiArg = {
  id: string;
  version?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1CostingPriceListsByIdLinesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesCostingCostingPriceListLineDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1CostingPriceListsByIdLinesApiArg = {
  id: string;
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  departmentId?: string;
  division?: DomainEntitiesProductsDivision;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1CostingPriceListsByIdLinesApiResponse = void;
export type PutApiV1CostingPriceListsByIdLinesApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCostingSaveCostingPriceListLineRequest: DomainEntitiesCostingSaveCostingPriceListLineRequest;
};
export type GetApiV1CostingPriceListsByIdPrintApiResponse =
  /** status 200 OK */ DomainEntitiesCostingCostingPriceListPrintDto;
export type GetApiV1CostingPriceListsByIdPrintApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1CostingPriceListsReviseApiResponse =
  /** status 201 Created */ string;
export type PostApiV1CostingPriceListsReviseApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCostingPrepareCostingPriceListRequest: DomainEntitiesCostingPrepareCostingPriceListRequest;
};
export type PostApiV1CostingPriceListsByIdSubmitApiResponse = void;
export type PostApiV1CostingPriceListsByIdSubmitApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCostingSubmitCostingPriceListRequest: DomainEntitiesCostingSubmitCostingPriceListRequest;
};
export type PostApiV1CostingPriceListsByIdCorrectionApiResponse =
  /** status 201 Created */ string;
export type PostApiV1CostingPriceListsByIdCorrectionApiArg = {
  id: string;
  version?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1CostingPriceListsByIdReturnApiResponse = void;
export type PostApiV1CostingPriceListsByIdReturnApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCostingReturnCostingPriceListRequest: DomainEntitiesCostingReturnCostingPriceListRequest;
};
export type GetApiV1CommercialTransactionsPendingCustomersApiResponse =
  /** status 200 OK */ DomainEntitiesCommercialTransactionsPendingCustomerDto[];
export type GetApiV1CommercialTransactionsPendingCustomersApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1CommercialTransactionsPendingPackingListsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesCommercialTransactionsPendingPackingListDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1CommercialTransactionsPendingPackingListsApiArg = {
  customerId?: string;
  departmentId?: string;
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1CommercialTransactionsPreviewApiResponse =
  /** status 200 OK */ DomainEntitiesCommercialTransactionsCommercialTransactionPreviewDto;
export type PostApiV1CommercialTransactionsPreviewApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCommercialTransactionsCreateCommercialTransactionRequest: DomainEntitiesCommercialTransactionsCreateCommercialTransactionRequest;
};
export type PostApiV1CommercialTransactionsApiResponse =
  /** status 200 OK */ DomainEntitiesCommercialTransactionsCommercialTransactionCreatedDto;
export type PostApiV1CommercialTransactionsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCommercialTransactionsCreateCommercialTransactionRequest: DomainEntitiesCommercialTransactionsCreateCommercialTransactionRequest;
};
export type GetApiV1CommercialTransactionsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesCommercialTransactionsCommercialTransactionSummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1CommercialTransactionsApiArg = {
  status?: DomainEntitiesCommercialTransactionsCommercialTransactionStatus;
  customerId?: string;
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1CommercialTransactionsByIdApiResponse =
  /** status 200 OK */ DomainEntitiesCommercialTransactionsCommercialTransactionDetailDto;
export type GetApiV1CommercialTransactionsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1CommercialTransactionsByIdCancelApiResponse = void;
export type PostApiV1CommercialTransactionsByIdCancelApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCommercialTransactionsCancelCommercialTransactionRequest: DomainEntitiesCommercialTransactionsCancelCommercialTransactionRequest;
};
export type PostApiV1CommercialTransactionsByIdPfiApiResponse =
  /** status 200 OK */ DomainEntitiesCommercialTransactionsCommercialTransactionCreatedDto;
export type PostApiV1CommercialTransactionsByIdPfiApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCommercialTransactionsCommercialTransactionStepRequest: DomainEntitiesCommercialTransactionsCommercialTransactionStepRequest;
};
export type PostApiV1CommercialTransactionsByIdInvoiceApiResponse =
  /** status 200 OK */ DomainEntitiesCommercialTransactionsCommercialTransactionCreatedDto;
export type PostApiV1CommercialTransactionsByIdInvoiceApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCommercialTransactionsCommercialTransactionStepRequest: DomainEntitiesCommercialTransactionsCommercialTransactionStepRequest;
};
export type PostApiV1CommercialTransactionsByIdSendPfiApiResponse =
  /** status 200 OK */ DomainEntitiesCommercialTransactionsCommercialTransactionCreatedDto;
export type PostApiV1CommercialTransactionsByIdSendPfiApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCommercialTransactionsSendCommercialTransactionPfiRequest: DomainEntitiesCommercialTransactionsSendCommercialTransactionPfiRequest;
};
export type PostApiV1CommercialTransactionsByIdCustomerPoApiResponse =
  /** status 200 OK */ DomainEntitiesCommercialTransactionsCommercialTransactionCreatedDto;
export type PostApiV1CommercialTransactionsByIdCustomerPoApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCommercialTransactionsRecordCustomerPoRequest: DomainEntitiesCommercialTransactionsRecordCustomerPoRequest;
};
export type PostApiV1CommercialTransactionsByIdApproveApiResponse = void;
export type PostApiV1CommercialTransactionsByIdApproveApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCommercialTransactionsDecideCommercialTransactionRequest: DomainEntitiesCommercialTransactionsDecideCommercialTransactionRequest;
};
export type PostApiV1CommercialTransactionsByIdRejectApiResponse = void;
export type PostApiV1CommercialTransactionsByIdRejectApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCommercialTransactionsDecideCommercialTransactionRequest: DomainEntitiesCommercialTransactionsDecideCommercialTransactionRequest;
};
export type GetApiV1CommercialTransactionsCustomerOrdersApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesCommercialTransactionsCommercialTransactionSummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1CommercialTransactionsCustomerOrdersApiArg = {
  approved?: boolean;
  customerId?: string;
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1CrmQuotationsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesCustomersCrmQuotationRowDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1CrmQuotationsApiArg = {
  customerId?: string;
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1CrmQuotationsApiResponse =
  /** status 201 Created */ DomainEntitiesCustomersCrmQuotationRowDto;
export type PostApiV1CrmQuotationsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCustomersSaveCrmQuotationRequest: DomainEntitiesCustomersSaveCrmQuotationRequest;
};
export type GetApiV1CrmQuotationsByIdApiResponse =
  /** status 200 OK */ DomainEntitiesCustomersCrmQuotationDto;
export type GetApiV1CrmQuotationsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1CrmQuotationsByIdApiResponse =
  /** status 200 OK */ DomainEntitiesCustomersCrmQuotationRowDto;
export type PutApiV1CrmQuotationsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCustomersSaveCrmQuotationRequest: DomainEntitiesCustomersSaveCrmQuotationRequest;
};
export type DeleteApiV1CrmQuotationsByIdApiResponse = void;
export type DeleteApiV1CrmQuotationsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1CrmQuotationsByIdCopyApiResponse =
  /** status 201 Created */ DomainEntitiesCustomersCrmQuotationRowDto;
export type PostApiV1CrmQuotationsByIdCopyApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1CrmQuotationsByIdHoldApiResponse = void;
export type PostApiV1CrmQuotationsByIdHoldApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCustomersCrmQuotationNoteRequest: DomainEntitiesCustomersCrmQuotationNoteRequest;
};
export type PostApiV1CrmQuotationsByIdReleaseApiResponse = void;
export type PostApiV1CrmQuotationsByIdReleaseApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCustomersCrmQuotationNoteRequest: DomainEntitiesCustomersCrmQuotationNoteRequest;
};
export type GetApiV1CrmProductionOrdersApiResponse =
  /** status 200 OK */ DomainEntitiesCustomersCrmProductionProductDto[];
export type GetApiV1CrmProductionOrdersApiArg = {
  departmentId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1CrmProductionOrdersMyDepartmentApiResponse =
  /** status 200 OK */ DomainEntitiesCustomersCrmProductionProductDto[];
export type GetApiV1CrmProductionOrdersMyDepartmentApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1CommercialTransactionsByIdRecostApiResponse =
  /** status 200 OK */ DomainEntitiesCommercialTransactionsCommercialTransactionCreatedDto;
export type PostApiV1CommercialTransactionsByIdRecostApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCommercialTransactionsCommercialTransactionStepRequest: DomainEntitiesCommercialTransactionsCommercialTransactionStepRequest;
};
export type GetApiV1CostingLandedCostsPendingApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesCostingLandedCostPendingDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1CostingLandedCostsPendingApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1CostingLandedCostsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesCostingLandedCostSummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1CostingLandedCostsApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1CostingLandedCostsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1CostingLandedCostsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCostingLandedCostRequest: DomainEntitiesCostingLandedCostRequest;
};
export type GetApiV1CostingLandedCostsByIdApiResponse =
  /** status 200 OK */ DomainEntitiesCostingLandedCostDetailDto;
export type GetApiV1CostingLandedCostsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1CostingLandedCostsPreviewApiResponse =
  /** status 200 OK */ DomainEntitiesCostingLandedCostDetailDto;
export type PostApiV1CostingLandedCostsPreviewApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCostingLandedCostRequest: DomainEntitiesCostingLandedCostRequest;
};
export type PostApiV1CostingLandedCostsByIdTopUpsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1CostingLandedCostsByIdTopUpsApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCostingPostLandedCostTopUpRequest: DomainEntitiesCostingPostLandedCostTopUpRequest;
};
export type PostApiV1CostingLandedCostsByIdCancelApiResponse = void;
export type PostApiV1CostingLandedCostsByIdCancelApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCostingCancelLandedCostRequest: DomainEntitiesCostingCancelLandedCostRequest;
};
export type GetApiV1CostingMaterialBatchCostsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesCostingMaterialBatchCostDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1CostingMaterialBatchCostsApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1CostingFreeZonesRatesApiResponse =
  /** status 200 OK */ DomainEntitiesCostingFreeZonesRateDto[];
export type GetApiV1CostingFreeZonesRatesApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1CostingFreeZonesRatesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1CostingFreeZonesRatesApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCostingSetFreeZonesRateRequest: DomainEntitiesCostingSetFreeZonesRateRequest;
};
export type GetApiV1CostingCreditNotesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesCostingCreditNoteSummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1CostingCreditNotesApiArg = {
  status?: DomainEntitiesCostingCreditNoteStatus;
  customerId?: string;
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1CostingCreditNotesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1CostingCreditNotesApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCostingCreateCreditNoteRequest: DomainEntitiesCostingCreateCreditNoteRequest;
};
export type GetApiV1CostingCreditNotesByIdApiResponse =
  /** status 200 OK */ DomainEntitiesCostingCreditNoteDetailDto;
export type GetApiV1CostingCreditNotesByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1CostingCreditNotesSoldBatchesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesCostingSoldBatchDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1CostingCreditNotesSoldBatchesApiArg = {
  customerId?: string;
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1CostingCreditNotesByIdApproveApiResponse = void;
export type PostApiV1CostingCreditNotesByIdApproveApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCostingDecideCreditNoteRequest: DomainEntitiesCostingDecideCreditNoteRequest;
};
export type PostApiV1CostingCreditNotesByIdRejectApiResponse = void;
export type PostApiV1CostingCreditNotesByIdRejectApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCostingDecideCreditNoteRequest: DomainEntitiesCostingDecideCreditNoteRequest;
};
export type PostApiV1CostingCreditNotesByIdCancelApiResponse = void;
export type PostApiV1CostingCreditNotesByIdCancelApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesCostingCancelCreditNoteRequest: DomainEntitiesCostingCancelCreditNoteRequest;
};
export type GetApiV1CostingMaterialCostScheduleApiResponse =
  /** status 200 OK */ DomainEntitiesCostingMaterialCostScheduleDto;
export type GetApiV1CostingMaterialCostScheduleApiArg = {
  year?: number;
  month?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1CostingProductCostingScheduleApiResponse =
  /** status 200 OK */ DomainEntitiesCostingProductCostingScheduleDto;
export type GetApiV1CostingProductCostingScheduleApiArg = {
  year?: number;
  month?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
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
export type DomainEntitiesCustomersCustomerType = 0 | 1 | 2 | 3 | 4;
export type DomainEntitiesCustomersCreateCustomerRequest = {
  name: string;
  email: string;
  phone: string;
  address: string;
  creditLimit?: number | null;
  termsOfPaymentId?: string | null;
  type?: DomainEntitiesCustomersCustomerType;
  currencyId?: string | null;
  billingAddress?: string | null;
  shippingAddress?: string | null;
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
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesCustomersCustomerDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesCustomersCustomerDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesCustomersCustomerPricingAgreementDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  customerId?: string;
  customerName?: string | null;
  productId?: string;
  productCode?: string | null;
  productName?: string | null;
  productPackingId?: string;
  productPackingName?: string | null;
  agreedPrice?: number;
  currency?: DomainEntitiesCurrenciesCurrencyDto;
  effectiveFrom?: string;
  effectiveTo?: string | null;
  notes?: string | null;
};
export type DomainEntitiesCustomersCustomerPricingAgreementRequest = {
  productId?: string;
  productPackingId?: string;
  agreedPrice?: number;
  currencyId?: string;
  effectiveFrom?: string;
  effectiveTo?: string | null;
  notes?: string | null;
};
export type DomainEntitiesPaymentsPaymentMethod = 0 | 1 | 2 | 3 | 4;
export type DomainEntitiesPaymentsPayableType = 0 | 1 | 2 | 3;
export type DomainEntitiesPaymentsPaymentStatus = 0 | 1 | 2;
export type DomainEntitiesPaymentsPaymentListItemDto = {
  id?: string;
  amount?: number;
  currency?: DomainEntitiesCurrenciesCurrencyDto;
  paymentDate?: string;
  method?: DomainEntitiesPaymentsPaymentMethod;
  reference?: string | null;
  payableType?: DomainEntitiesPaymentsPayableType;
  payableId?: string;
  status?: DomainEntitiesPaymentsPaymentStatus;
};
export type DomainEntitiesPaymentsPaymentListDto = {
  data?: DomainEntitiesPaymentsPaymentListItemDto[] | null;
  pageIndex?: number;
  pageCount?: number;
  totalRecordCount?: number;
};
export type DomainEntitiesPaymentsRecordPaymentRequest = {
  amount?: number;
  currencyId?: string;
  paymentDate?: string;
  method?: DomainEntitiesPaymentsPaymentMethod;
  reference: string;
  notes?: string | null;
  payableType?: DomainEntitiesPaymentsPayableType;
  payableId?: string;
};
export type DomainEntitiesPaymentsCashflowRateDto = {
  currency?: DomainEntitiesCurrenciesCurrencyDto;
  rateToBase?: number | null;
  effectiveDate?: string | null;
};
export type DomainEntitiesPaymentsCashflowCurrencyDto = {
  baseCurrency?: DomainEntitiesCurrenciesCurrencyDto;
  asOf?: string;
  rates?: DomainEntitiesPaymentsCashflowRateDto[] | null;
};
export type DomainEntitiesApprovalsApprovalStatus = 0 | 1 | 2;
export type DomainEntitiesPaymentsPaymentApprovalDto = {
  id?: string;
  order?: number;
  required?: boolean;
  status?: DomainEntitiesApprovalsApprovalStatus;
  approvalTime?: string | null;
  comments?: string | null;
};
export type DomainEntitiesPaymentsPaymentDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  amount?: number;
  currency?: DomainEntitiesCurrenciesCurrencyDto;
  paymentDate?: string;
  method?: DomainEntitiesPaymentsPaymentMethod;
  reference?: string | null;
  notes?: string | null;
  recordedBy?: DomainEntitiesUsersUserDto;
  payableType?: DomainEntitiesPaymentsPayableType;
  payableId?: string;
  approved?: boolean;
  status?: DomainEntitiesPaymentsPaymentStatus;
  approvals?: DomainEntitiesPaymentsPaymentApprovalDto[] | null;
};
export type DomainEntitiesPaymentsReviewPaymentRequest = {
  status?: DomainEntitiesApprovalsApprovalStatus;
  comments?: string | null;
};
export type DomainEntitiesPaymentsAgingBucketsDto = {
  current?: number;
  days0To30?: number;
  days31To60?: number;
  days61To90?: number;
  daysOver90?: number;
  dueDateUnknown?: number;
};
export type DomainEntitiesPaymentsAgingBucket = 0 | 1 | 2 | 3 | 4 | 5;
export type DomainEntitiesPaymentsAgingLineDto = {
  payableType?: DomainEntitiesPaymentsPayableType;
  payableId?: string;
  documentCode?: string | null;
  dueDate?: string | null;
  currencyId?: string;
  currencyName?: string | null;
  originalOutstanding?: number;
  rateToBase?: number;
  outstandingBase?: number;
  bucket?: DomainEntitiesPaymentsAgingBucket;
};
export type DomainEntitiesPaymentsAgingPartyDto = {
  partyId?: string;
  partyName?: string | null;
  totalOutstandingBase?: number;
  bucketsBase?: DomainEntitiesPaymentsAgingBucketsDto;
  lines?: DomainEntitiesPaymentsAgingLineDto[] | null;
};
export type DomainEntitiesPaymentsAgingReportDto = {
  baseCurrencyId?: string;
  baseCurrencyName?: string | null;
  totalOutstandingBase?: number;
  parties?: DomainEntitiesPaymentsAgingPartyDto[] | null;
  dataQualityWarnings?: string[] | null;
};
export type DomainEntitiesPaymentsCashflowDirectionDto = {
  totalOutstandingBase?: number;
  overdue?: number;
  next7Days?: number;
  days8To30?: number;
  days31To60?: number;
  days61To90?: number;
  beyond90Days?: number;
  dueDateUnknown?: number;
};
export type DomainEntitiesPaymentsCashflowSummaryDto = {
  baseCurrencyId?: string;
  baseCurrencyName?: string | null;
  projectedOutflows?: DomainEntitiesPaymentsCashflowDirectionDto;
  projectedInflows?: DomainEntitiesPaymentsCashflowDirectionDto;
  dataQualityWarnings?: string[] | null;
};
export type DomainEntitiesCurrenciesCreateExchangeRateRequest = {
  currencyId?: string;
  rateToBase?: number;
  effectiveDate?: string;
};
export type DomainEntitiesCurrenciesExchangeRateDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  currency?: DomainEntitiesCurrenciesCurrencyDto;
  rateToBase?: number;
  effectiveDate?: string;
};
export type DomainEntitiesCostingProductListPriceDto = {
  productId?: string;
  productCode?: string | null;
  productName?: string | null;
  departmentId?: string | null;
  price?: number;
  priceUoM?: string | null;
  currency?: DomainEntitiesCurrenciesCurrencyDto;
  pricedAt?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesCostingProductListPriceDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesCostingProductListPriceDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesCostingListPriceHistoryDto = {
  price?: number;
  priceUoM?: string | null;
  currency?: DomainEntitiesCurrenciesCurrencyDto;
  date?: string;
};
export type DomainEntitiesCostingSetListPriceRequest = {
  price?: number;
  priceUoM?: string | null;
  currencyId: string;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesCustomersCustomerPricingAgreementDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesCustomersCustomerPricingAgreementDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesCostingCostingPackingOptionDto = {
  productId?: string;
  productPackingId?: string;
  productCode?: string | null;
  productName?: string | null;
  packingStyle?: string | null;
  departmentId?: string | null;
  departmentName?: string | null;
  division?: DomainEntitiesProductsDivision;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesCostingCostingPackingOptionDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesCostingCostingPackingOptionDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesCostingCostingPriceListStatus = 0 | 1 | 3 | 4;
export type DomainEntitiesReviewsDocumentReviewStatus = 0 | 1 | 2;
export type DomainEntitiesCostingCostingPriceListSummaryDto = {
  id?: string;
  division?: DomainEntitiesProductsDivision;
  documentNumber?: string | null;
  revisionNumber?: number;
  previousRevisionId?: string | null;
  supersedesRevision?: number | null;
  effectiveFrom?: string;
  revisionReason?: string | null;
  status?: DomainEntitiesCostingCostingPriceListStatus;
  stage?: string | null;
  reviewStatus?: DomainEntitiesReviewsDocumentReviewStatus;
  version?: number;
  lineCount?: number;
  preparedBy?: string | null;
  createdAt?: string;
  approvedAt?: string | null;
  approvedByName?: string | null;
};
export type DomainEntitiesCostingCostingPriceListPageDto = {
  data?: DomainEntitiesCostingCostingPriceListSummaryDto[] | null;
  pageIndex?: number;
  pageCount?: number;
  totalRecordCount?: number;
  numberOfPagesToShow?: number;
  startPageIndex?: number;
  stopPageIndex?: number;
  latestApproved?: DomainEntitiesCostingCostingPriceListSummaryDto;
  openRevisionId?: string | null;
  nextRevisionNumber?: number;
  hasDivisionHistory?: boolean;
  openDivisionRevisionId?: string | null;
};
export type DomainEntitiesCostingPrepareCostingPriceListRequest = {
  division?: DomainEntitiesProductsDivision;
  documentNumber: string;
  revisionNumber?: number;
  effectiveFrom?: string;
  revisionReason: string;
  previousRevisionId?: string | null;
};
export type DomainEntitiesCostingCostingPriceListSignatoryDto = {
  name?: string | null;
  designation?: string | null;
  signature?: string | null;
  signedAt?: string | null;
};
export type DomainEntitiesCostingCostingPriceListDetailDto = {
  id?: string;
  division?: DomainEntitiesProductsDivision;
  documentNumber?: string | null;
  revisionNumber?: number;
  previousRevisionId?: string | null;
  supersedesRevision?: number | null;
  effectiveFrom?: string;
  revisionReason?: string | null;
  status?: DomainEntitiesCostingCostingPriceListStatus;
  stage?: string | null;
  reviewStatus?: DomainEntitiesReviewsDocumentReviewStatus;
  version?: number;
  lineCount?: number;
  preparedBy?: string | null;
  createdAt?: string;
  approvedAt?: string | null;
  preparedBySignatory?: DomainEntitiesCostingCostingPriceListSignatoryDto;
  checkedBy?: DomainEntitiesCostingCostingPriceListSignatoryDto;
  approvedBy?: DomainEntitiesCostingCostingPriceListSignatoryDto;
  correctionOfId?: string | null;
  openCorrectionId?: string | null;
  canReturnFromApproval?: boolean;
  approvedByName?: string | null;
};
export type DomainEntitiesCostingUpdateCostingPriceListRequest = {
  division?: DomainEntitiesProductsDivision;
  documentNumber: string;
  revisionNumber?: number;
  effectiveFrom?: string;
  revisionReason: string;
  previousRevisionId?: string | null;
  version?: number;
};
export type DomainEntitiesCostingCostingPriceListLineDto = {
  id?: string;
  productId?: string;
  productPackingId?: string;
  packingStyle?: string | null;
  productCode?: string | null;
  productName?: string | null;
  price?: number | null;
  previousPrice?: number | null;
  previousCurrencySymbol?: string | null;
  previousPriceUoM?: string | null;
  previousCurrencyId?: string | null;
  priceUoM?: string | null;
  currencyId?: string | null;
  currencyName?: string | null;
  currencySymbol?: string | null;
  departmentId?: string | null;
  departmentName?: string | null;
  productDivision?: DomainEntitiesProductsDivision;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesCostingCostingPriceListLineDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesCostingCostingPriceListLineDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesCostingSaveCostingPriceListLineRequest = {
  version?: number;
  productId?: string;
  productPackingId?: string;
  price?: number | null;
  priceUoM?: string | null;
  currencyId?: string | null;
};
export type DomainEntitiesCostingCostingPriceListPrintDto = {
  revision?: DomainEntitiesCostingCostingPriceListDetailDto;
  lines?: DomainEntitiesCostingCostingPriceListLineDto[] | null;
};
export type DomainEntitiesCostingSubmitCostingPriceListRequest = {
  version?: number;
};
export type DomainEntitiesCostingReturnCostingPriceListRequest = {
  version?: number;
  comments?: string | null;
};
export type DomainEntitiesCommercialTransactionsPendingCustomerDto = {
  customerId?: string;
  customerName?: string | null;
  packingLists?: number;
};
export type DomainEntitiesCommercialTransactionsCommercialBatchDto = {
  batchNumber?: string | null;
  manufacturingDate?: string | null;
  expiryDate?: string | null;
  packs?: number;
};
export type DomainEntitiesCommercialTransactionsCommercialPriceSource =
  0 | 1 | 2;
export type DomainEntitiesCommercialTransactionsCommercialLineDto = {
  lineId?: string | null;
  packingListId?: string;
  packingListReference?: string | null;
  productId?: string;
  productCode?: string | null;
  productName?: string | null;
  productPackingId?: string;
  packingStyle?: string | null;
  packsPerShipper?: number | null;
  departmentName?: string | null;
  packs?: number;
  batches?: DomainEntitiesCommercialTransactionsCommercialBatchDto[] | null;
  unitPrice?: number | null;
  discountPercent?: number;
  amount?: number | null;
  currencyId?: string | null;
  currencySymbol?: string | null;
  currencyName?: string | null;
  priceSource?: DomainEntitiesCommercialTransactionsCommercialPriceSource;
  priceSourceReference?: string | null;
  problem?: string | null;
};
export type DomainEntitiesCommercialTransactionsPendingPackingListDto = {
  id?: string;
  reference?: string | null;
  customerId?: string;
  customerName?: string | null;
  orderCode?: string | null;
  departments?: string[] | null;
  createdAt?: string;
  totalPacks?: number;
  lines?: DomainEntitiesCommercialTransactionsCommercialLineDto[] | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesCommercialTransactionsPendingPackingListDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesCommercialTransactionsPendingPackingListDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesCommercialTransactionsCommercialCurrencyTotalDto = {
  currencyId?: string;
  currencySymbol?: string | null;
  currencyName?: string | null;
  amount?: number;
};
export type DomainEntitiesCommercialTransactionsCommercialTransactionPreviewDto =
  {
    customerId?: string;
    customerName?: string | null;
    pricedAt?: string;
    totalPacks?: number;
    lines?: DomainEntitiesCommercialTransactionsCommercialLineDto[] | null;
    totals?:
      DomainEntitiesCommercialTransactionsCommercialCurrencyTotalDto[] | null;
    canConsolidate?: boolean;
    problems?: string[] | null;
  };
export type DomainEntitiesCommercialTransactionsCreateCommercialTransactionRequest =
  {
    packingListIds?: string[] | null;
    notes?: string | null;
  };
export type DomainEntitiesCommercialTransactionsCommercialTransactionCreatedDto =
  {
    id?: string;
    code?: string | null;
  };
export type DomainEntitiesCommercialTransactionsCommercialTransactionStatus =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type DomainEntitiesCommercialTransactionsCommercialTransactionSummaryDto =
  {
    id?: string;
    code?: string | null;
    status?: DomainEntitiesCommercialTransactionsCommercialTransactionStatus;
    customerId?: string;
    customerName?: string | null;
    customerEmail?: string | null;
    createdAt?: string;
    createdBy?: string | null;
    pricedAt?: string;
    packingListCount?: number;
    totalPacks?: number;
    totals?:
      DomainEntitiesCommercialTransactionsCommercialCurrencyTotalDto[] | null;
    version?: number;
    pfiCode?: string | null;
    invoiceCode?: string | null;
    pfiSentAt?: string | null;
    documentsApprovedAt?: string | null;
    revisionNumber?: number;
    customerPoNumber?: string | null;
    customerPoDate?: string | null;
    approvedAt?: string | null;
    rejectedAt?: string | null;
    rejectionReason?: string | null;
  };
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesCommercialTransactionsCommercialTransactionSummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?:
      | DomainEntitiesCommercialTransactionsCommercialTransactionSummaryDto[]
      | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesReviewsDocumentSignerRole = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type DomainEntitiesReviewsDocumentSignerDto = {
  role?: DomainEntitiesReviewsDocumentSignerRole;
  name?: string | null;
  signature?: string | null;
  signedAt?: string | null;
};
export type DomainEntitiesCommercialTransactionsCommercialTransactionRevisionDto =
  {
    revisionNumber?: number;
    pfiCode?: string | null;
    invoiceCode?: string | null;
    pricedAt?: string;
    pfiSentAt?: string | null;
    pfiSentTo?: string | null;
    supersededAt?: string;
    supersededBy?: string | null;
    totalPacks?: number;
    totals?:
      DomainEntitiesCommercialTransactionsCommercialCurrencyTotalDto[] | null;
  };
export type DomainEntitiesAttachmentsAttachmentDto = {
  link?: string | null;
  name?: string | null;
  id?: string;
  reference?: string | null;
};
export type DomainEntitiesCommercialTransactionsCommercialTransactionPackingListDto =
  {
    id?: string;
    reference?: string | null;
    departments?: string[] | null;
    totalPacks?: number;
    changed?: boolean;
    awaitingApproval?: boolean;
    signers?: DomainEntitiesReviewsDocumentSignerDto[] | null;
  };
export type DomainEntitiesCommercialTransactionsCommercialTransactionDetailDto =
  {
    id?: string;
    code?: string | null;
    status?: DomainEntitiesCommercialTransactionsCommercialTransactionStatus;
    customerId?: string;
    customerName?: string | null;
    customerEmail?: string | null;
    createdAt?: string;
    createdBy?: string | null;
    pricedAt?: string;
    packingListCount?: number;
    totalPacks?: number;
    totals?:
      DomainEntitiesCommercialTransactionsCommercialCurrencyTotalDto[] | null;
    version?: number;
    pfiCode?: string | null;
    invoiceCode?: string | null;
    pfiSentAt?: string | null;
    documentsApprovedAt?: string | null;
    revisionNumber?: number;
    customerPoNumber?: string | null;
    customerPoDate?: string | null;
    approvedAt?: string | null;
    rejectedAt?: string | null;
    rejectionReason?: string | null;
    notes?: string | null;
    customerAddress?: string | null;
    customerPhone?: string | null;
    pfiGeneratedAt?: string | null;
    pfiGeneratedBy?: string | null;
    invoiceGeneratedAt?: string | null;
    invoiceGeneratedBy?: string | null;
    paymentTerms?: string | null;
    pfiSigners?: DomainEntitiesReviewsDocumentSignerDto[] | null;
    invoiceSigners?: DomainEntitiesReviewsDocumentSignerDto[] | null;
    pfiSentBy?: string | null;
    pfiSentTo?: string | null;
    revisions?:
      | DomainEntitiesCommercialTransactionsCommercialTransactionRevisionDto[]
      | null;
    customerPoAttachmentId?: string | null;
    customerPoAttachmentName?: string | null;
    customerPoAttachmentLink?: string | null;
    customerPoNotes?: string | null;
    attachments?: DomainEntitiesAttachmentsAttachmentDto[] | null;
    customerPoReconciledAt?: string | null;
    customerPoReconciledBy?: string | null;
    cancelledAt?: string | null;
    cancellationReason?: string | null;
    packingLists?:
      | DomainEntitiesCommercialTransactionsCommercialTransactionPackingListDto[]
      | null;
    lines?: DomainEntitiesCommercialTransactionsCommercialLineDto[] | null;
  };
export type DomainEntitiesCommercialTransactionsCancelCommercialTransactionRequest =
  {
    version?: number;
    reason?: string | null;
  };
export type DomainEntitiesCommercialTransactionsCommercialTransactionStepRequest =
  {
    version?: number;
  };
export type DomainEntitiesCommercialTransactionsSendCommercialTransactionPfiRequest =
  {
    version?: number;
    byEmail?: boolean;
    email?: string | null;
    message?: string | null;
  };
export type DomainEntitiesCommercialTransactionsCustomerPoLineRequest = {
  lineId?: string;
  packs?: number;
  unitPrice?: number;
  currencyId?: string;
};
export type DomainEntitiesCommercialTransactionsRecordCustomerPoRequest = {
  version?: number;
  customerPoNumber?: string | null;
  customerPoDate?: string;
  attachmentId?: string;
  notes?: string | null;
  lines?: DomainEntitiesCommercialTransactionsCustomerPoLineRequest[] | null;
};
export type DomainEntitiesCommercialTransactionsDecideCommercialTransactionRequest =
  {
    version?: number;
    comments?: string | null;
  };
export type DomainEntitiesCustomersCrmQuotationStatus = 0 | 1 | 2 | 3 | 4;
export type DomainEntitiesCustomersCrmQuotationRowDto = {
  id?: string;
  code?: string | null;
  customerId?: string;
  customerName?: string | null;
  quotationDate?: string | null;
  requiredDeliveryDate?: string | null;
  products?: number;
  totalPacks?: number;
  status?: DomainEntitiesCustomersCrmQuotationStatus;
  holdNote?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesCustomersCrmQuotationRowDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesCustomersCrmQuotationRowDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesCustomersSaveCrmQuotationLineRequest = {
  productId?: string;
  productPackingId?: string;
  shippers?: number;
  loose?: number;
};
export type DomainEntitiesCustomersSaveCrmQuotationRequest = {
  customerId?: string;
  quotationDate?: string;
  requiredDeliveryDate?: string;
  lines?: DomainEntitiesCustomersSaveCrmQuotationLineRequest[] | null;
  notes?: string | null;
  submit?: boolean;
};
export type DomainEntitiesCustomersCrmQuotationLineDto = {
  productId?: string;
  productName?: string | null;
  productCode?: string | null;
  productPackingId?: string;
  packingStyle?: string | null;
  packPerShipper?: number;
  shippers?: number;
  loose?: number;
  totalPacks?: number;
  departmentName?: string | null;
};
export type DomainEntitiesCustomersCrmProductionOrderRefDto = {
  id?: string;
  code?: string | null;
  departmentName?: string | null;
  products?: number;
};
export type DomainEntitiesCustomersCrmQuotationHoldDto = {
  held?: boolean;
  note?: string | null;
  by?: string | null;
  at?: string;
};
export type DomainEntitiesCustomersCrmQuotationDto = {
  id?: string;
  code?: string | null;
  customerId?: string;
  customerName?: string | null;
  quotationDate?: string | null;
  requiredDeliveryDate?: string | null;
  products?: number;
  totalPacks?: number;
  status?: DomainEntitiesCustomersCrmQuotationStatus;
  holdNote?: string | null;
  notes?: string | null;
  lines?: DomainEntitiesCustomersCrmQuotationLineDto[] | null;
  productionOrders?: DomainEntitiesCustomersCrmProductionOrderRefDto[] | null;
  holds?: DomainEntitiesCustomersCrmQuotationHoldDto[] | null;
};
export type DomainEntitiesCustomersCrmQuotationNoteRequest = {
  note?: string | null;
};
export type DomainEntitiesCustomersCrmProductionRequestDto = {
  customerId?: string;
  customerName?: string | null;
  quotationId?: string;
  quotationCode?: string | null;
  productionOrderCode?: string | null;
  packs?: number;
  status?: DomainEntitiesCustomersCrmQuotationStatus;
};
export type DomainEntitiesCustomersCrmProductionProductDto = {
  productId?: string;
  productName?: string | null;
  productCode?: string | null;
  productPackingId?: string | null;
  packingStyle?: string | null;
  departmentId?: string;
  departmentName?: string | null;
  customers?: DomainEntitiesCustomersCrmProductionRequestDto[] | null;
  totalRequestedPacks?: number;
  standardYieldPerBatch?: number | null;
  fullBatches?: number | null;
  halfBatch?: boolean;
  problem?: string | null;
};
export type DomainEntitiesCostingLandedCostPendingDto = {
  shipmentInvoiceId?: string;
  invoiceCode?: string | null;
  supplierName?: string | null;
  local?: boolean;
  clearedAt?: string;
  materials?: number;
  suggestedFreight?: number;
  suggestedInsurance?: number;
  currency?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesCostingLandedCostPendingDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesCostingLandedCostPendingDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesCostingConsignmentMode = 0 | 1 | 2;
export type DomainEntitiesCostingLandedCostSummaryDto = {
  id?: string;
  invoiceCode?: string | null;
  supplierName?: string | null;
  mode?: DomainEntitiesCostingConsignmentMode;
  clearedAt?: string;
  costedAt?: string;
  fobUsd?: number;
  otherChargesUsd?: number;
  pendingCharges?: number;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesCostingLandedCostSummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesCostingLandedCostSummaryDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesCostingLandedCostRequest = {
  shipmentInvoiceId?: string;
  mode?: DomainEntitiesCostingConsignmentMode;
  containers?: number;
  freight?: number;
  insurance?: number;
};
export type DomainEntitiesCostingLandedCostLineDto = {
  id?: string;
  materialId?: string;
  materialName?: string | null;
  materialCode?: string | null;
  quantity?: number;
  unit?: string | null;
  rateUsd?: number;
  amountUsd?: number;
  allocationUsd?: number;
  allocationPerUnitUsd?: number;
  unitCostUsd?: number;
};
export type DomainEntitiesCostingLandedCostChargeDto = {
  description?: string | null;
  amount?: number;
  currency?: string | null;
  rate?: number;
  amountUsd?: number;
  topUp?: boolean;
};
export type DomainEntitiesCostingLandedCostTopUpBatchDto = {
  materialName?: string | null;
  batchNumber?: string | null;
  unit?: string | null;
  onHandQuantity?: number;
  usedQuantity?: number;
  perUnitUsd?: number;
  onHandUsd?: number;
  usedUsd?: number;
};
export type DomainEntitiesCostingLandedCostTopUpDto = {
  id?: string;
  postedAt?: string;
  month?: string;
  amountUsd?: number;
  onHandUsd?: number;
  usedUsd?: number;
  batches?: DomainEntitiesCostingLandedCostTopUpBatchDto[] | null;
};
export type DomainEntitiesCostingLandedCostDetailDto = {
  id?: string;
  invoiceCode?: string | null;
  supplierName?: string | null;
  mode?: DomainEntitiesCostingConsignmentMode;
  clearedAt?: string;
  costedAt?: string;
  fobUsd?: number;
  otherChargesUsd?: number;
  pendingCharges?: number;
  shipmentInvoiceId?: string;
  containers?: number;
  dollarRate?: number;
  invoiceCurrency?: string | null;
  invoiceRate?: number;
  freight?: number;
  insurance?: number;
  freightInsuranceUsd?: number;
  billingUsd?: number;
  freeZonesUsd?: number;
  version?: number;
  costedBy?: string | null;
  cancelledAt?: string | null;
  cancelReason?: string | null;
  lines?: DomainEntitiesCostingLandedCostLineDto[] | null;
  charges?: DomainEntitiesCostingLandedCostChargeDto[] | null;
  topUps?: DomainEntitiesCostingLandedCostTopUpDto[] | null;
};
export type DomainEntitiesCostingPostLandedCostTopUpRequest = {
  version?: number;
};
export type DomainEntitiesCostingCancelLandedCostRequest = {
  version?: number;
  reason?: string | null;
};
export type DomainEntitiesCostingMaterialBatchCostDto = {
  materialBatchId?: string;
  batchNumber?: string | null;
  materialId?: string;
  materialName?: string | null;
  materialCode?: string | null;
  dateReceived?: string;
  landedCostId?: string | null;
  invoiceCode?: string | null;
  unit?: string | null;
  invoicePriceUsd?: number | null;
  unitCostUsd?: number | null;
  notCosted?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesCostingMaterialBatchCostDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesCostingMaterialBatchCostDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesCostingFreeZonesRateDto = {
  id?: string;
  amountPerContainer?: number;
  currency?: string | null;
  effectiveDate?: string;
};
export type DomainEntitiesCostingSetFreeZonesRateRequest = {
  amountPerContainer?: number;
  currencyId?: string;
  effectiveDate?: string;
};
export type DomainEntitiesCostingCreditNoteStatus = 0 | 1 | 2 | 3;
export type DomainEntitiesCostingCreditNoteSummaryDto = {
  id?: string;
  number?: string | null;
  customerId?: string;
  customerName?: string | null;
  waybillNumbers?: string | null;
  status?: DomainEntitiesCostingCreditNoteStatus;
  currency?: string | null;
  totalQuantity?: number;
  totalAmount?: number;
  createdAt?: string;
  createdBy?: string | null;
  approvedAt?: string | null;
  version?: number;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesCostingCreditNoteSummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesCostingCreditNoteSummaryDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesCostingCreditNoteType = 0 | 1;
export type DomainEntitiesCostingCreditNoteUnit = 0 | 1;
export type DomainEntitiesCostingCreateCreditNoteLineRequest = {
  packingListId?: string;
  transferNoteId?: string;
  type?: DomainEntitiesCostingCreditNoteType;
  unit?: DomainEntitiesCostingCreditNoteUnit;
  quantity?: number;
};
export type DomainEntitiesCostingCreateCreditNoteRequest = {
  customerId?: string;
  waybillNumbers?: string | null;
  lines?: DomainEntitiesCostingCreateCreditNoteLineRequest[] | null;
};
export type DomainEntitiesCostingCreditNoteLineDto = {
  id?: string;
  type?: DomainEntitiesCostingCreditNoteType;
  unit?: DomainEntitiesCostingCreditNoteUnit;
  productId?: string;
  productPackingId?: string | null;
  batchNumber?: string | null;
  productName?: string | null;
  packingStyle?: string | null;
  invoiceNumber?: string | null;
  invoicedAt?: string | null;
  quantity?: number;
  unitPrice?: number;
  amount?: number;
};
export type DomainEntitiesCostingCreditNoteDetailDto = {
  id?: string;
  number?: string | null;
  customerId?: string;
  customerName?: string | null;
  waybillNumbers?: string | null;
  status?: DomainEntitiesCostingCreditNoteStatus;
  currency?: string | null;
  totalQuantity?: number;
  totalAmount?: number;
  createdAt?: string;
  createdBy?: string | null;
  approvedAt?: string | null;
  version?: number;
  customerAddress?: string | null;
  rejectedAt?: string | null;
  rejectionReason?: string | null;
  cancelledAt?: string | null;
  cancellationReason?: string | null;
  lines?: DomainEntitiesCostingCreditNoteLineDto[] | null;
  signers?: DomainEntitiesReviewsDocumentSignerDto[] | null;
};
export type DomainEntitiesCostingSoldBatchDto = {
  packingListId?: string;
  transferNoteId?: string;
  productId?: string;
  productPackingId?: string | null;
  batchNumber?: string | null;
  productName?: string | null;
  packingStyle?: string | null;
  invoiceNumber?: string | null;
  invoicedAt?: string | null;
  unitPrice?: number | null;
  currencyId?: string | null;
  currency?: string | null;
  soldPacks?: number;
  creditedPacks?: number;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesCostingSoldBatchDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesCostingSoldBatchDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesCostingDecideCreditNoteRequest = {
  version?: number;
  comments?: string | null;
};
export type DomainEntitiesCostingCancelCreditNoteRequest = {
  version?: number;
  reason?: string | null;
};
export type DomainEntitiesMaterialsMaterialKind = 0 | 1;
export type DomainEntitiesCostingMaterialCostScheduleLineDto = {
  landedCostId?: string;
  invoiceCode?: string | null;
  supplierName?: string | null;
  mode?: DomainEntitiesCostingConsignmentMode;
  costedAt?: string;
  materialId?: string;
  materialName?: string | null;
  materialCode?: string | null;
  kind?: DomainEntitiesMaterialsMaterialKind;
  batchNumber?: string | null;
  quantity?: number;
  unit?: string | null;
  rateUsd?: number;
  amountUsd?: number;
  allocationUsd?: number;
  allocationPerUnitUsd?: number;
  unitCostUsd?: number;
  totalUsd?: number;
};
export type DomainEntitiesCostingMaterialCostScheduleTopUpDto = {
  landedCostId?: string;
  invoiceCode?: string | null;
  supplierName?: string | null;
  postedAt?: string;
  materialName?: string | null;
  materialCode?: string | null;
  kind?: DomainEntitiesMaterialsMaterialKind;
  batchNumber?: string | null;
  unit?: string | null;
  onHandQuantity?: number;
  usedQuantity?: number;
  perUnitUsd?: number;
  onHandUsd?: number;
  usedUsd?: number;
  totalUsd?: number;
};
export type DomainEntitiesCostingMaterialCostScheduleDto = {
  year?: number;
  month?: number;
  amountUsd?: number;
  allocationUsd?: number;
  totalUsd?: number;
  topUpUsd?: number;
  invoicesToCost?: number;
  lines?: DomainEntitiesCostingMaterialCostScheduleLineDto[] | null;
  topUps?: DomainEntitiesCostingMaterialCostScheduleTopUpDto[] | null;
};
export type DomainEntitiesCostingProductCostingLineDto = {
  materialBatchId?: string | null;
  materialId?: string;
  materialName?: string | null;
  materialCode?: string | null;
  kind?: DomainEntitiesMaterialsMaterialKind;
  batchNumber?: string | null;
  usedQuantity?: number;
  returnedQuantity?: number;
  quantity?: number;
  unit?: string | null;
  unitCostUsd?: number | null;
  totalUsd?: number | null;
  notCosted?: string | null;
  needsCost?: boolean;
};
export type DomainEntitiesCostingProductCostingProductDto = {
  productId?: string | null;
  productName?: string | null;
  productCode?: string | null;
  batchNumbers?: string[] | null;
  rawUsd?: number;
  packagingUsd?: number;
  totalUsd?: number;
  lines?: DomainEntitiesCostingProductCostingLineDto[] | null;
};
export type DomainEntitiesCostingProductCostingTopUpDto = {
  landedCostId?: string;
  invoiceCode?: string | null;
  materialName?: string | null;
  materialCode?: string | null;
  kind?: DomainEntitiesMaterialsMaterialKind;
  batchNumber?: string | null;
  usedQuantity?: number;
  unit?: string | null;
  perUnitUsd?: number;
  usedUsd?: number;
};
export type DomainEntitiesCostingProductCostingScheduleDto = {
  year?: number;
  month?: number;
  rawUsd?: number;
  packagingUsd?: number;
  totalUsd?: number;
  topUpUsd?: number;
  linesToCost?: number;
  products?: DomainEntitiesCostingProductCostingProductDto[] | null;
  topUps?: DomainEntitiesCostingProductCostingTopUpDto[] | null;
};
export const {
  usePostApiV1CustomersMutation,
  useGetApiV1CustomersQuery,
  useLazyGetApiV1CustomersQuery,
  useGetApiV1CustomersByIdQuery,
  useLazyGetApiV1CustomersByIdQuery,
  usePutApiV1CustomersByIdMutation,
  useDeleteApiV1CustomersByIdMutation,
  useGetApiV1CustomersByIdPricingAgreementsQuery,
  useLazyGetApiV1CustomersByIdPricingAgreementsQuery,
  usePostApiV1CustomersByIdPricingAgreementsMutation,
  useGetApiV1CustomersByIdPricingAgreementsActiveQuery,
  useLazyGetApiV1CustomersByIdPricingAgreementsActiveQuery,
  usePutApiV1CustomersByIdPricingAgreementsAndAgreementIdMutation,
  useDeleteApiV1CustomersByIdPricingAgreementsAndAgreementIdMutation,
  useGetApiV1PaymentsQuery,
  useLazyGetApiV1PaymentsQuery,
  usePostApiV1PaymentsMutation,
  useGetApiV1PaymentsCurrencyConfigurationQuery,
  useLazyGetApiV1PaymentsCurrencyConfigurationQuery,
  useGetApiV1PaymentsByPaymentIdQuery,
  useLazyGetApiV1PaymentsByPaymentIdQuery,
  useGetApiV1PaymentsByPaymentIdApprovalDetailsQuery,
  useLazyGetApiV1PaymentsByPaymentIdApprovalDetailsQuery,
  usePostApiV1PaymentsByPaymentIdReviewMutation,
  useGetApiV1PaymentsApAgingQuery,
  useLazyGetApiV1PaymentsApAgingQuery,
  useGetApiV1PaymentsArAgingQuery,
  useLazyGetApiV1PaymentsArAgingQuery,
  useGetApiV1PaymentsCashflowSummaryQuery,
  useLazyGetApiV1PaymentsCashflowSummaryQuery,
  usePutApiV1PaymentsBaseCurrencyByCurrencyIdMutation,
  usePostApiV1PaymentsExchangeRatesMutation,
  useGetApiV1PaymentsExchangeRatesByCurrencyIdQuery,
  useLazyGetApiV1PaymentsExchangeRatesByCurrencyIdQuery,
  useGetApiV1CostingListPricesQuery,
  useLazyGetApiV1CostingListPricesQuery,
  useGetApiV1CostingListPricesByProductIdHistoryQuery,
  useLazyGetApiV1CostingListPricesByProductIdHistoryQuery,
  usePutApiV1CostingListPricesByProductIdMutation,
  useGetApiV1CostingPricingAgreementsQuery,
  useLazyGetApiV1CostingPricingAgreementsQuery,
  useGetApiV1CostingPricingAgreementsByIdQuery,
  useLazyGetApiV1CostingPricingAgreementsByIdQuery,
  useGetApiV1CostingPriceListsProductsQuery,
  useLazyGetApiV1CostingPriceListsProductsQuery,
  useGetApiV1CostingPriceListsQuery,
  useLazyGetApiV1CostingPriceListsQuery,
  usePostApiV1CostingPriceListsMutation,
  useGetApiV1CostingPriceListsByIdQuery,
  useLazyGetApiV1CostingPriceListsByIdQuery,
  usePutApiV1CostingPriceListsByIdMutation,
  useDeleteApiV1CostingPriceListsByIdMutation,
  useGetApiV1CostingPriceListsByIdLinesQuery,
  useLazyGetApiV1CostingPriceListsByIdLinesQuery,
  usePutApiV1CostingPriceListsByIdLinesMutation,
  useGetApiV1CostingPriceListsByIdPrintQuery,
  useLazyGetApiV1CostingPriceListsByIdPrintQuery,
  usePostApiV1CostingPriceListsReviseMutation,
  usePostApiV1CostingPriceListsByIdSubmitMutation,
  usePostApiV1CostingPriceListsByIdCorrectionMutation,
  usePostApiV1CostingPriceListsByIdReturnMutation,
  useGetApiV1CommercialTransactionsPendingCustomersQuery,
  useLazyGetApiV1CommercialTransactionsPendingCustomersQuery,
  useGetApiV1CommercialTransactionsPendingPackingListsQuery,
  useLazyGetApiV1CommercialTransactionsPendingPackingListsQuery,
  usePostApiV1CommercialTransactionsPreviewMutation,
  usePostApiV1CommercialTransactionsMutation,
  useGetApiV1CommercialTransactionsQuery,
  useLazyGetApiV1CommercialTransactionsQuery,
  useGetApiV1CommercialTransactionsByIdQuery,
  useLazyGetApiV1CommercialTransactionsByIdQuery,
  usePostApiV1CommercialTransactionsByIdCancelMutation,
  usePostApiV1CommercialTransactionsByIdPfiMutation,
  usePostApiV1CommercialTransactionsByIdInvoiceMutation,
  usePostApiV1CommercialTransactionsByIdSendPfiMutation,
  usePostApiV1CommercialTransactionsByIdCustomerPoMutation,
  usePostApiV1CommercialTransactionsByIdApproveMutation,
  usePostApiV1CommercialTransactionsByIdRejectMutation,
  useGetApiV1CommercialTransactionsCustomerOrdersQuery,
  useLazyGetApiV1CommercialTransactionsCustomerOrdersQuery,
  useGetApiV1CrmQuotationsQuery,
  useLazyGetApiV1CrmQuotationsQuery,
  usePostApiV1CrmQuotationsMutation,
  useGetApiV1CrmQuotationsByIdQuery,
  useLazyGetApiV1CrmQuotationsByIdQuery,
  usePutApiV1CrmQuotationsByIdMutation,
  useDeleteApiV1CrmQuotationsByIdMutation,
  usePostApiV1CrmQuotationsByIdCopyMutation,
  usePostApiV1CrmQuotationsByIdHoldMutation,
  usePostApiV1CrmQuotationsByIdReleaseMutation,
  useGetApiV1CrmProductionOrdersQuery,
  useLazyGetApiV1CrmProductionOrdersQuery,
  useGetApiV1CrmProductionOrdersMyDepartmentQuery,
  useLazyGetApiV1CrmProductionOrdersMyDepartmentQuery,
  usePostApiV1CommercialTransactionsByIdRecostMutation,
  useGetApiV1CostingLandedCostsPendingQuery,
  useLazyGetApiV1CostingLandedCostsPendingQuery,
  useGetApiV1CostingLandedCostsQuery,
  useLazyGetApiV1CostingLandedCostsQuery,
  usePostApiV1CostingLandedCostsMutation,
  useGetApiV1CostingLandedCostsByIdQuery,
  useLazyGetApiV1CostingLandedCostsByIdQuery,
  usePostApiV1CostingLandedCostsPreviewMutation,
  usePostApiV1CostingLandedCostsByIdTopUpsMutation,
  usePostApiV1CostingLandedCostsByIdCancelMutation,
  useGetApiV1CostingMaterialBatchCostsQuery,
  useLazyGetApiV1CostingMaterialBatchCostsQuery,
  useGetApiV1CostingFreeZonesRatesQuery,
  useLazyGetApiV1CostingFreeZonesRatesQuery,
  usePostApiV1CostingFreeZonesRatesMutation,
  useGetApiV1CostingCreditNotesQuery,
  useLazyGetApiV1CostingCreditNotesQuery,
  usePostApiV1CostingCreditNotesMutation,
  useGetApiV1CostingCreditNotesByIdQuery,
  useLazyGetApiV1CostingCreditNotesByIdQuery,
  useGetApiV1CostingCreditNotesSoldBatchesQuery,
  useLazyGetApiV1CostingCreditNotesSoldBatchesQuery,
  usePostApiV1CostingCreditNotesByIdApproveMutation,
  usePostApiV1CostingCreditNotesByIdRejectMutation,
  usePostApiV1CostingCreditNotesByIdCancelMutation,
  useGetApiV1CostingMaterialCostScheduleQuery,
  useLazyGetApiV1CostingMaterialCostScheduleQuery,
  useGetApiV1CostingProductCostingScheduleQuery,
  useLazyGetApiV1CostingProductCostingScheduleQuery,
} = injectedRtkApi;
