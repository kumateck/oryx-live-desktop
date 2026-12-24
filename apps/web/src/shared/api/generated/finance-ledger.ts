import { api } from "../base-api";
const injectedRtkApi = api.injectEndpoints({
  endpoints: (build) => ({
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
    getApiV1FinanceLedgerCompaniesByCompanyIdMyExpenses: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdMyExpensesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdMyExpensesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/my-expenses`,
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
    getApiV1FinanceLedgerCompaniesByCompanyIdMyExpensesAndId: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdMyExpensesAndIdApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdMyExpensesAndIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/my-expenses/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaims: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/expense-claims`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          status: queryArg.status,
          employeeId: queryArg.employeeId,
          searchQuery: queryArg.searchQuery,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaims: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/expense-claims`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerSaveFinanceExpenseRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndId: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/expense-claims/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndId: build.mutation<
      PutApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdApiResponse,
      PutApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/expense-claims/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesFinanceLedgerSaveFinanceExpenseRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdSubmit:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdSubmitApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdSubmitApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/expense-claims/${queryArg.id}/submit`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/expense-claims/${queryArg.id}/approve`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerApproveFinanceExpenseRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/expense-claims/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdExpenseDocumentsAndIdWithdraw:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseDocumentsAndIdWithdrawApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseDocumentsAndIdWithdrawApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/expense-documents/${queryArg.id}/withdraw`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdExpenseEmployees: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseEmployeesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseEmployeesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/expense-employees`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdExpenseReceipts: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseReceiptsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseReceiptsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/expense-receipts`,
        method: "POST",
        body: queryArg.body,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdExpenseReceiptsAndId: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseReceiptsAndIdApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseReceiptsAndIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/expense-receipts/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvances: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/staff-advances`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          status: queryArg.status,
          employeeId: queryArg.employeeId,
          searchQuery: queryArg.searchQuery,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvances: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/staff-advances`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerSaveFinanceExpenseRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesAndId: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesAndIdApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesAndIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/staff-advances/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/staff-advances/${queryArg.id}/approve`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerApproveFinanceExpenseRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/staff-advances/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesAndIdPay:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesAndIdPayApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesAndIdPayApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/staff-advances/${queryArg.id}/pay`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerPayFinanceAdvanceRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturns: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/staff-advance-returns`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          status: queryArg.status,
          advanceId: queryArg.advanceId,
          searchQuery: queryArg.searchQuery,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturns:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/staff-advance-returns`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerSaveFinanceExpenseRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsAndId:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsAndIdApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsAndIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/staff-advance-returns/${queryArg.id}`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/staff-advance-returns/${queryArg.id}/approve`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerApproveFinanceExpenseRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/staff-advance-returns/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdExpenseChoices: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseChoicesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseChoicesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/expense-choices`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdExpenseAccounts: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseAccountsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseAccountsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/expense-accounts`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdExpenseCategories: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseCategoriesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseCategoriesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/expense-categories`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdExpenseCategories: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseCategoriesApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseCategoriesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/expense-categories`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerSaveFinanceExpenseCategoryRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdExpenseCategoriesUsual:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseCategoriesUsualApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseCategoriesUsualApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/expense-categories/usual`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    putApiV1FinanceLedgerCompaniesByCompanyIdExpenseCategoriesAndId:
      build.mutation<
        PutApiV1FinanceLedgerCompaniesByCompanyIdExpenseCategoriesAndIdApiResponse,
        PutApiV1FinanceLedgerCompaniesByCompanyIdExpenseCategoriesAndIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/expense-categories/${queryArg.id}`,
          method: "PUT",
          body: queryArg.domainEntitiesFinanceLedgerSaveFinanceExpenseCategoryRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettings: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/expense-settings`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettings: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/expense-settings`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerFinanceExpenseSettingsDto,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsHistory:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsHistoryApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsHistoryApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/expense-settings/history`,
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
    postApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/expense-settings/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/expense-settings/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdTravelAllowances: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdTravelAllowancesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdTravelAllowancesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/travel-allowances`,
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
    postApiV1FinanceLedgerCompaniesByCompanyIdTravelAllowances: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdTravelAllowancesApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdTravelAllowancesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/travel-allowances`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceTravelAllowanceRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTravelAllowancesAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTravelAllowancesAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTravelAllowancesAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/travel-allowances/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTravelAllowancesAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTravelAllowancesAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTravelAllowancesAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/travel-allowances/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdExpenseBalances: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseBalancesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseBalancesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/expense-balances`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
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
    getApiV1FinanceLedgerCompaniesByCompanyIdPettyCash: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/petty-cash`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPettyCash: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/petty-cash`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerSaveFinancePettyCashBoxRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdPettyCashAndId: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashAndIdApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashAndIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/petty-cash/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1FinanceLedgerCompaniesByCompanyIdPettyCashAndId: build.mutation<
      PutApiV1FinanceLedgerCompaniesByCompanyIdPettyCashAndIdApiResponse,
      PutApiV1FinanceLedgerCompaniesByCompanyIdPettyCashAndIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/petty-cash/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesFinanceLedgerSaveFinancePettyCashBoxRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdPettyCashAndIdHistory: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashAndIdHistoryApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashAndIdHistoryApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/petty-cash/${queryArg.id}/history`,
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
    getApiV1FinanceLedgerCompaniesByCompanyIdPettyCashKeepers: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashKeepersApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashKeepersApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/petty-cash-keepers`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdPettyCashDocuments: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashDocumentsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashDocumentsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/petty-cash-documents`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          status: queryArg.status,
          boxId: queryArg.boxId,
          searchQuery: queryArg.searchQuery,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdPettyCashDocumentsAndId:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashDocumentsAndIdApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashDocumentsAndIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/petty-cash-documents/${queryArg.id}`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPettyCashVouchers: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashVouchersApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashVouchersApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/petty-cash-vouchers`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerSaveFinanceExpenseRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPettyCashVouchersAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashVouchersAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashVouchersAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/petty-cash-vouchers/${queryArg.id}/approve`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerApproveFinanceExpenseRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPettyCashVouchersAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashVouchersAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashVouchersAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/petty-cash-vouchers/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPettyCashTopUps: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashTopUpsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashTopUpsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/petty-cash-top-ups`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerSaveFinanceExpenseRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPettyCashBankings: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashBankingsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashBankingsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/petty-cash-bankings`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerSaveFinanceExpenseRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPettyCashTransfersAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashTransfersAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashTransfersAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/petty-cash-transfers/${queryArg.id}/approve`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerApproveFinanceExpenseRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPettyCashTransfersAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashTransfersAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashTransfersAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/petty-cash-transfers/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPettyCashCounts: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashCountsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashCountsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/petty-cash-counts`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerSaveFinanceExpenseRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPettyCashCountsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashCountsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashCountsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/petty-cash-counts/${queryArg.id}/approve`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerApproveFinanceExpenseRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPettyCashCountsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashCountsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashCountsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/petty-cash-counts/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdProjects: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdProjectsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdProjectsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/projects`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          closed: queryArg.closed,
          searchQuery: queryArg.searchQuery,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdProjects: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdProjectsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdProjectsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/projects`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerSaveFinanceProjectRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdProjectsAndId: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdProjectsAndIdApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdProjectsAndIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/projects/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1FinanceLedgerCompaniesByCompanyIdProjectsAndId: build.mutation<
      PutApiV1FinanceLedgerCompaniesByCompanyIdProjectsAndIdApiResponse,
      PutApiV1FinanceLedgerCompaniesByCompanyIdProjectsAndIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/projects/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesFinanceLedgerSaveFinanceProjectRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdProjectsAndIdHistory: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdProjectsAndIdHistoryApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdProjectsAndIdHistoryApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/projects/${queryArg.id}/history`,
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
    getApiV1FinanceLedgerCompaniesByCompanyIdProjectResearchOptions:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdProjectResearchOptionsApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdProjectResearchOptionsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/project-research-options`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdProjectDecisions: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdProjectDecisionsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdProjectDecisionsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/project-decisions`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          status: queryArg.status,
          projectId: queryArg.projectId,
          searchQuery: queryArg.searchQuery,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdProjectDecisionsAndId: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdProjectDecisionsAndIdApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdProjectDecisionsAndIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/project-decisions/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdProjectCapitalisations:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdProjectCapitalisationsApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdProjectCapitalisationsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/project-capitalisations`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerSaveFinanceExpenseRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdProjectEndings: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdProjectEndingsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdProjectEndingsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/project-endings`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerSaveFinanceExpenseRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdProjectDecisionsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdProjectDecisionsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdProjectDecisionsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/project-decisions/${queryArg.id}/approve`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerApproveFinanceExpenseRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdProjectDecisionsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdProjectDecisionsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdProjectDecisionsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/project-decisions/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdServiceBills: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/service-bills`,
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
    postApiV1FinanceLedgerCompaniesByCompanyIdServiceBills: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/service-bills`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerSaveFinanceExpenseRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsAndId: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsAndIdApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsAndIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/service-bills/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/service-bills/${queryArg.id}/approve`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerApproveFinanceExpenseRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/service-bills/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdServiceBillMemos: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdServiceBillMemosApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdServiceBillMemosApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/service-bill-memos`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdPrepaidCosts: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPrepaidCostsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPrepaidCostsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/prepaid-costs`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
          usedToo: queryArg.usedToo,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdPrepaidCostsAndIdHistory:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdPrepaidCostsAndIdHistoryApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdPrepaidCostsAndIdHistoryApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/prepaid-costs/${queryArg.id}/history`,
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
    getApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEnds: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/prepaid-ends`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          status: queryArg.status,
          prepaidId: queryArg.prepaidId,
          searchQuery: queryArg.searchQuery,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEnds: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/prepaid-ends`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerSaveFinanceExpenseRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsAndId: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsAndIdApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsAndIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/prepaid-ends/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/prepaid-ends/${queryArg.id}/approve`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerApproveFinanceExpenseRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/prepaid-ends/${queryArg.id}/reject`,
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
export type GetApiV1FinanceLedgerCompaniesByCompanyIdMyExpensesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceExpenseDocumentDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdMyExpensesApiArg = {
  companyId: string;
  status?: DomainEntitiesFinanceLedgerFinanceExpenseStatus;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdMyExpensesAndIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceExpenseDetailDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdMyExpensesAndIdApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceExpenseDocumentDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsApiArg = {
  companyId: string;
  status?: DomainEntitiesFinanceLedgerFinanceExpenseStatus;
  employeeId?: string;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerSaveFinanceExpenseRequest: DomainEntitiesFinanceLedgerSaveFinanceExpenseRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceExpenseDetailDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PutApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdApiResponse =
  /** status 200 OK */ string;
export type PutApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerSaveFinanceExpenseRequest: DomainEntitiesFinanceLedgerSaveFinanceExpenseRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdSubmitApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdSubmitApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerApproveFinanceExpenseRequest: DomainEntitiesFinanceLedgerApproveFinanceExpenseRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseDocumentsAndIdWithdrawApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseDocumentsAndIdWithdrawApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseEmployeesApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceOptionDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseEmployeesApiArg = {
  companyId: string;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseReceiptsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceExpenseReceiptDto;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseReceiptsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  body: {
    file?: Blob;
  };
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseReceiptsAndIdApiResponse =
  /** status 200 OK */ Blob;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseReceiptsAndIdApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceExpenseDocumentDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesApiArg = {
  companyId: string;
  status?: DomainEntitiesFinanceLedgerFinanceExpenseStatus;
  employeeId?: string;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerSaveFinanceExpenseRequest: DomainEntitiesFinanceLedgerSaveFinanceExpenseRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesAndIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceExpenseDetailDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesAndIdApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerApproveFinanceExpenseRequest: DomainEntitiesFinanceLedgerApproveFinanceExpenseRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesAndIdPayApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesAndIdPayApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerPayFinanceAdvanceRequest: DomainEntitiesFinanceLedgerPayFinanceAdvanceRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceExpenseDocumentDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsApiArg =
  {
    companyId: string;
    status?: DomainEntitiesFinanceLedgerFinanceExpenseStatus;
    advanceId?: string;
    searchQuery?: string;
    page?: number;
    pageSize?: number;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerSaveFinanceExpenseRequest: DomainEntitiesFinanceLedgerSaveFinanceExpenseRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsAndIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceExpenseDetailDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsAndIdApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerApproveFinanceExpenseRequest: DomainEntitiesFinanceLedgerApproveFinanceExpenseRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseChoicesApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceExpenseChoicesDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseChoicesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseAccountsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceExpenseAccountDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseAccountsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseCategoriesApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceExpenseCategoryDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseCategoriesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseCategoriesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseCategoriesApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerSaveFinanceExpenseCategoryRequest: DomainEntitiesFinanceLedgerSaveFinanceExpenseCategoryRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseCategoriesUsualApiResponse =
  /** status 200 OK */ number;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseCategoriesUsualApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PutApiV1FinanceLedgerCompaniesByCompanyIdExpenseCategoriesAndIdApiResponse =
  /** status 200 OK */ string;
export type PutApiV1FinanceLedgerCompaniesByCompanyIdExpenseCategoriesAndIdApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerSaveFinanceExpenseCategoryRequest: DomainEntitiesFinanceLedgerSaveFinanceExpenseCategoryRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceExpenseRulesDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerFinanceExpenseSettingsDto: DomainEntitiesFinanceLedgerFinanceExpenseSettingsDto;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsHistoryApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceExpenseSettingsChangeDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsHistoryApiArg =
  {
    companyId: string;
    page?: number;
    pageSize?: number;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTravelAllowancesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceTravelAllowanceDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTravelAllowancesApiArg = {
  companyId: string;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTravelAllowancesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTravelAllowancesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceTravelAllowanceRequest: DomainEntitiesFinanceLedgerCreateFinanceTravelAllowanceRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTravelAllowancesAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTravelAllowancesAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTravelAllowancesAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTravelAllowancesAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseBalancesApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceExpenseBalancesDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdExpenseBalancesApiArg = {
  companyId: string;
  asOf: string;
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
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinancePettyCashBoxDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerSaveFinancePettyCashBoxRequest: DomainEntitiesFinanceLedgerSaveFinancePettyCashBoxRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashAndIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinancePettyCashBoxDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashAndIdApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1FinanceLedgerCompaniesByCompanyIdPettyCashAndIdApiResponse =
  /** status 200 OK */ string;
export type PutApiV1FinanceLedgerCompaniesByCompanyIdPettyCashAndIdApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerSaveFinancePettyCashBoxRequest: DomainEntitiesFinanceLedgerSaveFinancePettyCashBoxRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashAndIdHistoryApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceExpenseMoveDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashAndIdHistoryApiArg =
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
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashKeepersApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceOptionDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashKeepersApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashDocumentsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceExpenseDocumentDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashDocumentsApiArg =
  {
    companyId: string;
    status?: DomainEntitiesFinanceLedgerFinanceExpenseStatus;
    boxId?: string;
    searchQuery?: string;
    page?: number;
    pageSize?: number;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashDocumentsAndIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceExpenseDetailDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashDocumentsAndIdApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashVouchersApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashVouchersApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerSaveFinanceExpenseRequest: DomainEntitiesFinanceLedgerSaveFinanceExpenseRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashVouchersAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashVouchersAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerApproveFinanceExpenseRequest: DomainEntitiesFinanceLedgerApproveFinanceExpenseRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashVouchersAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashVouchersAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashTopUpsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashTopUpsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerSaveFinanceExpenseRequest: DomainEntitiesFinanceLedgerSaveFinanceExpenseRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashBankingsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashBankingsApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerSaveFinanceExpenseRequest: DomainEntitiesFinanceLedgerSaveFinanceExpenseRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashTransfersAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashTransfersAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerApproveFinanceExpenseRequest: DomainEntitiesFinanceLedgerApproveFinanceExpenseRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashTransfersAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashTransfersAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashCountsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashCountsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerSaveFinanceExpenseRequest: DomainEntitiesFinanceLedgerSaveFinanceExpenseRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashCountsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashCountsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerApproveFinanceExpenseRequest: DomainEntitiesFinanceLedgerApproveFinanceExpenseRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashCountsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashCountsAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdProjectsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceProjectDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdProjectsApiArg = {
  companyId: string;
  closed?: boolean;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdProjectsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdProjectsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerSaveFinanceProjectRequest: DomainEntitiesFinanceLedgerSaveFinanceProjectRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdProjectsAndIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceProjectDetailDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdProjectsAndIdApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1FinanceLedgerCompaniesByCompanyIdProjectsAndIdApiResponse =
  /** status 200 OK */ string;
export type PutApiV1FinanceLedgerCompaniesByCompanyIdProjectsAndIdApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerSaveFinanceProjectRequest: DomainEntitiesFinanceLedgerSaveFinanceProjectRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdProjectsAndIdHistoryApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceExpenseMoveDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdProjectsAndIdHistoryApiArg =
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
export type GetApiV1FinanceLedgerCompaniesByCompanyIdProjectResearchOptionsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceOptionDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdProjectResearchOptionsApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdProjectDecisionsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceExpenseDocumentDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdProjectDecisionsApiArg = {
  companyId: string;
  status?: DomainEntitiesFinanceLedgerFinanceExpenseStatus;
  projectId?: string;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdProjectDecisionsAndIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceExpenseDetailDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdProjectDecisionsAndIdApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdProjectCapitalisationsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdProjectCapitalisationsApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerSaveFinanceExpenseRequest: DomainEntitiesFinanceLedgerSaveFinanceExpenseRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdProjectEndingsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdProjectEndingsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerSaveFinanceExpenseRequest: DomainEntitiesFinanceLedgerSaveFinanceExpenseRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdProjectDecisionsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdProjectDecisionsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerApproveFinanceExpenseRequest: DomainEntitiesFinanceLedgerApproveFinanceExpenseRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdProjectDecisionsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdProjectDecisionsAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceExpenseDocumentDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsApiArg = {
  companyId: string;
  status?: DomainEntitiesFinanceLedgerFinanceExpenseStatus;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerSaveFinanceExpenseRequest: DomainEntitiesFinanceLedgerSaveFinanceExpenseRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsAndIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceExpenseDetailDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsAndIdApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerApproveFinanceExpenseRequest: DomainEntitiesFinanceLedgerApproveFinanceExpenseRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdServiceBillMemosApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceServiceMemoDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdServiceBillMemosApiArg = {
  companyId: string;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPrepaidCostsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinancePrepaidCostDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPrepaidCostsApiArg = {
  companyId: string;
  asOf: string;
  usedToo?: boolean;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPrepaidCostsAndIdHistoryApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceExpenseMoveDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPrepaidCostsAndIdHistoryApiArg =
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
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceExpenseDocumentDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsApiArg = {
  companyId: string;
  status?: DomainEntitiesFinanceLedgerFinanceExpenseStatus;
  prepaidId?: string;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerSaveFinanceExpenseRequest: DomainEntitiesFinanceLedgerSaveFinanceExpenseRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsAndIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceExpenseDetailDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsAndIdApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerApproveFinanceExpenseRequest: DomainEntitiesFinanceLedgerApproveFinanceExpenseRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsAndIdRejectApiArg =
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
  | 100
  | 101
  | 102
  | 103
  | 104
  | 105
  | 106
  | 107
  | 108
  | 109;
export type DomainEntitiesFinanceLedgerFinanceEventStatus = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceEntryStatus = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceEntryLinkDto = {
  id?: string;
  number?: number | null;
  status?: DomainEntitiesFinanceLedgerFinanceEntryStatus;
};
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
export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue | undefined };
export type MicrosoftAspNetCoreMvcProblemDetails = {
  type?: string | null;
  title?: string | null;
  status?: number | null;
  detail?: string | null;
  instance?: string | null;
  [key: string]: JsonValue | undefined;
};
export type DomainEntitiesFinanceLedgerFinanceDecisionRequest = {
  reason?: string | null;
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
  | 75
  | 76
  | 77
  | 78
  | 79;
export type DomainEntitiesFinanceLedgerFinancePostingRuleLine = {
  side?: DomainEntitiesFinanceLedgerFinanceSide;
  role?: DomainEntitiesFinanceLedgerFinanceAccountRole;
  amount?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceDecision = 0 | 1 | 2;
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
export type DomainEntitiesFinanceLedgerFinanceExpenseKind =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export type DomainEntitiesFinanceLedgerFinanceExpenseStatus =
  0 | 1 | 2 | 3 | 4 | 5;
export type DomainEntitiesFinanceLedgerFinanceOptionDto = {
  id?: string;
  name?: string | null;
  symbol?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceMoneyDto = {
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  amount?: number;
};
export type DomainEntitiesFinanceLedgerFinanceExpenseDocumentDto = {
  id?: string;
  kind?: DomainEntitiesFinanceLedgerFinanceExpenseKind;
  number?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceExpenseStatus;
  date?: string;
  title?: string | null;
  who?: string | null;
  totals?: DomainEntitiesFinanceLedgerFinanceMoneyDto[] | null;
  createdBy?: string | null;
  createdById?: string;
  createdAt?: string;
  dueDate?: string | null;
  paidOn?: string | null;
  open?: number | null;
  settled?: boolean | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceExpenseDocumentDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceExpenseDocumentDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceExpenseReceiptDto = {
  id?: string;
  name?: string | null;
  contentType?: string | null;
  size?: number;
};
export type DomainEntitiesFinanceLedgerFinanceExpenseWarningCode =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;
export type DomainEntitiesFinanceLedgerFinanceExpenseWarningDto = {
  key?: string | null;
  code?: DomainEntitiesFinanceLedgerFinanceExpenseWarningCode;
  line?: number | null;
  detail?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceExpenseLineDto = {
  order?: number;
  date?: string;
  categoryId?: string;
  category?: string | null;
  projectId?: string | null;
  project?: string | null;
  description?: string | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  amount?: number;
  merchant?: string | null;
  receiptNumber?: string | null;
  receipt?: DomainEntitiesFinanceLedgerFinanceExpenseReceiptDto;
  noReceiptReason?: string | null;
  allowanceId?: string | null;
  allowance?: string | null;
  allowanceIsTaxed?: boolean;
  toDate?: string | null;
  days?: number | null;
  spreadMonths?: number | null;
  spreadFrom?: string | null;
  account?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceExpenseDetailDto = {
  id?: string;
  kind?: DomainEntitiesFinanceLedgerFinanceExpenseKind;
  number?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceExpenseStatus;
  date?: string;
  title?: string | null;
  who?: string | null;
  totals?: DomainEntitiesFinanceLedgerFinanceMoneyDto[] | null;
  createdBy?: string | null;
  createdById?: string;
  createdAt?: string;
  dueDate?: string | null;
  paidOn?: string | null;
  open?: number | null;
  settled?: boolean | null;
  version?: number;
  ledgerCurrency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  employeeId?: string | null;
  isOwnWork?: boolean;
  isMine?: boolean;
  document?: string | null;
  partyId?: string | null;
  serviceMemoId?: string | null;
  serviceMemo?: string | null;
  boxId?: string | null;
  box?: string | null;
  advanceId?: string | null;
  advance?: string | null;
  prepaidId?: string | null;
  projectId?: string | null;
  project?: string | null;
  account?: string | null;
  expected?: number | null;
  receipt?: DomainEntitiesFinanceLedgerFinanceExpenseReceiptDto;
  decidedBy?: string | null;
  decidedAt?: string | null;
  decisionReason?: string | null;
  paidBy?: string | null;
  warnings?: DomainEntitiesFinanceLedgerFinanceExpenseWarningDto[] | null;
  acceptedWarnings?: string[] | null;
  waitReason?: string | null;
  entry?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto;
  lines?: DomainEntitiesFinanceLedgerFinanceExpenseLineDto[] | null;
};
export type DomainEntitiesFinanceLedgerSaveFinanceExpenseLineRequest = {
  date?: string;
  categoryId?: string;
  projectId?: string | null;
  description?: string | null;
  currencyId?: string | null;
  amount?: number;
  merchant?: string | null;
  receiptNumber?: string | null;
  receiptId?: string | null;
  noReceiptReason?: string | null;
  allowanceId?: string | null;
  toDate?: string | null;
  days?: number | null;
  spreadMonths?: number | null;
  spreadFrom?: string | null;
};
export type DomainEntitiesFinanceLedgerSaveFinanceExpenseRequest = {
  requestId?: string;
  version?: number;
  title?: string | null;
  date?: string | null;
  employeeId?: string | null;
  partyId?: string | null;
  serviceMemoId?: string | null;
  document?: string | null;
  dueDate?: string | null;
  boxId?: string | null;
  advanceId?: string | null;
  prepaidId?: string | null;
  projectId?: string | null;
  accountId?: string | null;
  currencyId?: string | null;
  amount?: number | null;
  receiptId?: string | null;
  lines?: DomainEntitiesFinanceLedgerSaveFinanceExpenseLineRequest[] | null;
};
export type DomainEntitiesFinanceLedgerApproveFinanceExpenseRequest = {
  date?: string | null;
  reason?: string | null;
  acceptedWarnings?: string[] | null;
};
export type DomainEntitiesFinanceLedgerPayFinanceAdvanceRequest = {
  date?: string;
  boxId?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceExpenseCategoryDto = {
  id?: string;
  name?: string | null;
  accountId?: string;
  account?: string | null;
  itemLimit?: number | null;
  monthLimit?: number | null;
  neverCapitalise?: boolean;
  isClosed?: boolean;
  version?: number;
};
export type DomainEntitiesEmployeesEmployeeLevel = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceTravelAllowanceDto = {
  id?: string;
  place?: string | null;
  level?: DomainEntitiesEmployeesEmployeeLevel;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  dailyAmount?: number;
  isTaxed?: boolean;
  fromDate?: string;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  decidedBy?: string | null;
  decisionReason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceExpenseChoicesDto = {
  ledgerCurrency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  currencies?: DomainEntitiesFinanceLedgerFinanceOptionDto[] | null;
  categories?: DomainEntitiesFinanceLedgerFinanceExpenseCategoryDto[] | null;
  allowances?: DomainEntitiesFinanceLedgerFinanceTravelAllowanceDto[] | null;
  projects?: DomainEntitiesFinanceLedgerFinanceOptionDto[] | null;
  me?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  myLevel?: DomainEntitiesEmployeesEmployeeLevel;
  mostSpreadMonths?: number;
  receiptFrom?: number;
};
export type DomainEntitiesFinanceLedgerFinanceAccountType = 0 | 1 | 2 | 3 | 4;
export type DomainEntitiesFinanceLedgerFinanceExpenseAccountDto = {
  id?: string;
  name?: string | null;
  type?: DomainEntitiesFinanceLedgerFinanceAccountType;
};
export type DomainEntitiesFinanceLedgerSaveFinanceExpenseCategoryRequest = {
  name?: string | null;
  accountId?: string;
  neverCapitalise?: boolean;
  isClosed?: boolean;
  version?: number;
};
export type DomainEntitiesFinanceLedgerFinanceAdvanceRate = 0 | 1;
export type DomainEntitiesFinanceLedgerFinanceExpenseLimit = {
  of?: string;
  one?: number | null;
  month?: number | null;
};
export type DomainEntitiesFinanceLedgerFinanceExpenseSettingsDto = {
  fromDate?: string;
  receiptFrom?: number;
  oldestDays?: number;
  advanceDays?: number;
  longestAdvanceDays?: number;
  advanceLimit?: number | null;
  reminderDays?: number;
  longestTripDays?: number;
  longestBillDays?: number;
  mostSpreadMonths?: number;
  cashDifferenceAccountId?: string | null;
  cashDifferenceAccount?: string | null;
  advanceRate?: DomainEntitiesFinanceLedgerFinanceAdvanceRate;
  assetFrom?: number | null;
  limits?: DomainEntitiesFinanceLedgerFinanceExpenseLimit[] | null;
  reason?: string | null;
  basedOn?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceExpenseSettingsChangeDto = {
  fromDate?: string;
  receiptFrom?: number;
  oldestDays?: number;
  advanceDays?: number;
  longestAdvanceDays?: number;
  advanceLimit?: number | null;
  reminderDays?: number;
  longestTripDays?: number;
  longestBillDays?: number;
  mostSpreadMonths?: number;
  cashDifferenceAccountId?: string | null;
  cashDifferenceAccount?: string | null;
  advanceRate?: DomainEntitiesFinanceLedgerFinanceAdvanceRate;
  assetFrom?: number | null;
  limits?: DomainEntitiesFinanceLedgerFinanceExpenseLimit[] | null;
  reason?: string | null;
  basedOn?: string | null;
  id?: string;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
  decidedBy?: string | null;
  decidedAt?: string | null;
  decisionReason?: string | null;
  before?: DomainEntitiesFinanceLedgerFinanceExpenseSettingsDto;
};
export type DomainEntitiesFinanceLedgerFinanceExpenseRulesDto = {
  inUse?: DomainEntitiesFinanceLedgerFinanceExpenseSettingsChangeDto;
  next?: DomainEntitiesFinanceLedgerFinanceExpenseSettingsChangeDto;
  waiting?: DomainEntitiesFinanceLedgerFinanceExpenseSettingsChangeDto;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceExpenseSettingsChangeDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceExpenseSettingsChangeDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceTravelAllowanceDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceTravelAllowanceDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerCreateFinanceTravelAllowanceRequest = {
  place?: string | null;
  level?: DomainEntitiesEmployeesEmployeeLevel;
  currencyId?: string;
  dailyAmount?: number;
  isTaxed?: boolean;
  fromDate?: string;
};
export type DomainEntitiesFinanceLedgerFinanceExpenseBalanceDto = {
  use?: DomainEntitiesFinanceLedgerFinanceAccountRole;
  accounts?: string | null;
  records?: number;
  byHand?: number;
  ledger?: number;
  waiting?: number;
  agrees?: boolean;
};
export type DomainEntitiesFinanceLedgerFinanceExpenseBalancesDto = {
  asOf?: string;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  rows?: DomainEntitiesFinanceLedgerFinanceExpenseBalanceDto[] | null;
  agrees?: boolean;
};
export type DomainEntitiesFinanceLedgerFinanceCompanyKind = 0 | 1;
export type DomainEntitiesFinanceLedgerFinanceStockCostMethod = 0 | 1;
export type DomainEntitiesFinanceLedgerFinancePeriodStatus = 0 | 1 | 2;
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
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 36 | 37;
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
export type DomainEntitiesFinanceLedgerFinanceItemArea = 0 | 1 | 2 | 3;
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
export type DomainEntitiesFinanceLedgerFinancePettyCashBoxDto = {
  id?: string;
  name?: string | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  fixedAmount?: number;
  paymentLimit?: number | null;
  keeperId?: string;
  keeper?: string | null;
  isClosed?: boolean;
  version?: number;
  inBooks?: number;
  ledger?: number;
  notInBooks?: number;
  inBox?: number;
  lastCount?: string | null;
};
export type DomainEntitiesFinanceLedgerSaveFinancePettyCashBoxRequest = {
  name?: string | null;
  currencyId?: string;
  fixedAmount?: number;
  keeperId?: string;
  isClosed?: boolean;
  version?: number;
};
export type DomainEntitiesFinanceLedgerFinanceExpenseMoveDto = {
  id?: string;
  entryId?: string;
  entryNumber?: number;
  date?: string;
  description?: string | null;
  account?: string | null;
  category?: string | null;
  currencyAmount?: number;
  currency?: string | null;
  amount?: number;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceExpenseMoveDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceExpenseMoveDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceProjectDto = {
  id?: string;
  code?: string | null;
  name?: string | null;
  rndProjectId?: string | null;
  rndProject?: string | null;
  budget?: number | null;
  spentBefore?: number | null;
  capitaliseFrom?: string | null;
  capitalAccount?: string | null;
  isClosed?: boolean;
  version?: number;
  cost?: number;
  expensed?: number;
  capital?: number;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceProjectDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceProjectDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerSaveFinanceProjectRequest = {
  code?: string | null;
  name?: string | null;
  rndProjectId?: string | null;
  budget?: number | null;
  spentBefore?: number | null;
  version?: number;
};
export type DomainEntitiesFinanceLedgerFinanceProjectCostDto = {
  category?: string | null;
  account?: string | null;
  isAsset?: boolean;
  amount?: number;
};
export type DomainEntitiesFinanceLedgerFinanceProjectDetailDto = {
  id?: string;
  code?: string | null;
  name?: string | null;
  rndProjectId?: string | null;
  rndProject?: string | null;
  budget?: number | null;
  spentBefore?: number | null;
  capitaliseFrom?: string | null;
  capitalAccount?: string | null;
  isClosed?: boolean;
  version?: number;
  cost?: number;
  expensed?: number;
  capital?: number;
  byType?: DomainEntitiesFinanceLedgerFinanceProjectCostDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceServiceMemoDto = {
  id?: string;
  number?: string | null;
  provider?: string | null;
  agreed?: number;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
};
export type DomainEntitiesFinanceLedgerFinancePrepaidCostDto = {
  id?: string;
  name?: string | null;
  supplier?: string | null;
  documentId?: string;
  document?: string | null;
  account?: string | null;
  project?: string | null;
  firstMonth?: string;
  months?: number;
  total?: number;
  used?: number;
  left?: number;
  isStopped?: boolean;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinancePrepaidCostDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinancePrepaidCostDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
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
  useGetApiV1FinanceLedgerCompaniesByCompanyIdMyExpensesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdMyExpensesQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdMyExpensesAndIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdMyExpensesAndIdQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdQuery,
  usePutApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdSubmitMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdExpenseClaimsAndIdRejectMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdExpenseDocumentsAndIdWithdrawMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdExpenseEmployeesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdExpenseEmployeesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdExpenseReceiptsMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdExpenseReceiptsAndIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdExpenseReceiptsAndIdQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesAndIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesAndIdQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesAndIdRejectMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvancesAndIdPayMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsAndIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsAndIdQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdStaffAdvanceReturnsAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdExpenseChoicesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdExpenseChoicesQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdExpenseAccountsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdExpenseAccountsQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdExpenseCategoriesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdExpenseCategoriesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdExpenseCategoriesMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdExpenseCategoriesUsualMutation,
  usePutApiV1FinanceLedgerCompaniesByCompanyIdExpenseCategoriesAndIdMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsHistoryQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsHistoryQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdExpenseSettingsAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdTravelAllowancesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdTravelAllowancesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTravelAllowancesMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTravelAllowancesAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTravelAllowancesAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdExpenseBalancesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdExpenseBalancesQuery,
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
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashAndIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashAndIdQuery,
  usePutApiV1FinanceLedgerCompaniesByCompanyIdPettyCashAndIdMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashAndIdHistoryQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashAndIdHistoryQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashKeepersQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashKeepersQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashDocumentsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashDocumentsQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashDocumentsAndIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPettyCashDocumentsAndIdQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashVouchersMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashVouchersAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashVouchersAndIdRejectMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashTopUpsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashBankingsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashTransfersAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashTransfersAndIdRejectMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashCountsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashCountsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPettyCashCountsAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdProjectsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdProjectsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdProjectsMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdProjectsAndIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdProjectsAndIdQuery,
  usePutApiV1FinanceLedgerCompaniesByCompanyIdProjectsAndIdMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdProjectsAndIdHistoryQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdProjectsAndIdHistoryQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdProjectResearchOptionsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdProjectResearchOptionsQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdProjectDecisionsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdProjectDecisionsQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdProjectDecisionsAndIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdProjectDecisionsAndIdQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdProjectCapitalisationsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdProjectEndingsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdProjectDecisionsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdProjectDecisionsAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsAndIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsAndIdQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdServiceBillsAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdServiceBillMemosQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdServiceBillMemosQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPrepaidCostsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPrepaidCostsQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPrepaidCostsAndIdHistoryQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPrepaidCostsAndIdHistoryQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsAndIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsAndIdQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPrepaidEndsAndIdRejectMutation,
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
