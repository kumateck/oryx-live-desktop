import { api } from "../base-api";
const injectedRtkApi = api.injectEndpoints({
  endpoints: (build) => ({
    getApiV1FinanceLedgerCompaniesByCompanyIdClose: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdCloseApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdCloseApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/close`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodId: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/close/${queryArg.periodId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodId: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/close/${queryArg.periodId}`,
        method: "POST",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdSignatures:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdSignaturesApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdSignaturesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/close/${queryArg.periodId}/signatures`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerSignFinanceCloseTaskRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdReopenings:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdReopeningsApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdReopeningsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/close/${queryArg.periodId}/reopenings`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerReopenFinancePeriodRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCloseReopeningsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdCloseReopeningsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdCloseReopeningsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/close/reopenings/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCloseReopeningsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdCloseReopeningsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdCloseReopeningsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/close/reopenings/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdRevaluation:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdRevaluationApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdRevaluationApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/close/${queryArg.periodId}/revaluation`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdRevaluation:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdRevaluationApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdRevaluationApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/close/${queryArg.periodId}/revaluation`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerPostFinanceRevaluationRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdYearsAndYear: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdYearsAndYearApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdYearsAndYearApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/years/${queryArg.year}`,
        method: "POST",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdYearsAndYearTransfer:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdYearsAndYearTransferApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdYearsAndYearTransferApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/years/${queryArg.year}/transfer`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdEvents: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdEventsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdEventsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/events`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          status: queryArg.status,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdEventsAndIdRetry: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdEventsAndIdRetryApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdEventsAndIdRetryApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/events/${queryArg.id}/retry`,
        method: "POST",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdEventsAndIdDismiss:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdEventsAndIdDismissApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdEventsAndIdDismissApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/events/${queryArg.id}/dismiss`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerEventTypes: build.query<
      GetApiV1FinanceLedgerEventTypesApiResponse,
      GetApiV1FinanceLedgerEventTypesApiArg
    >({
      providesTags: [{ type: "finance-ledger/event-type", id: "LIST" }, { type: "finance-ledger", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/event-types`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdPostingRules: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPostingRulesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPostingRulesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/posting-rules`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPostingRules: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdPostingRulesApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdPostingRulesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/posting-rules`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinancePostingRuleRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPostingRulesAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPostingRulesAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPostingRulesAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/posting-rules/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPostingRulesAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPostingRulesAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPostingRulesAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/posting-rules/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdSample: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdSampleApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdSampleApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/sample`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerLoadFinanceSampleRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdReset: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdResetApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdResetApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/reset`,
        method: "POST",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdFacilities: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/facilities`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdFacilities: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/facilities`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceFacilityRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesOptions: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesOptionsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesOptionsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/facilities/options`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesAndIdLimits:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesAndIdLimitsApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesAndIdLimitsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/facilities/${queryArg.id}/limits`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerChangeFinanceFacilityLimitRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesLimitsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesLimitsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesLimitsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/facilities/limits/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesLimitsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesLimitsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesLimitsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/facilities/limits/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesAndIdClose:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesAndIdCloseApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesAndIdCloseApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/facilities/${queryArg.id}/close`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerCloseFinanceFacilityRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesAndIdFees:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesAndIdFeesApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesAndIdFeesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/facilities/${queryArg.id}/fees`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceBankFeeRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdFundingPayments: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdFundingPaymentsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdFundingPaymentsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/funding-payments`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          status: queryArg.status,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdFundingPaymentsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdFundingPaymentsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdFundingPaymentsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/funding-payments/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdFundingPaymentsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdFundingPaymentsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdFundingPaymentsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/funding-payments/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdFundingDue: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdFundingDueApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdFundingDueApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/funding-due`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          days: queryArg.days,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdFundingProof: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdFundingProofApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdFundingProofApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/funding-proof`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdFundingSettings: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdFundingSettingsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdFundingSettingsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/funding-settings`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdFundingSettings: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdFundingSettingsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdFundingSettingsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/funding-settings`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerFinanceFundingSettingRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdFundingSettingsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdFundingSettingsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdFundingSettingsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/funding-settings/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdFundingSettingsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdFundingSettingsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdFundingSettingsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/funding-settings/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdCovenants: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdCovenantsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdCovenantsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/covenants`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCovenants: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdCovenantsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdCovenantsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/covenants`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceCovenantRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdCovenantsOptions: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdCovenantsOptionsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdCovenantsOptionsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/covenants/options`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCovenantsAndIdTests:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdCovenantsAndIdTestsApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdCovenantsAndIdTestsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/covenants/${queryArg.id}/tests`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerConfirmFinanceCovenantRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCovenantsAndIdEnd: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdCovenantsAndIdEndApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdCovenantsAndIdEndApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/covenants/${queryArg.id}/end`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCloseFinanceFacilityRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdGuarantees: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/guarantees`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          status: queryArg.status,
          searchQuery: queryArg.searchQuery,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdGuarantees: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/guarantees`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceFundingRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesOptions: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesOptionsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesOptionsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/guarantees/options`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndId: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/guarantees/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/guarantees/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/guarantees/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdTerms:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdTermsApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdTermsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/guarantees/${queryArg.id}/terms`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceFundingTermsRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdTermsTermsIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdTermsTermsIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdTermsTermsIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/guarantees/${queryArg.id}/terms/${queryArg.termsId}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdTermsTermsIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdTermsTermsIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdTermsTermsIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/guarantees/${queryArg.id}/terms/${queryArg.termsId}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdTermsTermsIdConfirm:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdTermsTermsIdConfirmApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdTermsTermsIdConfirmApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/guarantees/${queryArg.id}/terms/${queryArg.termsId}/confirm`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceFundingProgressRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdApply:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdApplyApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdApplyApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/guarantees/${queryArg.id}/apply`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceFundingProgressRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdIssue:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdIssueApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdIssueApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/guarantees/${queryArg.id}/issue`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceFundingProgressRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdClose:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdCloseApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdCloseApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/guarantees/${queryArg.id}/close`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerCloseFinanceFundingRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdFees:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdFeesApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdFeesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/guarantees/${queryArg.id}/fees`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceBankFeeRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdMargin:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdMarginApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdMarginApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/guarantees/${queryArg.id}/margin`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceMarginRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdMarginReturns:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdMarginReturnsApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdMarginReturnsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/guarantees/${queryArg.id}/margin-returns`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceMarginRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdCalls:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdCallsApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdCallsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/guarantees/${queryArg.id}/calls`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceGuaranteeCallRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompanies: build.query<
      GetApiV1FinanceLedgerCompaniesApiResponse,
      GetApiV1FinanceLedgerCompaniesApiArg
    >({
      providesTags: [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompanies: build.mutation<
      PostApiV1FinanceLedgerCompaniesApiResponse,
      PostApiV1FinanceLedgerCompaniesApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceCompanyRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCurrencies: build.query<
      GetApiV1FinanceLedgerCurrenciesApiResponse,
      GetApiV1FinanceLedgerCurrenciesApiArg
    >({
      providesTags: [{ type: "finance-ledger/currency", id: "LIST" }, { type: "finance-ledger", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/currencies`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerPacks: build.query<
      GetApiV1FinanceLedgerPacksApiResponse,
      GetApiV1FinanceLedgerPacksApiArg
    >({
      providesTags: [{ type: "finance-ledger/pack", id: "LIST" }, { type: "finance-ledger", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/packs`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1FinanceLedgerCompaniesByCompanyIdSettings: build.mutation<
      PutApiV1FinanceLedgerCompaniesByCompanyIdSettingsApiResponse,
      PutApiV1FinanceLedgerCompaniesByCompanyIdSettingsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/settings`,
        method: "PUT",
        body: queryArg.domainEntitiesFinanceLedgerEditFinanceCompanySettingsRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdPacksAndKey: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPacksAndKeyApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPacksAndKeyApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/packs/${queryArg.key}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPacks: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdPacksApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdPacksApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/packs`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerApplyFinancePackRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdReadiness: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdReadinessApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdReadinessApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/readiness`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdMembers: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdMembersApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdMembersApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/members`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    putApiV1FinanceLedgerCompaniesByCompanyIdMembers: build.mutation<
      PutApiV1FinanceLedgerCompaniesByCompanyIdMembersApiResponse,
      PutApiV1FinanceLedgerCompaniesByCompanyIdMembersApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/members`,
        method: "PUT",
        body: queryArg.domainEntitiesFinanceLedgerSetFinanceMembersRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdAccounts: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdAccountsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdAccountsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/accounts`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdAccounts: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdAccountsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdAccountsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/accounts`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceAccountRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1FinanceLedgerCompaniesByCompanyIdAccountsAndId: build.mutation<
      PutApiV1FinanceLedgerCompaniesByCompanyIdAccountsAndIdApiResponse,
      PutApiV1FinanceLedgerCompaniesByCompanyIdAccountsAndIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/accounts/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesFinanceLedgerEditFinanceAccountRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1FinanceLedgerCompaniesByCompanyIdAccountsAndIdRole: build.mutation<
      PutApiV1FinanceLedgerCompaniesByCompanyIdAccountsAndIdRoleApiResponse,
      PutApiV1FinanceLedgerCompaniesByCompanyIdAccountsAndIdRoleApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/accounts/${queryArg.id}/role`,
        method: "PUT",
        body: queryArg.domainEntitiesFinanceLedgerSetFinanceAccountRoleRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1FinanceLedgerCompaniesByCompanyIdAccountsAndIdClose: build.mutation<
      PutApiV1FinanceLedgerCompaniesByCompanyIdAccountsAndIdCloseApiResponse,
      PutApiV1FinanceLedgerCompaniesByCompanyIdAccountsAndIdCloseApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/accounts/${queryArg.id}/close`,
        method: "PUT",
        body: queryArg.domainEntitiesFinanceLedgerCloseFinanceAccountRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdRates: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdRatesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdRatesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/rates`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          status: queryArg.status,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdRates: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdRatesApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdRatesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/rates`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceRateRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdRatesAndIdApprove: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdRatesAndIdApproveApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdRatesAndIdApproveApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/rates/${queryArg.id}/approve`,
        method: "POST",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdRatesAndIdReject: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdRatesAndIdRejectApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdRatesAndIdRejectApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/rates/${queryArg.id}/reject`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdEntries: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdEntriesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdEntriesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/entries`,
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
    postApiV1FinanceLedgerCompaniesByCompanyIdEntries: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdEntriesApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdEntriesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/entries`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceEntryRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdEntriesAndId: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdEntriesAndIdApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdEntriesAndIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/entries/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdEntriesAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdEntriesAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdEntriesAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/entries/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdEntriesAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdEntriesAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdEntriesAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/entries/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdEntriesAndIdReverse:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdEntriesAndIdReverseApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdEntriesAndIdReverseApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/entries/${queryArg.id}/reverse`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerReverseFinanceEntryRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdTrialBalance: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdTrialBalanceApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdTrialBalanceApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/trial-balance`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdLoans: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdLoansApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdLoansApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/loans`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          status: queryArg.status,
          searchQuery: queryArg.searchQuery,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdLoans: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdLoansApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdLoansApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/loans`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceFundingRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdLoansOptions: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdLoansOptionsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdLoansOptionsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/loans/options`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdLoansAndId: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/loans/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdApprove: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdApproveApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdApproveApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/loans/${queryArg.id}/approve`,
        method: "POST",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdReject: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdRejectApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdRejectApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/loans/${queryArg.id}/reject`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdTerms: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdTermsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdTermsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/loans/${queryArg.id}/terms`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerFinanceFundingTermsRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdTermsTermsIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdTermsTermsIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdTermsTermsIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/loans/${queryArg.id}/terms/${queryArg.termsId}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdTermsTermsIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdTermsTermsIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdTermsTermsIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/loans/${queryArg.id}/terms/${queryArg.termsId}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdClose: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdCloseApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdCloseApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/loans/${queryArg.id}/close`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCloseFinanceFundingRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdFees: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdFeesApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdFeesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/loans/${queryArg.id}/fees`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerFinanceBankFeeRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdPosition: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdPositionApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdPositionApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/loans/${queryArg.id}/position`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdLoansSuppliers: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdLoansSuppliersApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdLoansSuppliersApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/loans/suppliers`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdDrawings:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdDrawingsApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdDrawingsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/loans/${queryArg.id}/drawings`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerDrawFinanceLoanRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdRepayments:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdRepaymentsApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdRepaymentsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/loans/${queryArg.id}/repayments`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerRepayFinanceLoanRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdInterest:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdInterestApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdInterestApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/loans/${queryArg.id}/interest`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerAccrueFinanceInterestRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdLoansMonthEnd: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdLoansMonthEndApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdLoansMonthEndApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/loans/month-end`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerAccrueFinanceInterestRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdPayablesAgeing: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPayablesAgeingApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPayablesAgeingApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payables/ageing`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
          claims: queryArg.claims,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdPayables: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPayablesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPayablesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payables`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
          partyId: queryArg.partyId,
          unnamed: queryArg.unnamed,
          settledToo: queryArg.settledToo,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          claims: queryArg.claims,
          matchWith: queryArg.matchWith,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdPayablesAndIdMatches: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPayablesAndIdMatchesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPayablesAndIdMatchesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payables/${queryArg.id}/matches`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdReceivablesAgeing: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdReceivablesAgeingApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdReceivablesAgeingApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/receivables/ageing`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdReceivables: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdReceivablesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdReceivablesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/receivables`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
          partyId: queryArg.partyId,
          unnamed: queryArg.unnamed,
          settledToo: queryArg.settledToo,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          matchWith: queryArg.matchWith,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdReceivablesAndIdMatches:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdReceivablesAndIdMatchesApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdReceivablesAndIdMatchesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/receivables/${queryArg.id}/matches`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdMatchesPreview: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdMatchesPreviewApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdMatchesPreviewApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/matches/preview`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerMatchFinanceItemsRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdMatches: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdMatchesApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdMatchesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/matches`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerMatchFinanceItemsRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdMatchesAndIdUndo: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdMatchesAndIdUndoApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdMatchesAndIdUndoApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/matches/${queryArg.id}/undo`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerUndoFinanceMatchRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdParties: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPartiesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPartiesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/parties`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          searchQuery: queryArg.searchQuery,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdParties: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdPartiesApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdPartiesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/parties`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinancePartyRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1FinanceLedgerCompaniesByCompanyIdPartiesAndId: build.mutation<
      PutApiV1FinanceLedgerCompaniesByCompanyIdPartiesAndIdApiResponse,
      PutApiV1FinanceLedgerCompaniesByCompanyIdPartiesAndIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/parties/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesFinanceLedgerEditFinancePartyRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdStatementsProfitAndLoss:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdStatementsProfitAndLossApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdStatementsProfitAndLossApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/statements/profit-and-loss`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
          params: {
            from: queryArg["from"],
            to: queryArg.to,
            compareFrom: queryArg.compareFrom,
            compareTo: queryArg.compareTo,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdStatementsBalanceSheet:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdStatementsBalanceSheetApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdStatementsBalanceSheetApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/statements/balance-sheet`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
          params: {
            asOf: queryArg.asOf,
            compareAsOf: queryArg.compareAsOf,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdStatementsExport: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdStatementsExportApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdStatementsExportApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/statements/export`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          kind: queryArg.kind,
          to: queryArg.to,
          from: queryArg["from"],
          compareFrom: queryArg.compareFrom,
          compareTo: queryArg.compareTo,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdAccountsAndIdMovements:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdAccountsAndIdMovementsApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdAccountsAndIdMovementsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/accounts/${queryArg.id}/movements`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
          params: {
            to: queryArg.to,
            from: queryArg["from"],
            page: queryArg.page,
            pageSize: queryArg.pageSize,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdStockValue: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdStockValueApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdStockValueApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/stock-value`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdStockValueBatches: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdStockValueBatchesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdStockValueBatchesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/stock-value/batches`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
          place: queryArg.place,
          searchQuery: queryArg.searchQuery,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdStockValueBatchesAndId:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdStockValueBatchesAndIdApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdStockValueBatchesAndIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/stock-value/batches/${queryArg.id}`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdStockValueBatchesAndIdHistory:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdStockValueBatchesAndIdHistoryApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdStockValueBatchesAndIdHistoryApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/stock-value/batches/${queryArg.id}/history`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
          params: {
            page: queryArg.page,
            pageSize: queryArg.pageSize,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdProductionRates: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdProductionRatesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdProductionRatesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/production-rates`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          status: queryArg.status,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdProductionRates: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdProductionRatesApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdProductionRatesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/production-rates`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceProductionRateRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdProductionRatesAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdProductionRatesAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdProductionRatesAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/production-rates/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdProductionRatesAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdProductionRatesAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdProductionRatesAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/production-rates/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdTradeCredits: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/trade-credits`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          status: queryArg.status,
          searchQuery: queryArg.searchQuery,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTradeCredits: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/trade-credits`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceFundingRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsOptions: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsOptionsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsOptionsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/trade-credits/options`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndId: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/trade-credits/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/trade-credits/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/trade-credits/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdTerms:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdTermsApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdTermsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/trade-credits/${queryArg.id}/terms`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceFundingTermsRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdTermsTermsIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdTermsTermsIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdTermsTermsIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/trade-credits/${queryArg.id}/terms/${queryArg.termsId}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdTermsTermsIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdTermsTermsIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdTermsTermsIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/trade-credits/${queryArg.id}/terms/${queryArg.termsId}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdTermsTermsIdConfirm:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdTermsTermsIdConfirmApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdTermsTermsIdConfirmApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/trade-credits/${queryArg.id}/terms/${queryArg.termsId}/confirm`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceFundingProgressRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdApply:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdApplyApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdApplyApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/trade-credits/${queryArg.id}/apply`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceFundingProgressRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdIssue:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdIssueApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdIssueApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/trade-credits/${queryArg.id}/issue`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceFundingProgressRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdClose:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdCloseApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdCloseApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/trade-credits/${queryArg.id}/close`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerCloseFinanceFundingRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdFees:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdFeesApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdFeesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/trade-credits/${queryArg.id}/fees`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceBankFeeRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdMargin:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdMarginApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdMarginApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/trade-credits/${queryArg.id}/margin`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceMarginRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdMarginReturns:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdMarginReturnsApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdMarginReturnsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/trade-credits/${queryArg.id}/margin-returns`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceMarginRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsOrders: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsOrdersApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsOrdersApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/trade-credits/orders`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdShipments:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdShipmentsApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdShipmentsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/trade-credits/${queryArg.id}/shipments`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
          params: {
            searchQuery: queryArg.searchQuery,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocuments:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/trade-credits/${queryArg.id}/documents`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerReceiveFinanceDocumentsRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsDocumentsIdAccept:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsDocumentsIdAcceptApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsDocumentsIdAcceptApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/trade-credits/${queryArg.id}/documents/${queryArg.documentsId}/accept`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerAnswerFinanceDocumentsRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsDocumentsIdAcceptDifferences:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsDocumentsIdAcceptDifferencesApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsDocumentsIdAcceptDifferencesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/trade-credits/${queryArg.id}/documents/${queryArg.documentsId}/accept-differences`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerAnswerFinanceDocumentsRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsDocumentsIdRefuse:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsDocumentsIdRefuseApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsDocumentsIdRefuseApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/trade-credits/${queryArg.id}/documents/${queryArg.documentsId}/refuse`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerAnswerFinanceDocumentsRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsDocumentsIdPayments:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsDocumentsIdPaymentsApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsDocumentsIdPaymentsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/trade-credits/${queryArg.id}/documents/${queryArg.documentsId}/payments`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerPayFinanceDocumentsRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
  }),
  overrideExisting: false,
});
export { injectedRtkApi as financeLedgerApi };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCloseApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceCloseOverviewDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCloseApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceCloseMonthDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdApiArg = {
  companyId: string;
  periodId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdApiArg = {
  companyId: string;
  periodId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdSignaturesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdSignaturesApiArg =
  {
    companyId: string;
    periodId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerSignFinanceCloseTaskRequest: DomainEntitiesFinanceLedgerSignFinanceCloseTaskRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdReopeningsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdReopeningsApiArg =
  {
    companyId: string;
    periodId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerReopenFinancePeriodRequest: DomainEntitiesFinanceLedgerReopenFinancePeriodRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCloseReopeningsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCloseReopeningsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCloseReopeningsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCloseReopeningsAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdRevaluationApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceRevaluationDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdRevaluationApiArg =
  {
    companyId: string;
    periodId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdRevaluationApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdRevaluationApiArg =
  {
    companyId: string;
    periodId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerPostFinanceRevaluationRequest: DomainEntitiesFinanceLedgerPostFinanceRevaluationRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdYearsAndYearApiResponse =
  /** status 200 OK */ number;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdYearsAndYearApiArg = {
  companyId: string;
  year: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdYearsAndYearTransferApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdYearsAndYearTransferApiArg =
  {
    companyId: string;
    year: number;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdEventsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceEventDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdEventsApiArg = {
  companyId: string;
  status?: DomainEntitiesFinanceLedgerFinanceEventStatus;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdEventsAndIdRetryApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdEventsAndIdRetryApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdEventsAndIdDismissApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdEventsAndIdDismissApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerEventTypesApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceEventTypeDto[];
export type GetApiV1FinanceLedgerEventTypesApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPostingRulesApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinancePostingRuleDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPostingRulesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPostingRulesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPostingRulesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinancePostingRuleRequest: DomainEntitiesFinanceLedgerCreateFinancePostingRuleRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPostingRulesAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPostingRulesAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPostingRulesAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPostingRulesAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdSampleApiResponse =
  /** status 200 OK */ number;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdSampleApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerLoadFinanceSampleRequest: DomainEntitiesFinanceLedgerLoadFinanceSampleRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdResetApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdResetApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceFacilityDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesApiArg = {
  companyId: string;
  asOf?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceFacilityRequest: DomainEntitiesFinanceLedgerCreateFinanceFacilityRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesOptionsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceFundingOptionsDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesOptionsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesAndIdLimitsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesAndIdLimitsApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerChangeFinanceFacilityLimitRequest: DomainEntitiesFinanceLedgerChangeFinanceFacilityLimitRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesLimitsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesLimitsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesLimitsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesLimitsAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesAndIdCloseApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesAndIdCloseApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerCloseFinanceFacilityRequest: DomainEntitiesFinanceLedgerCloseFinanceFacilityRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesAndIdFeesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesAndIdFeesApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceBankFeeRequest: DomainEntitiesFinanceLedgerFinanceBankFeeRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdFundingPaymentsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceFundingPaymentDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdFundingPaymentsApiArg = {
  companyId: string;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdFundingPaymentsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdFundingPaymentsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdFundingPaymentsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdFundingPaymentsAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdFundingDueApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceDueDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdFundingDueApiArg = {
  companyId: string;
  days?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdFundingProofApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceFundingProofDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdFundingProofApiArg = {
  companyId: string;
  asOf?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdFundingSettingsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceFundingSettingsDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdFundingSettingsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdFundingSettingsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdFundingSettingsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerFinanceFundingSettingRequest: DomainEntitiesFinanceLedgerFinanceFundingSettingRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdFundingSettingsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdFundingSettingsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdFundingSettingsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdFundingSettingsAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCovenantsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceCovenantDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCovenantsApiArg = {
  companyId: string;
  asOf?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCovenantsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCovenantsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceCovenantRequest: DomainEntitiesFinanceLedgerCreateFinanceCovenantRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCovenantsOptionsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceCovenantOptionsDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCovenantsOptionsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCovenantsAndIdTestsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCovenantsAndIdTestsApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerConfirmFinanceCovenantRequest: DomainEntitiesFinanceLedgerConfirmFinanceCovenantRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCovenantsAndIdEndApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCovenantsAndIdEndApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerCloseFinanceFacilityRequest: DomainEntitiesFinanceLedgerCloseFinanceFacilityRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceFundingRowDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesApiArg = {
  companyId: string;
  status?: DomainEntitiesFinanceLedgerFinanceFundingStatus;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceFundingRequest: DomainEntitiesFinanceLedgerCreateFinanceFundingRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesOptionsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceFundingOptionsDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesOptionsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceFundingDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdTermsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdTermsApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceFundingTermsRequest: DomainEntitiesFinanceLedgerFinanceFundingTermsRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdTermsTermsIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdTermsTermsIdApproveApiArg =
  {
    companyId: string;
    id: string;
    termsId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdTermsTermsIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdTermsTermsIdRejectApiArg =
  {
    companyId: string;
    id: string;
    termsId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdTermsTermsIdConfirmApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdTermsTermsIdConfirmApiArg =
  {
    companyId: string;
    id: string;
    termsId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceFundingProgressRequest: DomainEntitiesFinanceLedgerFinanceFundingProgressRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdApplyApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdApplyApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceFundingProgressRequest: DomainEntitiesFinanceLedgerFinanceFundingProgressRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdIssueApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdIssueApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceFundingProgressRequest: DomainEntitiesFinanceLedgerFinanceFundingProgressRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdCloseApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdCloseApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerCloseFinanceFundingRequest: DomainEntitiesFinanceLedgerCloseFinanceFundingRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdFeesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdFeesApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceBankFeeRequest: DomainEntitiesFinanceLedgerFinanceBankFeeRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdMarginApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdMarginApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceMarginRequest: DomainEntitiesFinanceLedgerFinanceMarginRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdMarginReturnsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdMarginReturnsApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceMarginRequest: DomainEntitiesFinanceLedgerFinanceMarginRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdCallsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdCallsApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceGuaranteeCallRequest: DomainEntitiesFinanceLedgerFinanceGuaranteeCallRequest;
  };
export type GetApiV1FinanceLedgerCompaniesApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceCompanyDto[];
export type GetApiV1FinanceLedgerCompaniesApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceCompanyRequest: DomainEntitiesFinanceLedgerCreateFinanceCompanyRequest;
};
export type GetApiV1FinanceLedgerCurrenciesApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceOptionDto[];
export type GetApiV1FinanceLedgerCurrenciesApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerPacksApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinancePackDto[];
export type GetApiV1FinanceLedgerPacksApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1FinanceLedgerCompaniesByCompanyIdSettingsApiResponse =
  /** status 200 OK */ string;
export type PutApiV1FinanceLedgerCompaniesByCompanyIdSettingsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerEditFinanceCompanySettingsRequest: DomainEntitiesFinanceLedgerEditFinanceCompanySettingsRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPacksAndKeyApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinancePackChangeDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPacksAndKeyApiArg = {
  companyId: string;
  key: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPacksApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinancePackChangeDto;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPacksApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerApplyFinancePackRequest: DomainEntitiesFinanceLedgerApplyFinancePackRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdReadinessApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceReadinessDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdReadinessApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdMembersApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceMemberDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdMembersApiArg = {
  companyId: string;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1FinanceLedgerCompaniesByCompanyIdMembersApiResponse =
  /** status 200 OK */ number;
export type PutApiV1FinanceLedgerCompaniesByCompanyIdMembersApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerSetFinanceMembersRequest: DomainEntitiesFinanceLedgerSetFinanceMembersRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAccountsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceAccountDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAccountsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAccountsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAccountsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceAccountRequest: DomainEntitiesFinanceLedgerCreateFinanceAccountRequest;
};
export type PutApiV1FinanceLedgerCompaniesByCompanyIdAccountsAndIdApiResponse =
  /** status 200 OK */ string;
export type PutApiV1FinanceLedgerCompaniesByCompanyIdAccountsAndIdApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerEditFinanceAccountRequest: DomainEntitiesFinanceLedgerEditFinanceAccountRequest;
};
export type PutApiV1FinanceLedgerCompaniesByCompanyIdAccountsAndIdRoleApiResponse =
  /** status 200 OK */ string;
export type PutApiV1FinanceLedgerCompaniesByCompanyIdAccountsAndIdRoleApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerSetFinanceAccountRoleRequest: DomainEntitiesFinanceLedgerSetFinanceAccountRoleRequest;
};
export type PutApiV1FinanceLedgerCompaniesByCompanyIdAccountsAndIdCloseApiResponse =
  /** status 200 OK */ string;
export type PutApiV1FinanceLedgerCompaniesByCompanyIdAccountsAndIdCloseApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerCloseFinanceAccountRequest: DomainEntitiesFinanceLedgerCloseFinanceAccountRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdRatesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceRateDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdRatesApiArg = {
  companyId: string;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRatesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRatesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceRateRequest: DomainEntitiesFinanceLedgerCreateFinanceRateRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRatesAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRatesAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRatesAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRatesAndIdRejectApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdEntriesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceEntrySummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdEntriesApiArg = {
  companyId: string;
  status?: DomainEntitiesFinanceLedgerFinanceEntryStatus;
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdEntriesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdEntriesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceEntryRequest: DomainEntitiesFinanceLedgerCreateFinanceEntryRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdEntriesAndIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceEntryDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdEntriesAndIdApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdEntriesAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdEntriesAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdEntriesAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdEntriesAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdEntriesAndIdReverseApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdEntriesAndIdReverseApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerReverseFinanceEntryRequest: DomainEntitiesFinanceLedgerReverseFinanceEntryRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTrialBalanceApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceTrialBalanceDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTrialBalanceApiArg = {
  companyId: string;
  asOf?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLoansApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceFundingRowDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLoansApiArg = {
  companyId: string;
  status?: DomainEntitiesFinanceLedgerFinanceFundingStatus;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLoansApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLoansApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceFundingRequest: DomainEntitiesFinanceLedgerCreateFinanceFundingRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLoansOptionsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceFundingOptionsDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLoansOptionsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceFundingDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdRejectApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdTermsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdTermsApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerFinanceFundingTermsRequest: DomainEntitiesFinanceLedgerFinanceFundingTermsRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdTermsTermsIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdTermsTermsIdApproveApiArg =
  {
    companyId: string;
    id: string;
    termsId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdTermsTermsIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdTermsTermsIdRejectApiArg =
  {
    companyId: string;
    id: string;
    termsId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdCloseApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdCloseApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCloseFinanceFundingRequest: DomainEntitiesFinanceLedgerCloseFinanceFundingRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdFeesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdFeesApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerFinanceBankFeeRequest: DomainEntitiesFinanceLedgerFinanceBankFeeRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdPositionApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceLoanPositionDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdPositionApiArg =
  {
    companyId: string;
    id: string;
    asOf?: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLoansSuppliersApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceNameDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLoansSuppliersApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdDrawingsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdDrawingsApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerDrawFinanceLoanRequest: DomainEntitiesFinanceLedgerDrawFinanceLoanRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdRepaymentsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdRepaymentsApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerRepayFinanceLoanRequest: DomainEntitiesFinanceLedgerRepayFinanceLoanRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdInterestApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdInterestApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerAccrueFinanceInterestRequest: DomainEntitiesFinanceLedgerAccrueFinanceInterestRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLoansMonthEndApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceMonthEndDto;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLoansMonthEndApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerAccrueFinanceInterestRequest: DomainEntitiesFinanceLedgerAccrueFinanceInterestRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPayablesAgeingApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceAgeingDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPayablesAgeingApiArg = {
  companyId: string;
  asOf: string;
  claims?: boolean;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPayablesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceOpenItemDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPayablesApiArg = {
  companyId: string;
  asOf: string;
  partyId?: string;
  unnamed?: boolean;
  settledToo?: boolean;
  page?: number;
  pageSize?: number;
  claims?: boolean;
  matchWith?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPayablesAndIdMatchesApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceItemMatchDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPayablesAndIdMatchesApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdReceivablesAgeingApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceAgeingDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdReceivablesAgeingApiArg = {
  companyId: string;
  asOf: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdReceivablesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceOpenItemDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdReceivablesApiArg = {
  companyId: string;
  asOf: string;
  partyId?: string;
  unnamed?: boolean;
  settledToo?: boolean;
  page?: number;
  pageSize?: number;
  matchWith?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdReceivablesAndIdMatchesApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceItemMatchDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdReceivablesAndIdMatchesApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdMatchesPreviewApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceMatchPreviewDto;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdMatchesPreviewApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerMatchFinanceItemsRequest: DomainEntitiesFinanceLedgerMatchFinanceItemsRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdMatchesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdMatchesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerMatchFinanceItemsRequest: DomainEntitiesFinanceLedgerMatchFinanceItemsRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdMatchesAndIdUndoApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdMatchesAndIdUndoApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerUndoFinanceMatchRequest: DomainEntitiesFinanceLedgerUndoFinanceMatchRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPartiesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinancePartyDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPartiesApiArg = {
  companyId: string;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPartiesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPartiesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinancePartyRequest: DomainEntitiesFinanceLedgerCreateFinancePartyRequest;
};
export type PutApiV1FinanceLedgerCompaniesByCompanyIdPartiesAndIdApiResponse =
  /** status 200 OK */ string;
export type PutApiV1FinanceLedgerCompaniesByCompanyIdPartiesAndIdApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerEditFinancePartyRequest: DomainEntitiesFinanceLedgerEditFinancePartyRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdStatementsProfitAndLossApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceStatementDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdStatementsProfitAndLossApiArg =
  {
    companyId: string;
    from: string;
    to: string;
    compareFrom?: string;
    compareTo?: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdStatementsBalanceSheetApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceStatementDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdStatementsBalanceSheetApiArg =
  {
    companyId: string;
    asOf: string;
    compareAsOf?: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdStatementsExportApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceStatementExportDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdStatementsExportApiArg = {
  companyId: string;
  kind: DomainEntitiesFinanceLedgerFinanceStatementKind;
  to: string;
  from?: string;
  compareFrom?: string;
  compareTo?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAccountsAndIdMovementsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceAccountMovementsDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAccountsAndIdMovementsApiArg =
  {
    companyId: string;
    id: string;
    to: string;
    from?: string;
    page?: number;
    pageSize?: number;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdStockValueApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceStockValueDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdStockValueApiArg = {
  companyId: string;
  asOf: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdStockValueBatchesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceStockBatchDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdStockValueBatchesApiArg = {
  companyId: string;
  asOf: string;
  place?: DomainEntitiesFinanceLedgerFinanceAccountRole;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdStockValueBatchesAndIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceBatchCostDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdStockValueBatchesAndIdApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdStockValueBatchesAndIdHistoryApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceStockMoveDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdStockValueBatchesAndIdHistoryApiArg =
  {
    companyId: string;
    id: string;
    page?: number;
    pageSize?: number;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdProductionRatesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceProductionRateDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdProductionRatesApiArg = {
  companyId: string;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdProductionRatesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdProductionRatesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceProductionRateRequest: DomainEntitiesFinanceLedgerCreateFinanceProductionRateRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdProductionRatesAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdProductionRatesAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdProductionRatesAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdProductionRatesAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceFundingRowDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsApiArg = {
  companyId: string;
  status?: DomainEntitiesFinanceLedgerFinanceFundingStatus;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceFundingRequest: DomainEntitiesFinanceLedgerCreateFinanceFundingRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsOptionsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceFundingOptionsDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsOptionsApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceFundingDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdTermsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdTermsApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceFundingTermsRequest: DomainEntitiesFinanceLedgerFinanceFundingTermsRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdTermsTermsIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdTermsTermsIdApproveApiArg =
  {
    companyId: string;
    id: string;
    termsId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdTermsTermsIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdTermsTermsIdRejectApiArg =
  {
    companyId: string;
    id: string;
    termsId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdTermsTermsIdConfirmApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdTermsTermsIdConfirmApiArg =
  {
    companyId: string;
    id: string;
    termsId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceFundingProgressRequest: DomainEntitiesFinanceLedgerFinanceFundingProgressRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdApplyApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdApplyApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceFundingProgressRequest: DomainEntitiesFinanceLedgerFinanceFundingProgressRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdIssueApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdIssueApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceFundingProgressRequest: DomainEntitiesFinanceLedgerFinanceFundingProgressRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdCloseApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdCloseApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerCloseFinanceFundingRequest: DomainEntitiesFinanceLedgerCloseFinanceFundingRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdFeesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdFeesApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceBankFeeRequest: DomainEntitiesFinanceLedgerFinanceBankFeeRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdMarginApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdMarginApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceMarginRequest: DomainEntitiesFinanceLedgerFinanceMarginRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdMarginReturnsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdMarginReturnsApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceMarginRequest: DomainEntitiesFinanceLedgerFinanceMarginRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsOrdersApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceFundingSourceDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsOrdersApiArg =
  {
    companyId: string;
    searchQuery?: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdShipmentsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceFundingSourceDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdShipmentsApiArg =
  {
    companyId: string;
    id: string;
    searchQuery?: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerReceiveFinanceDocumentsRequest: DomainEntitiesFinanceLedgerReceiveFinanceDocumentsRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsDocumentsIdAcceptApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsDocumentsIdAcceptApiArg =
  {
    companyId: string;
    id: string;
    documentsId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerAnswerFinanceDocumentsRequest: DomainEntitiesFinanceLedgerAnswerFinanceDocumentsRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsDocumentsIdAcceptDifferencesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsDocumentsIdAcceptDifferencesApiArg =
  {
    companyId: string;
    id: string;
    documentsId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerAnswerFinanceDocumentsRequest: DomainEntitiesFinanceLedgerAnswerFinanceDocumentsRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsDocumentsIdRefuseApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsDocumentsIdRefuseApiArg =
  {
    companyId: string;
    id: string;
    documentsId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerAnswerFinanceDocumentsRequest: DomainEntitiesFinanceLedgerAnswerFinanceDocumentsRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsDocumentsIdPaymentsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsDocumentsIdPaymentsApiArg =
  {
    companyId: string;
    id: string;
    documentsId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerPayFinanceDocumentsRequest: DomainEntitiesFinanceLedgerPayFinanceDocumentsRequest;
  };
export type DomainEntitiesFinanceLedgerFinanceOptionDto = {
  id?: string;
  name?: string | null;
  symbol?: string | null;
};
export type DomainEntitiesFinanceLedgerFinancePeriodStatus = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceClosePeriodDto = {
  id?: string;
  number?: number;
  startDate?: string;
  endDate?: string;
  status?: DomainEntitiesFinanceLedgerFinancePeriodStatus;
  closedBy?: string | null;
  closedAt?: string | null;
  isNextToClose?: boolean;
  isLastClosed?: boolean;
  reopeningWaits?: boolean;
};
export type DomainEntitiesFinanceLedgerFinanceEntryStatus = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceEntryLinkDto = {
  id?: string;
  number?: number | null;
  status?: DomainEntitiesFinanceLedgerFinanceEntryStatus;
};
export type DomainEntitiesFinanceLedgerFinanceCloseYearDto = {
  year?: number;
  startDate?: string;
  endDate?: string;
  months?: DomainEntitiesFinanceLedgerFinanceClosePeriodDto[] | null;
  profit?: number;
  profitToMove?: number;
  moved?: boolean;
  transfer?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto;
};
export type DomainEntitiesFinanceLedgerFinanceCloseOverviewDto = {
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  years?: DomainEntitiesFinanceLedgerFinanceCloseYearDto[] | null;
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
export type DomainEntitiesFinanceLedgerFinanceCloseState = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceCloseResult = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceCloseTaskDto = {
  key?: string | null;
  name?: string | null;
  detail?: string | null;
  state?: DomainEntitiesFinanceLedgerFinanceCloseState;
  page?: string | null;
  canSign?: boolean;
  seen?: string | null;
  outdated?: boolean;
  result?: DomainEntitiesFinanceLedgerFinanceCloseResult;
  evidence?: string | null;
  signedBy?: string | null;
  signedAt?: string | null;
};
export type DomainEntitiesFinanceLedgerFinancePeriodClosingDto = {
  closedBy?: string | null;
  closedAt?: string;
};
export type DomainEntitiesFinanceLedgerFinanceDecision = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinancePeriodReopeningDto = {
  id?: string;
  reason?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
  decidedBy?: string | null;
  decidedAt?: string | null;
  decisionReason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceCloseMonthDto = {
  id?: string;
  year?: number;
  number?: number;
  startDate?: string;
  endDate?: string;
  status?: DomainEntitiesFinanceLedgerFinancePeriodStatus;
  isLastClosed?: boolean;
  tasks?: DomainEntitiesFinanceLedgerFinanceCloseTaskDto[] | null;
  ready?: boolean;
  signedByMe?: boolean;
  lateFacts?: number;
  closings?: DomainEntitiesFinanceLedgerFinancePeriodClosingDto[] | null;
  reopenings?: DomainEntitiesFinanceLedgerFinancePeriodReopeningDto[] | null;
};
export type DomainEntitiesFinanceLedgerSignFinanceCloseTaskRequest = {
  task?: string | null;
  result?: DomainEntitiesFinanceLedgerFinanceCloseResult;
  evidence?: string | null;
  seen?: string | null;
};
export type DomainEntitiesFinanceLedgerReopenFinancePeriodRequest = {
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceDecisionRequest = {
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceRevaluationLineDto = {
  accountId?: string;
  number?: string | null;
  name?: string | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  currencyAmount?: number;
  ledger?: number;
  rate?: number | null;
  rateDate?: string | null;
  rateBase?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  rateQuote?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  value?: number | null;
  difference?: number | null;
};
export type DomainEntitiesFinanceLedgerFinanceRevaluationDto = {
  asOf?: string;
  takenBackOn?: string;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  lines?: DomainEntitiesFinanceLedgerFinanceRevaluationLineDto[] | null;
  needed?: number;
  posted?: number;
  toPost?: number;
  outstanding?: boolean;
  refusal?: string | null;
};
export type DomainEntitiesFinanceLedgerPostFinanceRevaluationRequest = {
  requestId?: string;
  toPost?: number;
};
export type DomainEntitiesFinanceLedgerFinanceEventType =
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
  | 30
  | 90
  | 91
  | 92
  | 93
  | 94
  | 95
  | 96
  | 98
  | 99;
export type DomainEntitiesFinanceLedgerFinanceEventStatus = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceEventDto = {
  id?: string;
  type?: DomainEntitiesFinanceLedgerFinanceEventType;
  date?: string;
  reference?: string | null;
  description?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceEventStatus;
  attempts?: number;
  nextAttemptAt?: string;
  waitReason?: string | null;
  createdBy?: string | null;
  createdAt?: string;
  dismissedBy?: string | null;
  dismissReason?: string | null;
  entry?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceEventDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceEventDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceEventTypeDto = {
  type?: DomainEntitiesFinanceLedgerFinanceEventType;
  amounts?: string[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceSide = 0 | 1;
export type DomainEntitiesFinanceLedgerFinanceAccountRole =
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
  | 25
  | 26
  | 27
  | 28
  | 29
  | 65
  | 66
  | 67
  | 68
  | 69
  | 70
  | 71
  | 72
  | 73
  | 74;
export type DomainEntitiesFinanceLedgerFinancePostingRuleLine = {
  side?: DomainEntitiesFinanceLedgerFinanceSide;
  role?: DomainEntitiesFinanceLedgerFinanceAccountRole;
  amount?: string | null;
};
export type DomainEntitiesFinanceLedgerFinancePostingRuleDto = {
  id?: string;
  type?: DomainEntitiesFinanceLedgerFinanceEventType;
  version?: number;
  fromDate?: string;
  lines?: DomainEntitiesFinanceLedgerFinancePostingRuleLine[] | null;
  differenceRole?: DomainEntitiesFinanceLedgerFinanceAccountRole;
  pack?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  decidedBy?: string | null;
  decisionReason?: string | null;
};
export type DomainEntitiesFinanceLedgerCreateFinancePostingRuleRequest = {
  type?: DomainEntitiesFinanceLedgerFinanceEventType;
  fromDate?: string;
  lines?: DomainEntitiesFinanceLedgerFinancePostingRuleLine[] | null;
  differenceRole?: DomainEntitiesFinanceLedgerFinanceAccountRole;
};
export type DomainEntitiesFinanceLedgerLoadFinanceSampleRequest = {
  otherCurrencyId?: string;
};
export type DomainEntitiesFinanceLedgerFinanceFacilityLimitDto = {
  id?: string;
  version?: number;
  fromDate?: string;
  limit?: number;
  expiresOn?: string;
  reason?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  decidedBy?: string | null;
  decisionReason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceFundingKind = 0 | 1 | 2 | 3 | 4;
export type DomainEntitiesFinanceLedgerFinanceFacilityUseDto = {
  fundingId?: string;
  kind?: DomainEntitiesFinanceLedgerFinanceFundingKind;
  number?: string | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  used?: number;
  reserved?: number;
};
export type DomainEntitiesFinanceLedgerFinanceFacilityDto = {
  id?: string;
  name?: string | null;
  reference?: string | null;
  bank?: string | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  security?: string | null;
  warnAtPercent?: number;
  closedOn?: string | null;
  limit?: number | null;
  expiresOn?: string | null;
  used?: number | null;
  reserved?: number | null;
  available?: number | null;
  rateMissing?: string | null;
  warn?: boolean;
  limits?: DomainEntitiesFinanceLedgerFinanceFacilityLimitDto[] | null;
  uses?: DomainEntitiesFinanceLedgerFinanceFacilityUseDto[] | null;
};
export type DomainEntitiesFinanceLedgerCreateFinanceFacilityRequest = {
  requestId?: string;
  name?: string | null;
  reference?: string | null;
  bankId?: string;
  currencyId?: string;
  limit?: number;
  fromDate?: string;
  expiresOn?: string;
  warnAtPercent?: number;
  security?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceNameDto = {
  id?: string;
  name?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceFundingFacilityOptionDto = {
  id?: string;
  name?: string | null;
  bankId?: string;
  currencyId?: string;
};
export type DomainEntitiesFinanceLedgerFinanceFundingCreditOptionDto = {
  id?: string;
  number?: string | null;
  currencyId?: string;
};
export type DomainEntitiesFinanceLedgerFinanceFundingOptionsDto = {
  names?: DomainEntitiesFinanceLedgerFinanceNameDto[] | null;
  currencies?: DomainEntitiesFinanceLedgerFinanceOptionDto[] | null;
  facilities?:
    DomainEntitiesFinanceLedgerFinanceFundingFacilityOptionDto[] | null;
  credits?: DomainEntitiesFinanceLedgerFinanceFundingCreditOptionDto[] | null;
};
export type DomainEntitiesFinanceLedgerChangeFinanceFacilityLimitRequest = {
  fromDate?: string;
  limit?: number;
  expiresOn?: string;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerCloseFinanceFacilityRequest = {
  date?: string;
};
export type DomainEntitiesFinanceLedgerFinanceFeeUse = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceBankFeeRequest = {
  requestId?: string;
  date?: string;
  reference?: string | null;
  note?: string | null;
  bankCurrencyId?: string | null;
  bankAmount?: number | null;
  confirmRate?: boolean;
  amount?: number;
  use?: DomainEntitiesFinanceLedgerFinanceFeeUse;
};
export type DomainEntitiesFinanceLedgerFinanceFundingPaymentKind =
  0 | 1 | 2 | 3 | 4;
export type DomainEntitiesFinanceLedgerFinanceFundingPartDto = {
  name?: string | null;
  amount?: number;
};
export type DomainEntitiesFinanceLedgerFinanceFundingPaymentDto = {
  id?: string;
  kind?: DomainEntitiesFinanceLedgerFinanceFundingPaymentKind;
  fundingId?: string | null;
  fundingKind?: DomainEntitiesFinanceLedgerFinanceFundingKind;
  facilityId?: string | null;
  documentsId?: string | null;
  for?: string | null;
  bank?: string | null;
  date?: string;
  amount?: number;
  currency?: string | null;
  bankAmount?: number | null;
  bankCurrency?: string | null;
  reference?: string | null;
  note?: string | null;
  parts?: DomainEntitiesFinanceLedgerFinanceFundingPartDto[] | null;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
  decidedBy?: string | null;
  decisionReason?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceFundingPaymentDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceFundingPaymentDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceDueKind =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export type DomainEntitiesFinanceLedgerFinanceDueDto = {
  kind?: DomainEntitiesFinanceLedgerFinanceDueKind;
  dueOn?: string;
  late?: boolean;
  name?: string | null;
  with?: string | null;
  amount?: number | null;
  currency?: string | null;
  recordId?: string;
  recordKind?: DomainEntitiesFinanceLedgerFinanceFundingKind;
};
export type DomainEntitiesFinanceLedgerFinanceFundingProofRowDto = {
  role?: DomainEntitiesFinanceLedgerFinanceAccountRole;
  account?: string | null;
  register?: number;
  byHand?: number;
  ledger?: number;
};
export type DomainEntitiesFinanceLedgerFinanceFundingProofDto = {
  asOf?: string;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  agrees?: boolean;
  rows?: DomainEntitiesFinanceLedgerFinanceFundingProofRowDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceFundingSettingDto = {
  dueSoonDays?: number;
  interestCheckPercent?: number;
  rateCheckPercent?: number;
  reason?: string | null;
  id?: string;
  version?: number;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
  decidedBy?: string | null;
  decidedAt?: string | null;
  decisionReason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceFundingSettingsDto = {
  dueSoonDays?: number;
  interestCheckPercent?: number;
  rateCheckPercent?: number;
  versions?: DomainEntitiesFinanceLedgerFinanceFundingSettingDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceFundingSettingRequest = {
  dueSoonDays?: number;
  interestCheckPercent?: number;
  rateCheckPercent?: number;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceCovenantMeasure =
  0 | 1 | 2 | 3 | 4;
export type DomainEntitiesFinanceLedgerFinanceCovenantState = 0 | 1 | 2 | 3;
export type DomainEntitiesFinanceLedgerFinanceCovenantTestDto = {
  testedOn?: string;
  value?: number | null;
  limit?: number;
  met?: boolean;
  note?: string | null;
  confirmedBy?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceCovenantDto = {
  id?: string;
  name?: string | null;
  for?: string | null;
  measure?: DomainEntitiesFinanceLedgerFinanceCovenantMeasure;
  atLeast?: boolean;
  limit?: number;
  warnWithinPercent?: number;
  value?: number | null;
  state?: DomainEntitiesFinanceLedgerFinanceCovenantState;
  nextTestOn?: string | null;
  owner?: string | null;
  endedOn?: string | null;
  tests?: DomainEntitiesFinanceLedgerFinanceCovenantTestDto[] | null;
};
export type DomainEntitiesFinanceLedgerCreateFinanceCovenantRequest = {
  requestId?: string;
  name?: string | null;
  facilityId?: string | null;
  fundingId?: string | null;
  measure?: DomainEntitiesFinanceLedgerFinanceCovenantMeasure;
  atLeast?: boolean;
  limit?: number;
  warnWithinPercent?: number;
  firstTestOn?: string;
  everyMonths?: number;
  ownerId?: string;
};
export type DomainEntitiesFinanceLedgerFinanceCovenantOptionsDto = {
  people?: DomainEntitiesFinanceLedgerFinanceNameDto[] | null;
  facilities?: DomainEntitiesFinanceLedgerFinanceNameDto[] | null;
  loans?: DomainEntitiesFinanceLedgerFinanceNameDto[] | null;
};
export type DomainEntitiesFinanceLedgerConfirmFinanceCovenantRequest = {
  testedOn?: string;
  note?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceFundingStatus =
  0 | 1 | 2 | 3 | 4 | 5 | 6;
export type DomainEntitiesFinanceLedgerFinanceFundingRowDto = {
  id?: string;
  kind?: DomainEntitiesFinanceLedgerFinanceFundingKind;
  number?: string | null;
  purpose?: string | null;
  bank?: string | null;
  beneficiary?: string | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  amount?: number;
  open?: number;
  startDate?: string;
  endDate?: string;
  status?: DomainEntitiesFinanceLedgerFinanceFundingStatus;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceFundingRowDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceFundingRowDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceDayBasis = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceRepaymentPlan = 0 | 1 | 2 | 3;
export type DomainEntitiesFinanceLedgerFinanceGuaranteeType =
  0 | 1 | 2 | 3 | 4 | 5 | 6;
export type DomainEntitiesFinanceLedgerFinanceInstalment = {
  dueOn?: string;
  principal?: number;
};
export type DomainEntitiesFinanceLedgerFinanceFundingTermsRequest = {
  fromDate?: string | null;
  amount?: number;
  endDate?: string;
  rate?: number;
  referenceRate?: string | null;
  instalments?: DomainEntitiesFinanceLedgerFinanceInstalment[] | null;
  onDemand?: boolean;
  tolerancePercent?: number;
  latestShipmentOn?: string | null;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerCreateFinanceFundingRequest = {
  requestId?: string;
  kind?: DomainEntitiesFinanceLedgerFinanceFundingKind;
  number?: string | null;
  bankReference?: string | null;
  purpose?: string | null;
  facilityId?: string | null;
  bankId?: string | null;
  beneficiaryId?: string | null;
  currencyId?: string;
  startDate?: string;
  security?: string | null;
  relatedParty?: boolean;
  variable?: boolean;
  revolving?: boolean;
  dayBasis?: DomainEntitiesFinanceLedgerFinanceDayBasis;
  plan?: DomainEntitiesFinanceLedgerFinanceRepaymentPlan;
  repayEveryMonths?: number;
  interestEveryMonths?: number;
  firstRepaymentOn?: string | null;
  paysId?: string | null;
  deferredDays?: number;
  marginPercent?: number;
  replyDays?: number;
  papers?: string[] | null;
  guarantee?: DomainEntitiesFinanceLedgerFinanceGuaranteeType;
  purchaseOrderIds?: string[] | null;
  terms?: DomainEntitiesFinanceLedgerFinanceFundingTermsRequest;
};
export type DomainEntitiesFinanceLedgerFinanceFundingLinkDto = {
  id?: string;
  number?: string | null;
  kind?: DomainEntitiesFinanceLedgerFinanceFundingKind;
  status?: DomainEntitiesFinanceLedgerFinanceFundingStatus;
  available?: number;
};
export type DomainEntitiesFinanceLedgerFinanceFundingTermsDto = {
  id?: string;
  version?: number;
  fromDate?: string;
  amount?: number;
  endDate?: string;
  rate?: number;
  referenceRate?: string | null;
  instalments?: DomainEntitiesFinanceLedgerFinanceInstalment[] | null;
  onDemand?: boolean;
  tolerancePercent?: number;
  latestShipmentOn?: string | null;
  reason?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  waitsForBank?: boolean;
  confirmedOn?: string | null;
  confirmationReference?: string | null;
  createdById?: string;
  createdBy?: string | null;
  decidedBy?: string | null;
  decisionReason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceFundingBalanceDto = {
  role?: DomainEntitiesFinanceLedgerFinanceAccountRole;
  amount?: number;
  ledger?: number;
};
export type DomainEntitiesFinanceLedgerFinanceLoanScheduleRowDto = {
  dueOn?: string;
  principal?: number;
  interest?: number;
  left?: number;
};
export type DomainEntitiesFinanceLedgerFinanceFundingStepKind =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type DomainEntitiesFinanceLedgerFinanceFundingStepDto = {
  id?: string;
  kind?: DomainEntitiesFinanceLedgerFinanceFundingStepKind;
  date?: string;
  amount?: number;
  interestFrom?: string | null;
  interestTo?: string | null;
  reference?: string | null;
  note?: string | null;
  undone?: boolean;
  undoes?: boolean;
  createdBy?: string | null;
  entryId?: string;
  entryNumber?: number | null;
};
export type DomainEntitiesFinanceLedgerFinanceShipmentLinkDto = {
  id?: string;
  code?: string | null;
  invoice?: string | null;
  atPortOn?: string | null;
  clearedOn?: string | null;
  arrivedOn?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceDocumentsStatus = 0 | 1 | 2 | 3;
export type DomainEntitiesFinanceLedgerFinanceFundingDocumentsDto = {
  id?: string;
  reference?: string | null;
  receivedOn?: string;
  replyBy?: string;
  amount?: number;
  differences?: string[] | null;
  shipment?: DomainEntitiesFinanceLedgerFinanceShipmentLinkDto;
  status?: DomainEntitiesFinanceLedgerFinanceDocumentsStatus;
  answeredOn?: string | null;
  dueOn?: string | null;
  answerReason?: string | null;
  createdById?: string;
  createdBy?: string | null;
  answeredBy?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceFundingOrderDto = {
  purchaseOrderId?: string;
  code?: string | null;
  supplier?: string | null;
  total?: number;
  currency?: string | null;
  changes?: string[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceFundingDto = {
  id?: string;
  kind?: DomainEntitiesFinanceLedgerFinanceFundingKind;
  number?: string | null;
  purpose?: string | null;
  bank?: string | null;
  beneficiary?: string | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  amount?: number;
  open?: number;
  startDate?: string;
  endDate?: string;
  status?: DomainEntitiesFinanceLedgerFinanceFundingStatus;
  bankReference?: string | null;
  facilityId?: string | null;
  facility?: string | null;
  security?: string | null;
  relatedParty?: boolean;
  variable?: boolean;
  revolving?: boolean;
  dayBasis?: DomainEntitiesFinanceLedgerFinanceDayBasis;
  plan?: DomainEntitiesFinanceLedgerFinanceRepaymentPlan;
  repayEveryMonths?: number;
  interestEveryMonths?: number;
  pays?: DomainEntitiesFinanceLedgerFinanceFundingLinkDto;
  paidBy?: DomainEntitiesFinanceLedgerFinanceFundingLinkDto[] | null;
  deferredDays?: number;
  marginPercent?: number;
  papers?: string[] | null;
  guarantee?: DomainEntitiesFinanceLedgerFinanceGuaranteeType;
  appliedOn?: string | null;
  issuedOn?: string | null;
  closedOn?: string | null;
  closingEvidence?: string | null;
  createdById?: string;
  createdBy?: string | null;
  decidedBy?: string | null;
  decisionReason?: string | null;
  current?: DomainEntitiesFinanceLedgerFinanceFundingTermsDto;
  terms?: DomainEntitiesFinanceLedgerFinanceFundingTermsDto[] | null;
  ledgerCurrency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  balances?: DomainEntitiesFinanceLedgerFinanceFundingBalanceDto[] | null;
  interestThrough?: string | null;
  schedule?: DomainEntitiesFinanceLedgerFinanceLoanScheduleRowDto[] | null;
  steps?: DomainEntitiesFinanceLedgerFinanceFundingStepDto[] | null;
  payments?: DomainEntitiesFinanceLedgerFinanceFundingPaymentDto[] | null;
  currencies?: DomainEntitiesFinanceLedgerFinanceOptionDto[] | null;
  documents?: DomainEntitiesFinanceLedgerFinanceFundingDocumentsDto[] | null;
  orders?: DomainEntitiesFinanceLedgerFinanceFundingOrderDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceFundingProgressRequest = {
  date?: string;
  reference?: string | null;
};
export type DomainEntitiesFinanceLedgerCloseFinanceFundingRequest = {
  date?: string;
  evidence?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceMarginRequest = {
  requestId?: string;
  date?: string;
  reference?: string | null;
  note?: string | null;
  bankCurrencyId?: string | null;
  bankAmount?: number | null;
  confirmRate?: boolean;
  amount?: number;
};
export type DomainEntitiesFinanceLedgerFinanceGuaranteeCallRequest = {
  requestId?: string;
  date?: string;
  reference?: string | null;
  note?: string | null;
  bankCurrencyId?: string | null;
  bankAmount?: number | null;
  confirmRate?: boolean;
  amount?: number;
  fromMargin?: number;
};
export type DomainEntitiesFinanceLedgerFinanceCompanyKind = 0 | 1;
export type DomainEntitiesFinanceLedgerFinanceStockCostMethod = 0 | 1;
export type DomainEntitiesFinanceLedgerFinancePeriodDto = {
  id?: string;
  year?: number;
  number?: number;
  startDate?: string;
  endDate?: string;
  status?: DomainEntitiesFinanceLedgerFinancePeriodStatus;
};
export type DomainEntitiesFinanceLedgerFinanceCompanyDto = {
  id?: string;
  legalName?: string | null;
  kind?: DomainEntitiesFinanceLedgerFinanceCompanyKind;
  ledgerCurrency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  ledgerDecimals?: number;
  rateMaxAgeDays?: number;
  stockCostMethod?: DomainEntitiesFinanceLedgerFinanceStockCostMethod;
  stockCostMethodFixed?: boolean;
  address?: string | null;
  taxNumber?: string | null;
  invoiceCurrency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  taxCurrency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  countryPack?: string | null;
  countryPackVersion?: number | null;
  industryPack?: string | null;
  industryPackVersion?: number | null;
  version?: number;
  firstDate?: string;
  lastDate?: string;
  periods?: DomainEntitiesFinanceLedgerFinancePeriodDto[] | null;
};
export type DomainEntitiesFinanceLedgerCreateFinanceCompanyRequest = {
  legalName?: string | null;
  ledgerCurrencyId?: string;
  kind?: DomainEntitiesFinanceLedgerFinanceCompanyKind;
  yearStart?: string;
  countryPack?: string | null;
  industryPack?: string | null;
};
export type DomainEntitiesFinanceLedgerFinancePackKind = 0 | 1;
export type DomainEntitiesFinanceLedgerFinanceAccountType = 0 | 1 | 2 | 3 | 4;
export type DomainEntitiesFinanceLedgerFinanceStatementGroup =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;
export type DomainEntitiesFinanceLedgerFinancePackAccountDto = {
  number?: string | null;
  name?: string | null;
  type?: DomainEntitiesFinanceLedgerFinanceAccountType;
  role?: DomainEntitiesFinanceLedgerFinanceAccountRole;
  group?: DomainEntitiesFinanceLedgerFinanceStatementGroup;
};
export type DomainEntitiesFinanceLedgerFinancePackRuleDto = {
  type?: DomainEntitiesFinanceLedgerFinanceEventType;
  difference?: DomainEntitiesFinanceLedgerFinanceAccountRole;
  lines?: DomainEntitiesFinanceLedgerFinancePostingRuleLine[] | null;
};
export type DomainEntitiesFinanceLedgerFinancePackDto = {
  key?: string | null;
  version?: number;
  kind?: DomainEntitiesFinanceLedgerFinancePackKind;
  name?: string | null;
  description?: string | null;
  notes?: string[] | null;
  sources?: string[] | null;
  reviewedBy?: string | null;
  accounts?: DomainEntitiesFinanceLedgerFinancePackAccountDto[] | null;
  rules?: DomainEntitiesFinanceLedgerFinancePackRuleDto[] | null;
};
export type DomainEntitiesFinanceLedgerEditFinanceCompanySettingsRequest = {
  legalName?: string | null;
  address?: string | null;
  taxNumber?: string | null;
  invoiceCurrencyId?: string | null;
  taxCurrencyId?: string | null;
  rateMaxAgeDays?: number;
  stockCostMethod?: DomainEntitiesFinanceLedgerFinanceStockCostMethod;
  version?: number;
};
export type DomainEntitiesFinanceLedgerFinancePackSkippedDto = {
  number?: string | null;
  name?: string | null;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinancePackChangeDto = {
  added?: DomainEntitiesFinanceLedgerFinancePackAccountDto[] | null;
  skipped?: DomainEntitiesFinanceLedgerFinancePackSkippedDto[] | null;
  rulesAdded?: DomainEntitiesFinanceLedgerFinanceEventType[] | null;
  rulesUpdated?: DomainEntitiesFinanceLedgerFinanceEventType[] | null;
  grouped?: DomainEntitiesFinanceLedgerFinancePackAccountDto[] | null;
};
export type DomainEntitiesFinanceLedgerApplyFinancePackRequest = {
  key?: string | null;
  packVersion?: number;
  version?: number;
};
export type DomainEntitiesFinanceLedgerFinanceCheckCode =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 34 | 35;
export type DomainEntitiesFinanceLedgerFinanceCheckState = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceCheckDto = {
  code?: DomainEntitiesFinanceLedgerFinanceCheckCode;
  state?: DomainEntitiesFinanceLedgerFinanceCheckState;
  detail?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceReadinessDto = {
  ready?: boolean;
  checks?: DomainEntitiesFinanceLedgerFinanceCheckDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceMemberDto = {
  userId?: string;
  name?: string | null;
  isMember?: boolean;
};
export type DomainEntitiesFinanceLedgerSetFinanceMembersRequest = {
  userIds?: string[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceAccountDto = {
  id?: string;
  number?: string | null;
  name?: string | null;
  type?: DomainEntitiesFinanceLedgerFinanceAccountType;
  role?: DomainEntitiesFinanceLedgerFinanceAccountRole;
  group?: DomainEntitiesFinanceLedgerFinanceStatementGroup;
  control?: DomainEntitiesFinanceLedgerFinanceAccountRole;
  isClosed?: boolean;
  version?: number;
};
export type DomainEntitiesFinanceLedgerCreateFinanceAccountRequest = {
  number?: string | null;
  name?: string | null;
  type?: DomainEntitiesFinanceLedgerFinanceAccountType;
  group?: DomainEntitiesFinanceLedgerFinanceStatementGroup;
};
export type DomainEntitiesFinanceLedgerEditFinanceAccountRequest = {
  name?: string | null;
  group?: DomainEntitiesFinanceLedgerFinanceStatementGroup;
  version?: number;
};
export type DomainEntitiesFinanceLedgerSetFinanceAccountRoleRequest = {
  role?: DomainEntitiesFinanceLedgerFinanceAccountRole;
  version?: number;
};
export type DomainEntitiesFinanceLedgerCloseFinanceAccountRequest = {
  version?: number;
};
export type DomainEntitiesFinanceLedgerFinanceRateDto = {
  id?: string;
  baseCurrency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  quoteCurrency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  rate?: number;
  date?: string;
  source?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  decidedBy?: string | null;
  decisionReason?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceRateDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceRateDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerCreateFinanceRateRequest = {
  baseCurrencyId?: string;
  quoteCurrencyId?: string;
  rate?: number;
  date?: string;
  source?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceEntrySummaryDto = {
  id?: string;
  number?: number | null;
  date?: string;
  reason?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceEntryStatus;
  total?: number;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceEntrySummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceEntrySummaryDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerCreateFinanceEntryLineRequest = {
  accountId?: string;
  side?: DomainEntitiesFinanceLedgerFinanceSide;
  currencyId?: string;
  amount?: number;
  note?: string | null;
  partyId?: string | null;
  document?: string | null;
  dueDate?: string | null;
};
export type DomainEntitiesFinanceLedgerCreateFinanceEntryRequest = {
  requestId?: string;
  date?: string;
  reason?: string | null;
  lines?: DomainEntitiesFinanceLedgerCreateFinanceEntryLineRequest[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceEntrySourceDto = {
  type?: DomainEntitiesFinanceLedgerFinanceEventType;
  reference?: string | null;
  ruleVersion?: number;
};
export type DomainEntitiesFinanceLedgerFinanceEntryLineDto = {
  id?: string;
  accountId?: string;
  accountNumber?: string | null;
  accountName?: string | null;
  debit?: number;
  credit?: number;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  currencyAmount?: number;
  rate?: number | null;
  rateDate?: string | null;
  note?: string | null;
  party?: string | null;
  document?: string | null;
  dueDate?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceCostPart = 0 | 1 | 2 | 3 | 4 | 5;
export type DomainEntitiesFinanceLedgerFinanceStockMoveDto = {
  id?: string;
  date?: string;
  entry?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto;
  source?: DomainEntitiesFinanceLedgerFinanceEventType;
  reference?: string | null;
  batchId?: string;
  batch?: string | null;
  item?: string | null;
  unit?: string | null;
  place?: DomainEntitiesFinanceLedgerFinanceAccountRole;
  quantity?: number;
  value?: number;
  actualCost?: number;
  part?: DomainEntitiesFinanceLedgerFinanceCostPart;
  from?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceEntryDto = {
  id?: string;
  number?: number | null;
  date?: string;
  reason?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceEntryStatus;
  total?: number;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
  decidedBy?: string | null;
  decidedAt?: string | null;
  decisionReason?: string | null;
  reverses?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto;
  reversedBy?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto;
  source?: DomainEntitiesFinanceLedgerFinanceEntrySourceDto;
  lines?: DomainEntitiesFinanceLedgerFinanceEntryLineDto[] | null;
  stock?: DomainEntitiesFinanceLedgerFinanceStockMoveDto[] | null;
};
export type DomainEntitiesFinanceLedgerReverseFinanceEntryRequest = {
  requestId?: string;
  date?: string;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceTrialBalanceLineDto = {
  accountId?: string;
  number?: string | null;
  name?: string | null;
  type?: DomainEntitiesFinanceLedgerFinanceAccountType;
  debit?: number;
  credit?: number;
};
export type DomainEntitiesFinanceLedgerFinanceTrialBalanceDto = {
  asOf?: string;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  lines?: DomainEntitiesFinanceLedgerFinanceTrialBalanceLineDto[] | null;
  totalDebit?: number;
  totalCredit?: number;
};
export type DomainEntitiesFinanceLedgerFinanceLoanPositionDto = {
  principal?: number;
  due?: number;
  interest?: number;
  feesLeft?: number;
};
export type DomainEntitiesFinanceLedgerDrawFinanceLoanRequest = {
  requestId?: string;
  date?: string;
  reference?: string | null;
  note?: string | null;
  bankCurrencyId?: string | null;
  bankAmount?: number | null;
  confirmRate?: boolean;
  amount?: number;
  feeKept?: number;
  spreadFee?: boolean;
  supplierId?: string | null;
};
export type DomainEntitiesFinanceLedgerRepayFinanceLoanRequest = {
  requestId?: string;
  date?: string;
  reference?: string | null;
  note?: string | null;
  bankCurrencyId?: string | null;
  bankAmount?: number | null;
  confirmRate?: boolean;
  principal?: number;
  interest?: number;
  charge?: number;
  early?: boolean;
  closes?: boolean;
  confirmInterest?: boolean;
};
export type DomainEntitiesFinanceLedgerAccrueFinanceInterestRequest = {
  through?: string;
};
export type DomainEntitiesFinanceLedgerFinanceMonthEndDto = {
  interest?: number;
  split?: number;
};
export type DomainEntitiesFinanceLedgerFinanceItemArea = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceAgeingRowDto = {
  notDue?: number;
  days1To30?: number;
  days31To60?: number;
  days61To90?: number;
  over90?: number;
  unmatched?: number;
  total?: number;
  partyId?: string | null;
  name?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceAgeingAmountsDto = {
  notDue?: number;
  days1To30?: number;
  days31To60?: number;
  days61To90?: number;
  over90?: number;
  unmatched?: number;
  total?: number;
};
export type DomainEntitiesFinanceLedgerFinanceAgeingControlDto = {
  accountId?: string;
  number?: string | null;
  name?: string | null;
  items?: number;
  ledger?: number;
};
export type DomainEntitiesFinanceLedgerFinanceAgeingDto = {
  area?: DomainEntitiesFinanceLedgerFinanceItemArea;
  asOf?: string;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  rows?: DomainEntitiesFinanceLedgerFinanceAgeingRowDto[] | null;
  total?: DomainEntitiesFinanceLedgerFinanceAgeingAmountsDto;
  controls?: DomainEntitiesFinanceLedgerFinanceAgeingControlDto[] | null;
  agrees?: boolean;
};
export type DomainEntitiesFinanceLedgerFinanceOpenItemDto = {
  id?: string;
  entryId?: string;
  entryNumber?: number;
  accountId?: string;
  accountName?: string | null;
  partyId?: string | null;
  party?: string | null;
  date?: string;
  dueDate?: string | null;
  daysLate?: number;
  document?: string | null;
  description?: string | null;
  side?: DomainEntitiesFinanceLedgerFinanceSide;
  isDocument?: boolean;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  currencyAmount?: number;
  currencyOpen?: number;
  amount?: number;
  open?: number;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceOpenItemDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceOpenItemDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceMatchedItemDto = {
  entryId?: string;
  entryNumber?: number;
  document?: string | null;
  description?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceItemMatchDto = {
  id?: string;
  date?: string;
  currencyAmount?: number;
  amount?: number;
  isUndo?: boolean;
  isUndone?: boolean;
  canUndo?: boolean;
  automatic?: boolean;
  reason?: string | null;
  createdBy?: string | null;
  createdAt?: string;
  with?: DomainEntitiesFinanceLedgerFinanceMatchedItemDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceMatchPreviewDto = {
  exchangeGain?: number;
  earliestDate?: string;
};
export type DomainEntitiesFinanceLedgerMatchFinanceItemRequest = {
  id?: string;
  amount?: number;
};
export type DomainEntitiesFinanceLedgerMatchFinanceItemsRequest = {
  requestId?: string;
  date?: string;
  items?: DomainEntitiesFinanceLedgerMatchFinanceItemRequest[] | null;
  exchangeGain?: number;
};
export type DomainEntitiesFinanceLedgerUndoFinanceMatchRequest = {
  requestId?: string;
  date?: string;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinancePartyDto = {
  id?: string;
  name?: string | null;
  paymentDays?: number;
  version?: number;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinancePartyDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinancePartyDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerCreateFinancePartyRequest = {
  name?: string | null;
  paymentDays?: number;
};
export type DomainEntitiesFinanceLedgerEditFinancePartyRequest = {
  name?: string | null;
  paymentDays?: number;
  version?: number;
};
export type DomainEntitiesFinanceLedgerFinanceStatementKind = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceStatementRowKind = 0 | 1 | 2 | 3;
export type DomainEntitiesFinanceLedgerFinanceStatementRowDto = {
  kind?: DomainEntitiesFinanceLedgerFinanceStatementRowKind;
  label?: string | null;
  accountId?: string | null;
  number?: string | null;
  amount?: number | null;
  comparison?: number | null;
};
export type DomainEntitiesFinanceLedgerFinanceStatementDto = {
  kind?: DomainEntitiesFinanceLedgerFinanceStatementKind;
  from?: string | null;
  to?: string;
  compareFrom?: string | null;
  compareTo?: string | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  rows?: DomainEntitiesFinanceLedgerFinanceStatementRowDto[] | null;
  ungroupedAccounts?: number;
};
export type DomainEntitiesFinanceLedgerFinanceStatementExportDto = {
  company?: string | null;
  notice?: string | null;
  exportedAt?: string;
  exportedBy?: string | null;
  statement?: DomainEntitiesFinanceLedgerFinanceStatementDto;
  trialBalance?: DomainEntitiesFinanceLedgerFinanceTrialBalanceDto;
};
export type DomainEntitiesFinanceLedgerFinanceAccountMovementDto = {
  id?: string;
  entryId?: string;
  entryNumber?: number;
  date?: string;
  reason?: string | null;
  note?: string | null;
  sourceType?: DomainEntitiesFinanceLedgerFinanceEventType;
  sourceReference?: string | null;
  debit?: number;
  credit?: number;
  balance?: number;
};
export type DomainEntitiesFinanceLedgerFinanceAccountMovementsDto = {
  account?: DomainEntitiesFinanceLedgerFinanceAccountDto;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  opening?: number;
  debit?: number;
  credit?: number;
  closing?: number;
  data?: DomainEntitiesFinanceLedgerFinanceAccountMovementDto[] | null;
  pageIndex?: number;
  pageCount?: number;
  totalRecordCount?: number;
};
export type DomainEntitiesFinanceLedgerFinanceStockPlaceDto = {
  place?: DomainEntitiesFinanceLedgerFinanceAccountRole;
  batches?: number;
  value?: number;
  actualCost?: number;
  withoutBatch?: number;
  ledger?: number;
};
export type DomainEntitiesFinanceLedgerFinanceStockValueDto = {
  asOf?: string;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  method?: DomainEntitiesFinanceLedgerFinanceStockCostMethod;
  places?: DomainEntitiesFinanceLedgerFinanceStockPlaceDto[] | null;
  total?: DomainEntitiesFinanceLedgerFinanceStockPlaceDto;
  agrees?: boolean;
};
export type DomainEntitiesFinanceLedgerFinanceStockBatchDto = {
  id?: string;
  number?: string | null;
  item?: string | null;
  unit?: string | null;
  place?: DomainEntitiesFinanceLedgerFinanceAccountRole;
  quantity?: number;
  value?: number;
  actualCost?: number;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceStockBatchDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceStockBatchDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceCostPartDto = {
  part?: DomainEntitiesFinanceLedgerFinanceCostPart;
  cost?: number;
};
export type DomainEntitiesFinanceLedgerFinanceBatchPlaceDto = {
  place?: DomainEntitiesFinanceLedgerFinanceAccountRole;
  quantity?: number;
  cost?: number;
};
export type DomainEntitiesFinanceLedgerFinanceBatchLinkDto = {
  id?: string;
  number?: string | null;
  item?: string | null;
  quantity?: number;
  unit?: string | null;
  cost?: number;
};
export type DomainEntitiesFinanceLedgerFinanceBatchCostDto = {
  id?: string;
  number?: string | null;
  item?: string | null;
  unit?: string | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  produced?: boolean;
  inProgress?: boolean;
  quantity?: number;
  cost?: number;
  parts?: DomainEntitiesFinanceLedgerFinanceCostPartDto[] | null;
  places?: DomainEntitiesFinanceLedgerFinanceBatchPlaceDto[] | null;
  madeFrom?: DomainEntitiesFinanceLedgerFinanceBatchLinkDto[] | null;
  usedIn?: DomainEntitiesFinanceLedgerFinanceBatchLinkDto[] | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceStockMoveDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceStockMoveDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceProductionCost = 0 | 1;
export type DomainEntitiesFinanceLedgerFinanceProductionRateDto = {
  id?: string;
  kind?: DomainEntitiesFinanceLedgerFinanceProductionCost;
  workCentre?: string | null;
  monthlyCost?: number;
  normalHours?: number;
  hourlyRate?: number;
  fromDate?: string;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  decidedBy?: string | null;
  decisionReason?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceProductionRateDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceProductionRateDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerCreateFinanceProductionRateRequest = {
  kind?: DomainEntitiesFinanceLedgerFinanceProductionCost;
  workCentre?: string | null;
  monthlyCost?: number;
  normalHours?: number;
  fromDate?: string;
};
export type DomainEntitiesFinanceLedgerFinanceFundingSourceDto = {
  id?: string;
  code?: string | null;
  supplier?: string | null;
  total?: number | null;
  currencyId?: string | null;
  currency?: string | null;
};
export type DomainEntitiesFinanceLedgerReceiveFinanceDocumentsRequest = {
  requestId?: string;
  reference?: string | null;
  receivedOn?: string;
  amount?: number;
  differences?: string[] | null;
  shipmentId?: string | null;
};
export type DomainEntitiesFinanceLedgerAnswerFinanceDocumentsRequest = {
  date?: string;
  dueOn?: string | null;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerPayFinanceDocumentsRequest = {
  requestId?: string;
  date?: string;
  reference?: string | null;
  note?: string | null;
  bankCurrencyId?: string | null;
  bankAmount?: number | null;
  confirmRate?: boolean;
  fromMargin?: number;
  loanId?: string | null;
  fromLoan?: number;
};
export const {
  useGetApiV1FinanceLedgerCompaniesByCompanyIdCloseQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdCloseQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdSignaturesMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdReopeningsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCloseReopeningsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCloseReopeningsAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdRevaluationQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdRevaluationQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCloseAndPeriodIdRevaluationMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdYearsAndYearMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdYearsAndYearTransferMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdEventsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdEventsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdEventsAndIdRetryMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdEventsAndIdDismissMutation,
  useGetApiV1FinanceLedgerEventTypesQuery,
  useLazyGetApiV1FinanceLedgerEventTypesQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPostingRulesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPostingRulesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPostingRulesMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPostingRulesAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPostingRulesAndIdRejectMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdSampleMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdResetMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesOptionsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesOptionsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesAndIdLimitsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesLimitsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesLimitsAndIdRejectMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesAndIdCloseMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdFacilitiesAndIdFeesMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdFundingPaymentsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdFundingPaymentsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdFundingPaymentsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdFundingPaymentsAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdFundingDueQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdFundingDueQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdFundingProofQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdFundingProofQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdFundingSettingsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdFundingSettingsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdFundingSettingsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdFundingSettingsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdFundingSettingsAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdCovenantsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdCovenantsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCovenantsMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdCovenantsOptionsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdCovenantsOptionsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCovenantsAndIdTestsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCovenantsAndIdEndMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesOptionsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesOptionsQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdRejectMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdTermsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdTermsTermsIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdTermsTermsIdRejectMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdTermsTermsIdConfirmMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdApplyMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdIssueMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdCloseMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdFeesMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdMarginMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdMarginReturnsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdGuaranteesAndIdCallsMutation,
  useGetApiV1FinanceLedgerCompaniesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesQuery,
  usePostApiV1FinanceLedgerCompaniesMutation,
  useGetApiV1FinanceLedgerCurrenciesQuery,
  useLazyGetApiV1FinanceLedgerCurrenciesQuery,
  useGetApiV1FinanceLedgerPacksQuery,
  useLazyGetApiV1FinanceLedgerPacksQuery,
  usePutApiV1FinanceLedgerCompaniesByCompanyIdSettingsMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPacksAndKeyQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPacksAndKeyQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPacksMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdReadinessQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdReadinessQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdMembersQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdMembersQuery,
  usePutApiV1FinanceLedgerCompaniesByCompanyIdMembersMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdAccountsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdAccountsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdAccountsMutation,
  usePutApiV1FinanceLedgerCompaniesByCompanyIdAccountsAndIdMutation,
  usePutApiV1FinanceLedgerCompaniesByCompanyIdAccountsAndIdRoleMutation,
  usePutApiV1FinanceLedgerCompaniesByCompanyIdAccountsAndIdCloseMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdRatesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdRatesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdRatesMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdRatesAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdRatesAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdEntriesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdEntriesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdEntriesMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdEntriesAndIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdEntriesAndIdQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdEntriesAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdEntriesAndIdRejectMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdEntriesAndIdReverseMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdTrialBalanceQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdTrialBalanceQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdLoansQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdLoansQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLoansMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdLoansOptionsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdLoansOptionsQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdRejectMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdTermsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdTermsTermsIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdTermsTermsIdRejectMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdCloseMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdFeesMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdPositionQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdPositionQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdLoansSuppliersQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdLoansSuppliersQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdDrawingsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdRepaymentsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLoansAndIdInterestMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLoansMonthEndMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPayablesAgeingQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPayablesAgeingQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPayablesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPayablesQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPayablesAndIdMatchesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPayablesAndIdMatchesQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdReceivablesAgeingQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdReceivablesAgeingQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdReceivablesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdReceivablesQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdReceivablesAndIdMatchesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdReceivablesAndIdMatchesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdMatchesPreviewMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdMatchesMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdMatchesAndIdUndoMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPartiesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPartiesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPartiesMutation,
  usePutApiV1FinanceLedgerCompaniesByCompanyIdPartiesAndIdMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdStatementsProfitAndLossQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdStatementsProfitAndLossQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdStatementsBalanceSheetQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdStatementsBalanceSheetQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdStatementsExportQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdStatementsExportQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdAccountsAndIdMovementsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdAccountsAndIdMovementsQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdStockValueQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdStockValueQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdStockValueBatchesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdStockValueBatchesQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdStockValueBatchesAndIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdStockValueBatchesAndIdQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdStockValueBatchesAndIdHistoryQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdStockValueBatchesAndIdHistoryQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdProductionRatesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdProductionRatesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdProductionRatesMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdProductionRatesAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdProductionRatesAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsOptionsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsOptionsQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdRejectMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdTermsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdTermsTermsIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdTermsTermsIdRejectMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdTermsTermsIdConfirmMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdApplyMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdIssueMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdCloseMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdFeesMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdMarginMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdMarginReturnsMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsOrdersQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsOrdersQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdShipmentsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdShipmentsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsDocumentsIdAcceptMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsDocumentsIdAcceptDifferencesMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsDocumentsIdRefuseMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTradeCreditsAndIdDocumentsDocumentsIdPaymentsMutation,
} = injectedRtkApi;
