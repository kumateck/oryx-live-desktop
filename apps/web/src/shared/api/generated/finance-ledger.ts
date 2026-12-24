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
    getApiV1FinanceLedgerCompaniesByCompanyIdRebates: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/rebates`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
          status: queryArg.status,
          searchQuery: queryArg.searchQuery,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdRebates: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/rebates`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceRebateAgreementRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndId: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/rebates/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdPurchases: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdPurchasesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdPurchasesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/rebates/${queryArg.id}/purchases`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdRebatesLate: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesLateApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesLateApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/rebates/late`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdRebatesProof: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesProofApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesProofApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/rebates/proof`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdRebatesSuppliers: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesSuppliersApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesSuppliersApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/rebates/suppliers`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdRebatesItems: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesItemsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesItemsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/rebates/items`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          partyId: queryArg.partyId,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdRebatesEarlierPurchases:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesEarlierPurchasesApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesEarlierPurchasesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/rebates/earlier-purchases`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceRebateBaseRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/rebates/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/rebates/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdEnd: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdEndApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdEndApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/rebates/${queryArg.id}/end`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerEndFinanceRebateAgreementRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdAccrualPreview:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdAccrualPreviewApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdAccrualPreviewApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/rebates/${queryArg.id}/accrual-preview`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
          params: {
            date: queryArg.date,
            expectedTotal: queryArg.expectedTotal,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdAccruals:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdAccrualsApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdAccrualsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/rebates/${queryArg.id}/accruals`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerCreateFinanceRebateAccrualRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdRebateAccrualsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdRebateAccrualsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdRebateAccrualsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/rebate-accruals/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdRebateAccrualsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdRebateAccrualsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdRebateAccrualsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/rebate-accruals/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdClaims:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdClaimsApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdClaimsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/rebates/${queryArg.id}/claims`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerCreateFinanceRebateClaimRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdRebateClaimsAndIdCredits:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdRebateClaimsAndIdCreditsApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdRebateClaimsAndIdCreditsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/rebate-claims/${queryArg.id}/credits`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerRecordFinanceRebateCreditRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdRebateClaimsAndIdDifferences:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdRebateClaimsAndIdDifferencesApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdRebateClaimsAndIdDifferencesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/rebate-claims/${queryArg.id}/differences`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerCreateFinanceRebateDifferenceRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdRebateDifferencesAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdRebateDifferencesAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdRebateDifferencesAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/rebate-differences/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdRebateDifferencesAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdRebateDifferencesAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdRebateDifferencesAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/rebate-differences/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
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
export type GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceRebateRowDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesApiArg = {
  companyId: string;
  asOf: string;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceRebateAgreementRequest: DomainEntitiesFinanceLedgerCreateFinanceRebateAgreementRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceRebateDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdApiArg = {
  companyId: string;
  id: string;
  asOf: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdPurchasesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceRebatePurchaseDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdPurchasesApiArg =
  {
    companyId: string;
    id: string;
    asOf: string;
    page?: number;
    pageSize?: number;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesLateApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceRebateLateDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesLateApiArg = {
  companyId: string;
  asOf: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesProofApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceRebateProofDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesProofApiArg = {
  companyId: string;
  asOf: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesSuppliersApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceOptionDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesSuppliersApiArg = {
  companyId: string;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesItemsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceRebateItemOptionDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesItemsApiArg = {
  companyId: string;
  partyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesEarlierPurchasesApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceRebateBaseDto;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesEarlierPurchasesApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceRebateBaseRequest: DomainEntitiesFinanceLedgerFinanceRebateBaseRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdEndApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdEndApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerEndFinanceRebateAgreementRequest: DomainEntitiesFinanceLedgerEndFinanceRebateAgreementRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdAccrualPreviewApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceRebateAccrualPreviewDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdAccrualPreviewApiArg =
  {
    companyId: string;
    id: string;
    date: string;
    expectedTotal?: number;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdAccrualsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdAccrualsApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerCreateFinanceRebateAccrualRequest: DomainEntitiesFinanceLedgerCreateFinanceRebateAccrualRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRebateAccrualsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRebateAccrualsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRebateAccrualsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRebateAccrualsAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdClaimsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdClaimsApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerCreateFinanceRebateClaimRequest: DomainEntitiesFinanceLedgerCreateFinanceRebateClaimRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRebateClaimsAndIdCreditsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRebateClaimsAndIdCreditsApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerRecordFinanceRebateCreditRequest: DomainEntitiesFinanceLedgerRecordFinanceRebateCreditRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRebateClaimsAndIdDifferencesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRebateClaimsAndIdDifferencesApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerCreateFinanceRebateDifferenceRequest: DomainEntitiesFinanceLedgerCreateFinanceRebateDifferenceRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRebateDifferencesAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRebateDifferencesAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRebateDifferencesAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdRebateDifferencesAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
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
  | 130
  | 131
  | 132
  | 133;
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
  | 95
  | 96;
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
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 42;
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
export type DomainEntitiesFinanceLedgerFinanceCostPart =
  0 | 1 | 2 | 3 | 4 | 5 | 130;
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
export type DomainEntitiesFinanceLedgerFinanceRebateRowDto = {
  id?: string;
  name?: string | null;
  reference?: string | null;
  supplier?: string | null;
  startDate?: string;
  lastDay?: string;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  ended?: boolean;
  earned?: number;
  recorded?: number;
  claimed?: number;
  changeWaiting?: boolean;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceRebateRowDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceRebateRowDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceRebateMeasure = 0 | 1;
export type DomainEntitiesFinanceLedgerFinanceRebateReward = 0 | 1;
export type DomainEntitiesFinanceLedgerFinanceRebateScope = 0 | 1;
export type DomainEntitiesFinanceLedgerFinanceRebateStep = {
  from?: number;
  reward?: number;
};
export type DomainEntitiesFinanceLedgerCreateFinanceRebateAgreementRequest = {
  requestId?: string;
  partyId?: string;
  name?: string | null;
  reference?: string | null;
  startDate?: string;
  endDate?: string;
  currencyId?: string;
  itemKeys?: string[] | null;
  measure?: DomainEntitiesFinanceLedgerFinanceRebateMeasure;
  reward?: DomainEntitiesFinanceLedgerFinanceRebateReward;
  scope?: DomainEntitiesFinanceLedgerFinanceRebateScope;
  growthBase?: number | null;
  steps?: DomainEntitiesFinanceLedgerFinanceRebateStep[] | null;
  claimDays?: number;
  creditDays?: number;
  notes?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceRebateItem = {
  key?: string | null;
  name?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceRebateStepDto = {
  from?: number;
  needed?: number;
  reward?: number;
  reached?: boolean;
};
export type DomainEntitiesFinanceLedgerFinanceRebateNextStepDto = {
  needed?: number;
  missing?: number;
  reward?: number;
  rebate?: number;
  forecast?: boolean;
};
export type DomainEntitiesFinanceLedgerFinanceRebateProgressDto = {
  asOf?: string;
  counted?: number;
  countedValue?: number;
  received?: number;
  waitingForQuality?: number;
  rejected?: number;
  earned?: number;
  steps?: DomainEntitiesFinanceLedgerFinanceRebateStepDto[] | null;
  next?: DomainEntitiesFinanceLedgerFinanceRebateNextStepDto;
  forecastTotal?: number;
  forecastRebate?: number;
  recordedTotal?: number;
  recorded?: number;
  claimable?: number;
  claimedTotal?: number;
  claimsOpen?: number;
  claimBy?: string;
  problem?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceRebateChangeKind = 0 | 1;
export type DomainEntitiesFinanceLedgerFinanceRebatePlaceDto = {
  place?: DomainEntitiesFinanceLedgerFinanceAccountRole;
  value?: number;
};
export type DomainEntitiesFinanceLedgerFinanceRebateChangeDto = {
  id?: string;
  kind?: DomainEntitiesFinanceLedgerFinanceRebateChangeKind;
  claimId?: string | null;
  claim?: string | null;
  date?: string;
  counted?: number;
  expectedTotal?: number | null;
  total?: number;
  amount?: number;
  reason?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  decidedBy?: string | null;
  decisionReason?: string | null;
  reversed?: boolean;
  entries?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto[] | null;
  places?: DomainEntitiesFinanceLedgerFinanceRebatePlaceDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceRebateCreditDto = {
  id?: string;
  date?: string;
  document?: string | null;
  amount?: number;
  createdBy?: string | null;
  reversed?: boolean;
  entry?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto;
};
export type DomainEntitiesFinanceLedgerFinanceRebateClaimDto = {
  id?: string;
  document?: string | null;
  date?: string;
  dueDate?: string;
  amount?: number;
  extra?: number;
  credited?: number;
  writtenOff?: number;
  open?: number;
  daysLate?: number;
  note?: string | null;
  createdBy?: string | null;
  reversed?: boolean;
  entry?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto;
  credits?: DomainEntitiesFinanceLedgerFinanceRebateCreditDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceRebateDto = {
  id?: string;
  name?: string | null;
  reference?: string | null;
  partyId?: string;
  supplier?: string | null;
  startDate?: string;
  endDate?: string;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  items?: DomainEntitiesFinanceLedgerFinanceRebateItem[] | null;
  unit?: string | null;
  measure?: DomainEntitiesFinanceLedgerFinanceRebateMeasure;
  reward?: DomainEntitiesFinanceLedgerFinanceRebateReward;
  scope?: DomainEntitiesFinanceLedgerFinanceRebateScope;
  growthBase?: number | null;
  claimDays?: number;
  creditDays?: number;
  notes?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  decidedBy?: string | null;
  decisionReason?: string | null;
  endedOn?: string | null;
  endedBy?: string | null;
  endReason?: string | null;
  progress?: DomainEntitiesFinanceLedgerFinanceRebateProgressDto;
  changes?: DomainEntitiesFinanceLedgerFinanceRebateChangeDto[] | null;
  claims?: DomainEntitiesFinanceLedgerFinanceRebateClaimDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceRebatePurchaseDto = {
  batchId?: string;
  batch?: string | null;
  item?: string | null;
  unit?: string | null;
  date?: string;
  reference?: string | null;
  entry?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto;
  received?: number;
  waitingForQuality?: number;
  rejected?: number;
  counted?: number;
  value?: number;
  recorded?: number;
  problem?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceRebatePurchaseDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceRebatePurchaseDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceRebateLateKind = 0 | 1;
export type DomainEntitiesFinanceLedgerFinanceRebateLateDto = {
  kind?: DomainEntitiesFinanceLedgerFinanceRebateLateKind;
  agreementId?: string;
  agreement?: string | null;
  supplier?: string | null;
  document?: string | null;
  dueDate?: string;
  daysLate?: number;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  amount?: number;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceRebateLateDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceRebateLateDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceRebateProofLineDto = {
  rebates?: number;
  withoutAgreement?: number;
  ledger?: number;
};
export type DomainEntitiesFinanceLedgerFinanceRebateProofDto = {
  asOf?: string;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  recorded?: DomainEntitiesFinanceLedgerFinanceRebateProofLineDto;
  claims?: DomainEntitiesFinanceLedgerFinanceRebateProofLineDto;
  agrees?: boolean;
};
export type DomainEntitiesFinanceLedgerFinanceRebateItemOptionDto = {
  key?: string | null;
  name?: string | null;
  unit?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceRebateBaseDto = {
  from?: string;
  to?: string;
  quantity?: number | null;
  value?: number;
  problem?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceRebateBaseRequest = {
  partyId?: string;
  itemKeys?: string[] | null;
  startDate?: string;
  endDate?: string;
  currencyId?: string;
};
export type DomainEntitiesFinanceLedgerEndFinanceRebateAgreementRequest = {
  lastDay?: string;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceRebateAccrualPreviewDto = {
  counted?: number;
  total?: number;
  recordedBefore?: number;
  amount?: number;
  batches?: number;
};
export type DomainEntitiesFinanceLedgerCreateFinanceRebateAccrualRequest = {
  requestId?: string;
  date?: string;
  expectedTotal?: number | null;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerCreateFinanceRebateClaimRequest = {
  requestId?: string;
  date?: string;
  amount?: number;
  note?: string | null;
};
export type DomainEntitiesFinanceLedgerRecordFinanceRebateCreditRequest = {
  requestId?: string;
  date?: string;
  document?: string | null;
  amount?: number;
};
export type DomainEntitiesFinanceLedgerCreateFinanceRebateDifferenceRequest = {
  requestId?: string;
  date?: string;
  amount?: number;
  reason?: string | null;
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
  useGetApiV1FinanceLedgerCompaniesByCompanyIdRebatesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdRebatesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdRebatesMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdPurchasesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdPurchasesQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdRebatesLateQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdRebatesLateQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdRebatesProofQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdRebatesProofQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdRebatesSuppliersQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdRebatesSuppliersQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdRebatesItemsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdRebatesItemsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdRebatesEarlierPurchasesMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdRejectMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdEndMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdAccrualPreviewQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdAccrualPreviewQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdAccrualsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdRebateAccrualsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdRebateAccrualsAndIdRejectMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdRebatesAndIdClaimsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdRebateClaimsAndIdCreditsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdRebateClaimsAndIdDifferencesMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdRebateDifferencesAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdRebateDifferencesAndIdRejectMutation,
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
} = injectedRtkApi;
