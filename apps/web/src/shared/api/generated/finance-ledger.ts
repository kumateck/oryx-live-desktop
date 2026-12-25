import { api } from "../base-api";
const injectedRtkApi = api.injectEndpoints({
  endpoints: (build) => ({
    getApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesAndIdRules:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesAndIdRulesApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesAndIdRulesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/asset-classes/${queryArg.id}/rules`,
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
    postApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesAndIdRules:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesAndIdRulesApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesAndIdRulesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/asset-classes/${queryArg.id}/rules`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerAskFinanceAssetRulesRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdAssetClassRulesAndRuleIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetClassRulesAndRuleIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetClassRulesAndRuleIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/asset-class-rules/${queryArg.ruleId}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdAssetClassRulesAndRuleIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetClassRulesAndRuleIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetClassRulesAndRuleIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/asset-class-rules/${queryArg.ruleId}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdLeaseRules: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/lease-rules`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdLeaseRules: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/lease-rules`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerAskFinanceAssetRulesRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesHistory: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesHistoryApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesHistoryApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/lease-rules/history`,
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
    postApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesAndRuleIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesAndRuleIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesAndRuleIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/lease-rules/${queryArg.ruleId}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesAndRuleIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesAndRuleIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesAndRuleIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/lease-rules/${queryArg.ruleId}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdAssetsOptions: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdAssetsOptionsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdAssetsOptionsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/assets/options`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdAssetsEquipment: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdAssetsEquipmentApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdAssetsEquipmentApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/assets/equipment`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdAssets: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdAssetsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdAssetsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/assets`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
          status: queryArg.status,
          classId: queryArg.classId,
          location: queryArg.location,
          searchQuery: queryArg.searchQuery,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndId: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/assets/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndId: build.mutation<
      PutApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdApiResponse,
      PutApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/assets/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesFinanceLedgerEditFinanceAssetRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdHistory: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdHistoryApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdHistoryApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/assets/${queryArg.id}/history`,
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
    getApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdSchedule: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdScheduleApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdScheduleApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/assets/${queryArg.id}/schedule`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdAssetsSchedulePreview:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsSchedulePreviewApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsSchedulePreviewApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/assets/schedule-preview`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerPreviewFinanceAssetRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdAssetsBuy: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsBuyApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsBuyApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/assets/buy`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceAssetRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdAssetsTakeOn: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsTakeOnApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsTakeOnApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/assets/take-on`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceAssetRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdCosts: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdCostsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdCostsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/assets/${queryArg.id}/costs`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerFinanceAssetChangeRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdPutInUse:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdPutInUseApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdPutInUseApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/assets/${queryArg.id}/put-in-use`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceAssetChangeRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdLife: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdLifeApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdLifeApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/assets/${queryArg.id}/life`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerFinanceAssetChangeRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdRevalue:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdRevalueApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdRevalueApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/assets/${queryArg.id}/revalue`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceAssetChangeRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdImpair: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdImpairApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdImpairApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/assets/${queryArg.id}/impair`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerFinanceAssetChangeRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdRestore:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdRestoreApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdRestoreApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/assets/${queryArg.id}/restore`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceAssetChangeRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdDispose:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdDisposeApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdDisposeApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/assets/${queryArg.id}/dispose`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceAssetChangeRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdMove: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdMoveApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdMoveApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/assets/${queryArg.id}/move`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerFinanceAssetChangeRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdAssetChanges: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdAssetChangesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdAssetChangesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/asset-changes`,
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
    postApiV1FinanceLedgerCompaniesByCompanyIdAssetChangesAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetChangesAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetChangesAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/asset-changes/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdAssetChangesAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetChangesAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetChangesAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/asset-changes/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdAssetClasses: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/asset-classes`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdAssetClasses: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/asset-classes`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceAssetClassRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesAndId: build.mutation<
      PutApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesAndIdApiResponse,
      PutApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesAndIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/asset-classes/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesFinanceLedgerSaveFinanceAssetClassRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdAssetProof: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdAssetProofApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdAssetProofApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/asset-proof`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdAssetMovement: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdAssetMovementApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdAssetMovementApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/asset-movement`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          from: queryArg["from"],
          to: queryArg.to,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdBankAccounts: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-accounts`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBankAccounts: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-accounts`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceBankAccountRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdNumber:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdNumberApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdNumberApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-accounts/${queryArg.id}/number`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-accounts/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-accounts/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    putApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdLimits:
      build.mutation<
        PutApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdLimitsApiResponse,
        PutApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdLimitsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-accounts/${queryArg.id}/limits`,
          method: "PUT",
          body: queryArg.domainEntitiesFinanceLedgerChangeFinanceBankLimitsRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdClose:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdCloseApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdCloseApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-accounts/${queryArg.id}/close`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceVersionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdBankDetails: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-details`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          partyId: queryArg.partyId,
          status: queryArg.status,
          endedToo: queryArg.endedToo,
          searchQuery: queryArg.searchQuery,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBankDetails: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-details`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinancePartyBankDetailRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsAndIdNumber:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsAndIdNumberApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsAndIdNumberApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-details/${queryArg.id}/number`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-details/${queryArg.id}/approve`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerApproveFinancePartyBankDetailRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-details/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsAndIdEnd:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsAndIdEndApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsAndIdEndApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-details/${queryArg.id}/end`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceReasonRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdReceipts: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdReceiptsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdReceiptsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/receipts`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          bankAccountId: queryArg.bankAccountId,
          searchQuery: queryArg.searchQuery,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdReceipts: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdReceiptsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdReceiptsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/receipts`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceReceiptRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdReceiptsAndIdReturn:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdReceiptsAndIdReturnApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdReceiptsAndIdReturnApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/receipts/${queryArg.id}/return`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerReturnFinancePaymentRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdBankTransfers: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdBankTransfersApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdBankTransfersApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-transfers`,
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
    postApiV1FinanceLedgerCompaniesByCompanyIdBankTransfers: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdBankTransfersApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdBankTransfersApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-transfers`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerRecordFinanceBankTransferRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdStatements:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdStatementsApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdStatementsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-accounts/${queryArg.id}/statements`,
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
    postApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdStatements:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdStatementsApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdStatementsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-accounts/${queryArg.id}/statements`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerImportFinanceBankStatementRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdStatementsPreview:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdStatementsPreviewApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdStatementsPreviewApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-accounts/${queryArg.id}/statements/preview`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerImportFinanceBankStatementRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdLines:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdLinesApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdLinesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-accounts/${queryArg.id}/lines`,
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
    getApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdLedgerLines:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdLedgerLinesApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdLedgerLinesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-accounts/${queryArg.id}/ledger-lines`,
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
    getApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdMatches:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdMatchesApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdMatchesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-accounts/${queryArg.id}/matches`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
          params: {
            undoneToo: queryArg.undoneToo,
            page: queryArg.page,
            pageSize: queryArg.pageSize,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdMatches:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdMatchesApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdMatchesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-accounts/${queryArg.id}/matches`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerMatchFinanceBankLinesRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdMatchesAccept:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdMatchesAcceptApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdMatchesAcceptApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-accounts/${queryArg.id}/matches/accept`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerAcceptFinanceBankSuggestionsRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBankMatchesAndIdUndo:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankMatchesAndIdUndoApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankMatchesAndIdUndoApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-matches/${queryArg.id}/undo`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceReasonRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBankLinesAndIdCost:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankLinesAndIdCostApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankLinesAndIdCostApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-lines/${queryArg.id}/cost`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerPostFinanceBankCostRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBankLinesAndIdExplain:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankLinesAndIdExplainApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankLinesAndIdExplainApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-lines/${queryArg.id}/explain`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceReasonRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdReport:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdReportApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdReportApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-accounts/${queryArg.id}/report`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
          params: {
            asOf: queryArg.asOf,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdReconciliations:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdReconciliationsApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdReconciliationsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-accounts/${queryArg.id}/reconciliations`,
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
    postApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdReconciliations:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdReconciliationsApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdReconciliationsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-accounts/${queryArg.id}/reconciliations`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerPrepareFinanceBankReconciliationRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdBankReconciliationsAndIdReport:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdBankReconciliationsAndIdReportApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdBankReconciliationsAndIdReportApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-reconciliations/${queryArg.id}/report`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBankReconciliationsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankReconciliationsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankReconciliationsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-reconciliations/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBankReconciliationsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankReconciliationsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankReconciliationsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-reconciliations/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBankReconciliationsAndIdReopen:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankReconciliationsAndIdReopenApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankReconciliationsAndIdReopenApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-reconciliations/${queryArg.id}/reopen`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceReasonRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdCashPosition: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdCashPositionApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdCashPositionApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/cash-position`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdBudgets: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budgets`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          year: queryArg.year,
          kind: queryArg.kind,
          status: queryArg.status,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBudgets: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budgets`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceBudgetRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndId: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budgets/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdExport: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdExportApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdExportApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budgets/${queryArg.id}/export`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparison: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparisonApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparisonApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budget-comparison`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          year: queryArg.year,
          fromMonth: queryArg.fromMonth,
          toMonth: queryArg.toMonth,
          costCentreId: queryArg.costCentreId,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparisonOwn: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparisonOwnApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparisonOwnApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budget-comparison/own`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          year: queryArg.year,
          fromMonth: queryArg.fromMonth,
          toMonth: queryArg.toMonth,
          costCentreId: queryArg.costCentreId,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparisonMonths:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparisonMonthsApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparisonMonthsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budget-comparison/months`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
          params: {
            year: queryArg.year,
            accountId: queryArg.accountId,
            costCentreId: queryArg.costCentreId,
            withoutCostCentre: queryArg.withoutCostCentre,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparisonOwnMonths:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparisonOwnMonthsApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparisonOwnMonthsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budget-comparison/own/months`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
          params: {
            year: queryArg.year,
            accountId: queryArg.accountId,
            costCentreId: queryArg.costCentreId,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecasts: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budget-forecasts`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceForecastRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBudgetTransfers: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetTransfersApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetTransfersApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budget-transfers`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceBudgetTransferRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdImport:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdImportApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdImportApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budgets/${queryArg.id}/import`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerImportFinanceBudgetRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    putApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdLines: build.mutation<
      PutApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdLinesApiResponse,
      PutApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdLinesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budgets/${queryArg.id}/lines`,
        method: "PUT",
        body: queryArg.domainEntitiesFinanceLedgerSetFinanceBudgetLineRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    deleteApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdLinesLineId:
      build.mutation<
        DeleteApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdLinesLineIdApiResponse,
        DeleteApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdLinesLineIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budgets/${queryArg.id}/lines/${queryArg.lineId}`,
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
    postApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdDiscard:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdDiscardApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdDiscardApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budgets/${queryArg.id}/discard`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceBudgetVersionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdSubmit:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdSubmitApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdSubmitApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budgets/${queryArg.id}/submit`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceBudgetVersionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    putApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdLines:
      build.mutation<
        PutApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdLinesApiResponse,
        PutApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdLinesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budget-forecasts/${queryArg.id}/lines`,
          method: "PUT",
          body: queryArg.domainEntitiesFinanceLedgerSetFinanceBudgetLineRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    deleteApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdLinesLineId:
      build.mutation<
        DeleteApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdLinesLineIdApiResponse,
        DeleteApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdLinesLineIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budget-forecasts/${queryArg.id}/lines/${queryArg.lineId}`,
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
    postApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdDiscard:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdDiscardApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdDiscardApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budget-forecasts/${queryArg.id}/discard`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceBudgetVersionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdSubmit:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdSubmitApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdSubmitApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budget-forecasts/${queryArg.id}/submit`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceBudgetVersionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budgets/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budgets/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budget-forecasts/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budget-forecasts/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBudgetTransfersAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetTransfersAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetTransfersAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budget-transfers/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBudgetTransfersAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetTransfersAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetTransfersAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budget-transfers/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdBudgetRules: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetRulesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetRulesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budget-rules`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBudgetRules: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetRulesApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetRulesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budget-rules`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerSetFinanceBudgetRuleRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBudgetRulesAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetRulesAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetRulesAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budget-rules/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBudgetRulesAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetRulesAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetRulesAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budget-rules/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdBudgetCommitments: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetCommitmentsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetCommitmentsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/budget-commitments`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          outcome: queryArg.outcome,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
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
    getApiV1FinanceLedgerCompaniesByCompanyIdCollections: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/collections`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdNotes:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdNotesApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdNotesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/collections/customers/${queryArg.partyId}/notes`,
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
    postApiV1FinanceLedgerCompaniesByCompanyIdCollectionsNotes: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsNotesApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsNotesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/collections/notes`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceCollectionNoteRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCollectionsPromises:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsPromisesApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsPromisesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/collections/promises`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerCreateFinancePromiseRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCollectionsPromisesAndIdCancel:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsPromisesAndIdCancelApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsPromisesAndIdCancelApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/collections/promises/${queryArg.id}/cancel`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdCollectionsReminderLevels:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsReminderLevelsApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsReminderLevelsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/collections/reminder-levels`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCollectionsReminderLevels:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsReminderLevelsApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsReminderLevelsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/collections/reminder-levels`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerSaveFinanceReminderLevelRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCollectionsReminderLevelsUsual:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsReminderLevelsUsualApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsReminderLevelsUsualApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/collections/reminder-levels/usual`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdCollectionsReminders: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsRemindersApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsRemindersApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/collections/reminders`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          partyId: queryArg.partyId,
          status: queryArg.status,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCollectionsReminders:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsRemindersApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsRemindersApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/collections/reminders`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerPrepareFinanceReminderRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdReminderDraft:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdReminderDraftApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdReminderDraftApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/collections/customers/${queryArg.partyId}/reminder-draft`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
          params: {
            level: queryArg.level,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCollectionsRemindersAndIdSent:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsRemindersAndIdSentApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsRemindersAndIdSentApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/collections/reminders/${queryArg.id}/sent`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerConfirmFinanceReminderRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCollectionsRemindersAndIdCancel:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsRemindersAndIdCancelApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsRemindersAndIdCancelApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/collections/reminders/${queryArg.id}/cancel`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdStatement:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdStatementApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdStatementApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/collections/customers/${queryArg.partyId}/statement`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
          params: {
            from: queryArg["from"],
            to: queryArg.to,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdStatementExport:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdStatementExportApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdStatementExportApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/collections/customers/${queryArg.partyId}/statement/export`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
          params: {
            from: queryArg["from"],
            to: queryArg.to,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdDisputes: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdDisputesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdDisputesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/disputes`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          partyId: queryArg.partyId,
          status: queryArg.status,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdDisputes: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdDisputesApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdDisputesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/disputes`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerOpenFinanceDisputeRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdDisputesAndIdAssign:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdDisputesAndIdAssignApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdDisputesAndIdAssignApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/disputes/${queryArg.id}/assign`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerAssignFinanceDisputeRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdDisputesAndIdSettle:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdDisputesAndIdSettleApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdDisputesAndIdSettleApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/disputes/${queryArg.id}/settle`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerSettleFinanceDisputeRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdCostCentres: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdCostCentresApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdCostCentresApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/cost-centres`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCostCentres: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdCostCentresApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdCostCentresApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/cost-centres`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceCostCentreRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdCostCentresChoices: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdCostCentresChoicesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdCostCentresChoicesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/cost-centres/choices`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1FinanceLedgerCompaniesByCompanyIdCostCentresAndId: build.mutation<
      PutApiV1FinanceLedgerCompaniesByCompanyIdCostCentresAndIdApiResponse,
      PutApiV1FinanceLedgerCompaniesByCompanyIdCostCentresAndIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/cost-centres/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesFinanceLedgerEditFinanceCostCentreRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdCreditCustomers: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdCreditCustomersApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdCreditCustomersApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/credit/customers`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          searchQuery: queryArg.searchQuery,
          onHold: queryArg.onHold,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdCreditLimits: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdCreditLimitsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdCreditLimitsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/credit/limits`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          partyId: queryArg.partyId,
          status: queryArg.status,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCreditLimits: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLimitsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLimitsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/credit/limits`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerAskFinanceCreditLimitRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCreditLimitsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLimitsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLimitsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/credit/limits/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCreditLimitsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLimitsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLimitsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/credit/limits/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdCreditReleases: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/credit/releases`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          partyId: queryArg.partyId,
          status: queryArg.status,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCreditReleases: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/credit/releases`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerAskFinanceCreditReleaseRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/credit/releases/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/credit/releases/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesAndIdEnd:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesAndIdEndApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesAndIdEndApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/credit/releases/${queryArg.id}/end`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdCreditChecks: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdCreditChecksApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdCreditChecksApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/credit/checks`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          outcome: queryArg.outcome,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdCreditRule: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdCreditRuleApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdCreditRuleApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/credit/rule`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCreditRule: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdCreditRuleApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdCreditRuleApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/credit/rule`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerAskFinanceCreditRuleRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCreditRuleAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdCreditRuleAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdCreditRuleAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/credit/rule/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCreditRuleAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdCreditRuleAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdCreditRuleAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/credit/rule/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerDeliveriesByKindAndIdCredit: build.query<
      GetApiV1FinanceLedgerDeliveriesByKindAndIdCreditApiResponse,
      GetApiV1FinanceLedgerDeliveriesByKindAndIdCreditApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/delivery", id: queryArg.kind }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/deliveries/${queryArg.kind}/${queryArg.id}/credit`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdDailyWork: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdDailyWorkApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdDailyWorkApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/daily-work`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1FinanceLedgerCompaniesByCompanyIdDailyWorkAndArea: build.mutation<
      PutApiV1FinanceLedgerCompaniesByCompanyIdDailyWorkAndAreaApiResponse,
      PutApiV1FinanceLedgerCompaniesByCompanyIdDailyWorkAndAreaApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/daily-work/${queryArg.area}`,
        method: "PUT",
        body: queryArg.domainEntitiesFinanceLedgerSwitchFinanceDailyAreaRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdDailyFacts: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdDailyFactsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdDailyFactsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/daily-facts`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          area: queryArg.area,
          status: queryArg.status,
          searchQuery: queryArg.searchQuery,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdDailyFactsAndIdSettle:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdDailyFactsAndIdSettleApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdDailyFactsAndIdSettleApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/daily-facts/${queryArg.id}/settle`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerSettleFinanceDailyFactRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdDailyCheck: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdDailyCheckApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdDailyCheckApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/daily-check`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdDailyCheck: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdDailyCheckApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdDailyCheckApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/daily-check`,
        method: "POST",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdDailyCheckRecord: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdDailyCheckRecordApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdDailyCheckRecordApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/daily-check/record`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerRecordMissingFinanceFactRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdDailyPayments: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdDailyPaymentsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdDailyPaymentsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/daily-payments`,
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
    getApiV1FinanceLedgerCompaniesByCompanyIdDailyPaymentsBankAccounts:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdDailyPaymentsBankAccountsApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdDailyPaymentsBankAccountsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/daily-payments/bank-accounts`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdDailyPaymentsAndIdConfirm:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdDailyPaymentsAndIdConfirmApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdDailyPaymentsAndIdConfirmApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/daily-payments/${queryArg.id}/confirm`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerConfirmFinancePaymentRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdBatchHours: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/batch-hours`,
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
    postApiV1FinanceLedgerCompaniesByCompanyIdBatchHours: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/batch-hours`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceBatchHoursRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursBatches: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursBatchesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursBatchesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/batch-hours/batches`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursWorkCentres: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursWorkCentresApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursWorkCentresApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/batch-hours/work-centres`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/batch-hours/${queryArg.id}/approve`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/batch-hours/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdGroupDealings: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/group-dealings`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          status: queryArg.status,
          kind: queryArg.kind,
          searchQuery: queryArg.searchQuery,
          open: queryArg.open,
          otherCompanyId: queryArg.otherCompanyId,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdGroupDealings: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/group-dealings`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceDealingRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndId: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/group-dealings/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsPartners: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsPartnersApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsPartnersApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/group-dealings/partners`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsStock: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsStockApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsStockApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/group-dealings/stock`,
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
    postApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/group-dealings/${queryArg.id}/approve`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDealingStepRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdAccept:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdAcceptApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdAcceptApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/group-dealings/${queryArg.id}/accept`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerAcceptFinanceDealingRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdDispute:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdDisputeApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdDisputeApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/group-dealings/${queryArg.id}/dispute`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDealingStepRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdAnswer:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdAnswerApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdAnswerApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/group-dealings/${queryArg.id}/answer`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDealingStepRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdWithdraw:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdWithdrawApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdWithdrawApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/group-dealings/${queryArg.id}/withdraw`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDealingStepRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdCancellation:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdCancellationApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdCancellationApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/group-dealings/${queryArg.id}/cancellation`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerCancelFinanceDealingRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdCancellationAnswer:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdCancellationAnswerApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdCancellationAnswerApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/group-dealings/${queryArg.id}/cancellation/answer`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerAnswerFinanceDealingCancellationRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdDepreciation: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdDepreciationApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdDepreciationApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/depreciation`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdDepreciation: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdDepreciationApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdDepreciationApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/depreciation`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerFinanceAssetRunRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdDepreciationAndId: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdDepreciationAndIdApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdDepreciationAndIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/depreciation/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdDepreciationPreview:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdDepreciationPreviewApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdDepreciationPreviewApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/depreciation/preview`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceAssetRunRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdDepreciationAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdDepreciationAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdDepreciationAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/depreciation/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdDepreciationAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdDepreciationAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdDepreciationAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/depreciation/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBook: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/asset-tax-book`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          year: queryArg.year,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookOpenings:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookOpeningsApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookOpeningsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/asset-tax-book/openings`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerCreateFinanceAssetTaxOpeningRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    deleteApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookOpeningsAndId:
      build.mutation<
        DeleteApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookOpeningsAndIdApiResponse,
        DeleteApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookOpeningsAndIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/asset-tax-book/openings/${queryArg.id}`,
          method: "DELETE",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookYearsAndYear:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookYearsAndYearApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookYearsAndYearApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/asset-tax-book/years/${queryArg.year}`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookYearsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookYearsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookYearsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/asset-tax-book/years/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookYearsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookYearsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookYearsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/asset-tax-book/years/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdAssetCounts: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/asset-counts`,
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
    postApiV1FinanceLedgerCompaniesByCompanyIdAssetCounts: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/asset-counts`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceAssetCountRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsAndId: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsAndIdApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsAndIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/asset-counts/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsAndIdLines:
      build.mutation<
        PutApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsAndIdLinesApiResponse,
        PutApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsAndIdLinesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/asset-counts/${queryArg.id}/lines`,
          method: "PUT",
          body: queryArg.domainEntitiesFinanceLedgerCountFinanceAssetRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/asset-counts/${queryArg.id}/approve`,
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
    getApiV1FinanceLedgerCompaniesByCompanyIdGroupGoods: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdGroupGoodsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdGroupGoodsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/group-goods`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          open: queryArg.open,
          searchQuery: queryArg.searchQuery,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdGroupGoodsAndLotIdReceivedBatches:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdGroupGoodsAndLotIdReceivedBatchesApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdGroupGoodsAndLotIdReceivedBatchesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/group-goods/${queryArg.lotId}/received-batches`,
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
    postApiV1FinanceLedgerCompaniesByCompanyIdGroupGoodsAndLotIdLinks:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdGroupGoodsAndLotIdLinksApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdGroupGoodsAndLotIdLinksApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/group-goods/${queryArg.lotId}/links`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerLinkFinanceGroupGoodsRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdGroupGoodsLinksAndIdUndo:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdGroupGoodsLinksAndIdUndoApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdGroupGoodsLinksAndIdUndoApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/group-goods/links/${queryArg.id}/undo`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerUndoFinanceGroupGoodsLinkRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerGroups: build.query<
      GetApiV1FinanceLedgerGroupsApiResponse,
      GetApiV1FinanceLedgerGroupsApiArg
    >({
      providesTags: [{ type: "finance-ledger/group", id: "LIST" }, { type: "finance-ledger", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerGroups: build.mutation<
      PostApiV1FinanceLedgerGroupsApiResponse,
      PostApiV1FinanceLedgerGroupsApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "finance-ledger/group", id: "LIST" }, { type: "finance-ledger", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceGroupRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1FinanceLedgerGroupsByGroupId: build.mutation<
      PutApiV1FinanceLedgerGroupsByGroupIdApiResponse,
      PutApiV1FinanceLedgerGroupsByGroupIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/group", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/group", id: queryArg.groupId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}`,
        method: "PUT",
        body: queryArg.domainEntitiesFinanceLedgerEditFinanceGroupRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    deleteApiV1FinanceLedgerGroupsByGroupId: build.mutation<
      DeleteApiV1FinanceLedgerGroupsByGroupIdApiResponse,
      DeleteApiV1FinanceLedgerGroupsByGroupIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/group", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/group", id: queryArg.groupId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}`,
        method: "DELETE",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerGroupsByGroupIdPeople: build.query<
      GetApiV1FinanceLedgerGroupsByGroupIdPeopleApiResponse,
      GetApiV1FinanceLedgerGroupsByGroupIdPeopleApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/group", id: queryArg.groupId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/people`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          searchQuery: queryArg.searchQuery,
        },
      }),
    }),
    putApiV1FinanceLedgerGroupsByGroupIdPeople: build.mutation<
      PutApiV1FinanceLedgerGroupsByGroupIdPeopleApiResponse,
      PutApiV1FinanceLedgerGroupsByGroupIdPeopleApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/group", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/group", id: queryArg.groupId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/people`,
        method: "PUT",
        body: queryArg.domainEntitiesFinanceLedgerSetFinanceMembersRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerGroupsByGroupIdCompanies: build.mutation<
      PostApiV1FinanceLedgerGroupsByGroupIdCompaniesApiResponse,
      PostApiV1FinanceLedgerGroupsByGroupIdCompaniesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/group", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/group", id: queryArg.groupId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/companies`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerAddFinanceGroupCompanyRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerGroupsByGroupIdOwnership: build.mutation<
      PostApiV1FinanceLedgerGroupsByGroupIdOwnershipApiResponse,
      PostApiV1FinanceLedgerGroupsByGroupIdOwnershipApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/group", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/group", id: queryArg.groupId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/ownership`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceOwnershipChangeRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerGroupsByGroupIdOwnershipAndIdApprove: build.mutation<
      PostApiV1FinanceLedgerGroupsByGroupIdOwnershipAndIdApproveApiResponse,
      PostApiV1FinanceLedgerGroupsByGroupIdOwnershipAndIdApproveApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/group", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/group", id: queryArg.groupId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/ownership/${queryArg.id}/approve`,
        method: "POST",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerGroupsByGroupIdOwnershipAndIdReject: build.mutation<
      PostApiV1FinanceLedgerGroupsByGroupIdOwnershipAndIdRejectApiResponse,
      PostApiV1FinanceLedgerGroupsByGroupIdOwnershipAndIdRejectApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/group", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/group", id: queryArg.groupId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/ownership/${queryArg.id}/reject`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerGroupsByGroupIdRates: build.query<
      GetApiV1FinanceLedgerGroupsByGroupIdRatesApiResponse,
      GetApiV1FinanceLedgerGroupsByGroupIdRatesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/group", id: queryArg.groupId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/rates`,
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
    postApiV1FinanceLedgerGroupsByGroupIdRates: build.mutation<
      PostApiV1FinanceLedgerGroupsByGroupIdRatesApiResponse,
      PostApiV1FinanceLedgerGroupsByGroupIdRatesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/group", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/group", id: queryArg.groupId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/rates`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceGroupRateRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerGroupsByGroupIdRatesAndIdApprove: build.mutation<
      PostApiV1FinanceLedgerGroupsByGroupIdRatesAndIdApproveApiResponse,
      PostApiV1FinanceLedgerGroupsByGroupIdRatesAndIdApproveApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/group", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/group", id: queryArg.groupId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/rates/${queryArg.id}/approve`,
        method: "POST",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerGroupsByGroupIdRatesAndIdReject: build.mutation<
      PostApiV1FinanceLedgerGroupsByGroupIdRatesAndIdRejectApiResponse,
      PostApiV1FinanceLedgerGroupsByGroupIdRatesAndIdRejectApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/group", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/group", id: queryArg.groupId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/rates/${queryArg.id}/reject`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerGroupsByGroupIdInflation: build.query<
      GetApiV1FinanceLedgerGroupsByGroupIdInflationApiResponse,
      GetApiV1FinanceLedgerGroupsByGroupIdInflationApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/group", id: queryArg.groupId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/inflation`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1FinanceLedgerGroupsByGroupIdInflation: build.mutation<
      PutApiV1FinanceLedgerGroupsByGroupIdInflationApiResponse,
      PutApiV1FinanceLedgerGroupsByGroupIdInflationApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/group", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/group", id: queryArg.groupId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/inflation`,
        method: "PUT",
        body: queryArg.domainEntitiesFinanceLedgerSetFinanceGroupInflationRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerGroupsByGroupIdAccounts: build.query<
      GetApiV1FinanceLedgerGroupsByGroupIdAccountsApiResponse,
      GetApiV1FinanceLedgerGroupsByGroupIdAccountsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/group", id: queryArg.groupId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/accounts`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerGroupsByGroupIdAccounts: build.mutation<
      PostApiV1FinanceLedgerGroupsByGroupIdAccountsApiResponse,
      PostApiV1FinanceLedgerGroupsByGroupIdAccountsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/group", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/group", id: queryArg.groupId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/accounts`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceGroupAccountRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1FinanceLedgerGroupsByGroupIdAccountsAndId: build.mutation<
      PutApiV1FinanceLedgerGroupsByGroupIdAccountsAndIdApiResponse,
      PutApiV1FinanceLedgerGroupsByGroupIdAccountsAndIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/group", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/group", id: queryArg.groupId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/accounts/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesFinanceLedgerEditFinanceGroupAccountRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerGroupsByGroupIdCompaniesAndCompanyIdAccountMatches:
      build.query<
        GetApiV1FinanceLedgerGroupsByGroupIdCompaniesAndCompanyIdAccountMatchesApiResponse,
        GetApiV1FinanceLedgerGroupsByGroupIdCompaniesAndCompanyIdAccountMatchesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/companies/${queryArg.companyId}/account-matches`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    putApiV1FinanceLedgerGroupsByGroupIdCompaniesAndCompanyIdAccountMatches:
      build.mutation<
        PutApiV1FinanceLedgerGroupsByGroupIdCompaniesAndCompanyIdAccountMatchesApiResponse,
        PutApiV1FinanceLedgerGroupsByGroupIdCompaniesAndCompanyIdAccountMatchesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/companies/${queryArg.companyId}/account-matches`,
          method: "PUT",
          body: queryArg.domainEntitiesFinanceLedgerSetFinanceGroupAccountMatchesRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerGroupsByGroupIdBalances: build.query<
      GetApiV1FinanceLedgerGroupsByGroupIdBalancesApiResponse,
      GetApiV1FinanceLedgerGroupsByGroupIdBalancesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/group", id: queryArg.groupId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/balances`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
        },
      }),
    }),
    getApiV1FinanceLedgerGroupsByGroupIdEntries: build.query<
      GetApiV1FinanceLedgerGroupsByGroupIdEntriesApiResponse,
      GetApiV1FinanceLedgerGroupsByGroupIdEntriesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/group", id: queryArg.groupId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/entries`,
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
    postApiV1FinanceLedgerGroupsByGroupIdEntries: build.mutation<
      PostApiV1FinanceLedgerGroupsByGroupIdEntriesApiResponse,
      PostApiV1FinanceLedgerGroupsByGroupIdEntriesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/group", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/group", id: queryArg.groupId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/entries`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceGroupEntryRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerGroupsByGroupIdEntriesAndIdApprove: build.mutation<
      PostApiV1FinanceLedgerGroupsByGroupIdEntriesAndIdApproveApiResponse,
      PostApiV1FinanceLedgerGroupsByGroupIdEntriesAndIdApproveApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/group", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/group", id: queryArg.groupId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/entries/${queryArg.id}/approve`,
        method: "POST",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerGroupsByGroupIdEntriesAndIdReject: build.mutation<
      PostApiV1FinanceLedgerGroupsByGroupIdEntriesAndIdRejectApiResponse,
      PostApiV1FinanceLedgerGroupsByGroupIdEntriesAndIdRejectApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/group", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/group", id: queryArg.groupId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/entries/${queryArg.id}/reject`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerGroupsByGroupIdStatements: build.query<
      GetApiV1FinanceLedgerGroupsByGroupIdStatementsApiResponse,
      GetApiV1FinanceLedgerGroupsByGroupIdStatementsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/group", id: queryArg.groupId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/statements`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          from: queryArg["from"],
          to: queryArg.to,
        },
      }),
    }),
    getApiV1FinanceLedgerGroupsByGroupIdReports: build.query<
      GetApiV1FinanceLedgerGroupsByGroupIdReportsApiResponse,
      GetApiV1FinanceLedgerGroupsByGroupIdReportsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/group", id: queryArg.groupId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/reports`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerGroupsByGroupIdReports: build.mutation<
      PostApiV1FinanceLedgerGroupsByGroupIdReportsApiResponse,
      PostApiV1FinanceLedgerGroupsByGroupIdReportsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/group", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/group", id: queryArg.groupId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/reports`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerPrepareFinanceGroupReportRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerGroupsByGroupIdReportsAndId: build.query<
      GetApiV1FinanceLedgerGroupsByGroupIdReportsAndIdApiResponse,
      GetApiV1FinanceLedgerGroupsByGroupIdReportsAndIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/group", id: queryArg.groupId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/reports/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerGroupsByGroupIdReportsAndIdPublish: build.mutation<
      PostApiV1FinanceLedgerGroupsByGroupIdReportsAndIdPublishApiResponse,
      PostApiV1FinanceLedgerGroupsByGroupIdReportsAndIdPublishApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/group", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/group", id: queryArg.groupId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/reports/${queryArg.id}/publish`,
        method: "POST",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerGroupsByGroupIdReportsAndIdReject: build.mutation<
      PostApiV1FinanceLedgerGroupsByGroupIdReportsAndIdRejectApiResponse,
      PostApiV1FinanceLedgerGroupsByGroupIdReportsAndIdRejectApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/group", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/group", id: queryArg.groupId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/reports/${queryArg.id}/reject`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerGroupsByGroupIdStatementsExport: build.query<
      GetApiV1FinanceLedgerGroupsByGroupIdStatementsExportApiResponse,
      GetApiV1FinanceLedgerGroupsByGroupIdStatementsExportApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/group", id: queryArg.groupId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/groups/${queryArg.groupId}/statements/export`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          from: queryArg["from"],
          to: queryArg.to,
          reportId: queryArg.reportId,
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
    getApiV1FinanceLedgerCompaniesByCompanyIdLeasesOptions: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdLeasesOptionsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdLeasesOptionsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/leases/options`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdLeases: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdLeasesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdLeasesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/leases`,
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
    postApiV1FinanceLedgerCompaniesByCompanyIdLeases: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/leases`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceLeaseRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndId: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/leases/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdLeasesPreview: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesPreviewApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesPreviewApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/leases/preview`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerPreviewFinanceLeaseRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/leases/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdReject: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdRejectApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdRejectApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/leases/${queryArg.id}/reject`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdPayments:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdPaymentsApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdPaymentsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/leases/${queryArg.id}/payments`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceLeaseChangeRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdTerms: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdTermsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdTermsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/leases/${queryArg.id}/terms`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerFinanceLeaseChangeRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdEnd: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdEndApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdEndApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/leases/${queryArg.id}/end`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerFinanceLeaseChangeRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdLeaseChanges: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdLeaseChangesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdLeaseChangesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/lease-changes`,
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
    postApiV1FinanceLedgerCompaniesByCompanyIdLeaseChangesAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseChangesAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseChangesAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/lease-changes/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdLeaseChangesAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseChangesAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseChangesAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/lease-changes/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterest: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/lease-interest`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterest: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/lease-interest`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerFinanceAssetRunRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestAndId: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestAndIdApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestAndIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/lease-interest/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestPreview:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestPreviewApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestPreviewApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/lease-interest/preview`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceAssetRunRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/lease-interest/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/lease-interest/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdLeaseDisclosure: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdLeaseDisclosureApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdLeaseDisclosureApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/lease-disclosure`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          from: queryArg["from"],
          to: queryArg.to,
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
    getApiV1FinanceLedgerCompaniesByCompanyIdSettings: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdSettingsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdSettingsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/settings`,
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
    getApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesRates: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesRatesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesRatesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/credit-losses/rates`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesRates: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesRatesApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesRatesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/credit-losses/rates`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerAskFinanceLossRatesRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesRatesAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesRatesAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesRatesAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/credit-losses/rates/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesRatesAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesRatesAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesRatesAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/credit-losses/rates/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdCreditLosses: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/credit-losses`,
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
    postApiV1FinanceLedgerCompaniesByCompanyIdCreditLosses: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/credit-losses`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerPrepareFinanceLossRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesDraft: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesDraftApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesDraftApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/credit-losses/draft`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerPrepareFinanceLossRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/credit-losses/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/credit-losses/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdWriteOffs: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdWriteOffsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdWriteOffsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/write-offs`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          partyId: queryArg.partyId,
          status: queryArg.status,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdWriteOffs: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/write-offs`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerAskFinanceWriteOffRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdWriteOffsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/write-offs/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdWriteOffsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/write-offs/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdWriteOffRecoveries: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdWriteOffRecoveriesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdWriteOffRecoveriesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/write-off-recoveries`,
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
    postApiV1FinanceLedgerCompaniesByCompanyIdWriteOffRecoveries:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffRecoveriesApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffRecoveriesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/write-off-recoveries`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerAskFinanceWriteOffRecoveryRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdWriteOffRecoveriesAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffRecoveriesAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffRecoveriesAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/write-off-recoveries/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdWriteOffRecoveriesAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffRecoveriesAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffRecoveriesAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/write-off-recoveries/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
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
    getApiV1FinanceLedgerCompaniesByCompanyIdPaymentChoices: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPaymentChoicesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPaymentChoicesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payment-choices`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          dueTo: queryArg.dueTo,
          payDate: queryArg.payDate,
          method: queryArg.method,
          currencyId: queryArg.currencyId,
          partyId: queryArg.partyId,
          searchQuery: queryArg.searchQuery,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdPaymentHolds: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPaymentHoldsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPaymentHoldsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payment-holds`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          releasedToo: queryArg.releasedToo,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPaymentHolds: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentHoldsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentHoldsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payment-holds`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinancePaymentHoldRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPaymentHoldsAndIdRelease:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentHoldsAndIdReleaseApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentHoldsAndIdReleaseApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payment-holds/${queryArg.id}/release`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceReasonRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdPaymentRuns: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payment-runs`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          status: queryArg.status,
          unfinished: queryArg.unfinished,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPaymentRuns: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payment-runs`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinancePaymentRunRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndId: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payment-runs/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payment-runs/${queryArg.id}/approve`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerApproveFinancePaymentRunRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payment-runs/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdBankFile:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdBankFileApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdBankFileApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payment-runs/${queryArg.id}/bank-file`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerMakeFinancePaymentFileRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdBankFileCheck:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdBankFileCheckApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdBankFileCheckApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payment-runs/${queryArg.id}/bank-file/check`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerCheckFinancePaymentFileRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdSend:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdSendApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdSendApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payment-runs/${queryArg.id}/send`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerSendFinancePaymentsRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPaymentsConfirm: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentsConfirmApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentsConfirmApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payments/confirm`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerConfirmFinancePaymentsPaidRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPaymentsAndIdFail: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentsAndIdFailApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentsAndIdFailApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payments/${queryArg.id}/fail`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerFinanceReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPaymentsAndIdReturn:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentsAndIdReturnApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentsAndIdReturnApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payments/${queryArg.id}/return`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerReturnFinancePaymentRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdPaymentSettings: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPaymentSettingsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPaymentSettingsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payment-settings`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPaymentSettings: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentSettingsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentSettingsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payment-settings`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerAskFinancePaymentSettingsRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPaymentSettingsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentSettingsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentSettingsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payment-settings/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPaymentSettingsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentSettingsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentSettingsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payment-settings/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdFileSetups:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdFileSetupsApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdFileSetupsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-accounts/${queryArg.id}/file-setups`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdFileSetups:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdFileSetupsApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdFileSetupsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-accounts/${queryArg.id}/file-setups`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerAskFinancePaymentFileSetupRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBankFileSetupsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankFileSetupsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankFileSetupsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-file-setups/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdBankFileSetupsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankFileSetupsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdBankFileSetupsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/bank-file-setups/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdWaitingReceipts: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdWaitingReceiptsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdWaitingReceiptsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/waiting-receipts`,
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
    postApiV1FinanceLedgerCompaniesByCompanyIdWaitingReceiptsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdWaitingReceiptsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdWaitingReceiptsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/waiting-receipts/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdWaitingReceiptsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdWaitingReceiptsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdWaitingReceiptsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/waiting-receipts/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdWaitingBankTransfers: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdWaitingBankTransfersApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdWaitingBankTransfersApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/waiting-bank-transfers`,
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
    postApiV1FinanceLedgerCompaniesByCompanyIdWaitingBankTransfersAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdWaitingBankTransfersAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdWaitingBankTransfersAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/waiting-bank-transfers/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdWaitingBankTransfersAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdWaitingBankTransfersAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdWaitingBankTransfersAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/waiting-bank-transfers/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdPayrollRuns: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollRunsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollRunsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payroll/runs`,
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
    getApiV1FinanceLedgerCompaniesByCompanyIdPayrollRunsAndId: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollRunsAndIdApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollRunsAndIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payroll/runs/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdPayrollOryxRuns: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollOryxRunsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollOryxRunsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payroll/oryx-runs`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPayrollOryxRuns: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollOryxRunsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollOryxRunsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payroll/oryx-runs`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerImportFinancePayrollRunRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdPayrollSheetTemplate: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollSheetTemplateApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollSheetTemplateApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payroll/sheet-template`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPayrollSheets: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSheetsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSheetsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payroll/sheets`,
        method: "POST",
        body: queryArg.body,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPayrollRunsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollRunsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollRunsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payroll/runs/${queryArg.id}/approve`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPayrollRunsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollRunsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollRunsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payroll/runs/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdPayrollDebtsAgeing: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollDebtsAgeingApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollDebtsAgeingApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payroll/debts/ageing`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
          loans: queryArg.loans,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdPayrollDebts: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollDebtsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollDebtsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payroll/debts`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
          loans: queryArg.loans,
          partyId: queryArg.partyId,
          unnamed: queryArg.unnamed,
          settledToo: queryArg.settledToo,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          matchWith: queryArg.matchWith,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdPayrollDebtsAndIdMatches:
      build.query<
        GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollDebtsAndIdMatchesApiResponse,
        GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollDebtsAndIdMatchesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payroll/debts/${queryArg.id}/matches`,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetup: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payroll/setup`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupItems: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupItemsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupItemsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payroll/setup/items`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerSaveFinancePayItemRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupUsualItems:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupUsualItemsApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupUsualItemsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payroll/setup/usual-items`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupDepartments:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupDepartmentsApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupDepartmentsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payroll/setup/departments`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerSaveFinancePayDepartmentRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupSmallestGroup:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupSmallestGroupApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupSmallestGroupApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payroll/setup/smallest-group`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerChangeFinancePayrollPrivacyRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupSmallestGroupAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupSmallestGroupAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupSmallestGroupAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payroll/setup/smallest-group/${queryArg.id}/approve`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupSmallestGroupAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupSmallestGroupAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupSmallestGroupAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payroll/setup/smallest-group/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdPayrollProvisions: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollProvisionsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollProvisionsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payroll/provisions`,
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
    postApiV1FinanceLedgerCompaniesByCompanyIdPayrollProvisions: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollProvisionsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollProvisionsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payroll/provisions`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceStaffProvisionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPayrollProvisionsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollProvisionsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollProvisionsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payroll/provisions/${queryArg.id}/approve`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdPayrollProvisionsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollProvisionsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollProvisionsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payroll/provisions/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdPayrollLabourCost: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollLabourCostApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollLabourCostApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/payroll/labour-cost`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          from: queryArg["from"],
          to: queryArg.to,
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
    postApiV1FinanceLedgerCompaniesByCompanyIdSettingsChanges: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdSettingsChangesApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdSettingsChangesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/settings/changes`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerChangeFinanceSettingRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdSettingsCloseTasks:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdSettingsCloseTasksApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdSettingsCloseTasksApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/settings/close-tasks`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerChangeFinanceCloseTaskRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdSettingsChangesAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdSettingsChangesAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdSettingsChangesAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/settings/changes/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdSettingsChangesAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdSettingsChangesAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdSettingsChangesAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/settings/changes/${queryArg.id}/reject`,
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
            costCentreId: queryArg.costCentreId,
            withoutCostCentre: queryArg.withoutCostCentre,
            withoutYearTransfer: queryArg.withoutYearTransfer,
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
    getApiV1FinanceLedgerCompaniesByCompanyIdTaxCodes: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdTaxCodesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdTaxCodesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/codes`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTaxCodes: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdTaxCodesApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdTaxCodesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/codes`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceTaxCodeRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTaxCodesAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTaxCodesAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTaxCodesAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/codes/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTaxCodesAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTaxCodesAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTaxCodesAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/codes/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTaxQuote: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdTaxQuoteApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdTaxQuoteApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/quote`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerFinanceTaxQuoteRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTaxDocuments: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdTaxDocumentsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdTaxDocumentsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/documents`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceTaxDocumentRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdTaxReport: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdTaxReportApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdTaxReportApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/report`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
          from: queryArg["from"],
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdTaxLines: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdTaxLinesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdTaxLinesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/lines`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
          view: queryArg.view,
          from: queryArg["from"],
          code: queryArg.code,
          searchQuery: queryArg.searchQuery,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTaxLinesAndIdEvidence:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTaxLinesAndIdEvidenceApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTaxLinesAndIdEvidenceApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/lines/${queryArg.id}/evidence`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerSetFinanceTaxEvidenceRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTaxLinesAndIdCertificate:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTaxLinesAndIdCertificateApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTaxLinesAndIdCertificateApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/lines/${queryArg.id}/certificate`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerIssueFinanceTaxCertificateRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdTaxParties: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdTaxPartiesApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdTaxPartiesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/parties`,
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
    putApiV1FinanceLedgerCompaniesByCompanyIdTaxPartiesAndPartyId:
      build.mutation<
        PutApiV1FinanceLedgerCompaniesByCompanyIdTaxPartiesAndPartyIdApiResponse,
        PutApiV1FinanceLedgerCompaniesByCompanyIdTaxPartiesAndPartyIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/parties/${queryArg.partyId}`,
          method: "PUT",
          body: queryArg.domainEntitiesFinanceLedgerEditFinanceTaxPartyRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnKinds: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnKindsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnKindsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/return-kinds`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdTaxReturns: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/returns`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTaxReturns: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/returns`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerPrepareFinanceTaxReturnRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsPreview: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsPreviewApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsPreviewApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/returns/preview`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          kind: queryArg.kind,
          month: queryArg.month,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/returns/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/returns/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsAndIdFiling:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsAndIdFilingApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsAndIdFilingApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/returns/${queryArg.id}/filing`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerRecordFinanceTaxFilingRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdTaxPayments: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdTaxPaymentsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdTaxPaymentsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/payments`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTaxPayments: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdTaxPaymentsApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdTaxPaymentsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/payments`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerCreateFinanceTaxPaymentRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdTaxCalendar: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdTaxCalendarApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdTaxCalendarApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/calendar`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdTaxIncomeTax: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdTaxIncomeTaxApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdTaxIncomeTaxApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/income-tax`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTaxIncomeTax: build.mutation<
      PostApiV1FinanceLedgerCompaniesByCompanyIdTaxIncomeTaxApiResponse,
      PostApiV1FinanceLedgerCompaniesByCompanyIdTaxIncomeTaxApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "finance-ledger/company", id: "LIST" }, { type: "finance-ledger", id: "LIST" }, { type: "finance-ledger/company", id: queryArg.companyId }]),
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/income-tax`,
        method: "POST",
        body: queryArg.domainEntitiesFinanceLedgerPrepareFinanceIncomeTaxRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTaxIncomeTaxAndIdApprove:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTaxIncomeTaxAndIdApproveApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTaxIncomeTaxAndIdApproveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/income-tax/${queryArg.id}/approve`,
          method: "POST",
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1FinanceLedgerCompaniesByCompanyIdTaxIncomeTaxAndIdReject:
      build.mutation<
        PostApiV1FinanceLedgerCompaniesByCompanyIdTaxIncomeTaxAndIdRejectApiResponse,
        PostApiV1FinanceLedgerCompaniesByCompanyIdTaxIncomeTaxAndIdRejectApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/income-tax/${queryArg.id}/reject`,
          method: "POST",
          body: queryArg.domainEntitiesFinanceLedgerFinanceDecisionRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdTaxAccountLabels: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdTaxAccountLabelsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdTaxAccountLabelsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/account-labels`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1FinanceLedgerCompaniesByCompanyIdTaxAccountLabelsAndAccountId:
      build.mutation<
        PutApiV1FinanceLedgerCompaniesByCompanyIdTaxAccountLabelsAndAccountIdApiResponse,
        PutApiV1FinanceLedgerCompaniesByCompanyIdTaxAccountLabelsAndAccountIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/tax/account-labels/${queryArg.accountId}`,
          method: "PUT",
          body: queryArg.domainEntitiesFinanceLedgerSetFinanceTaxAccountLabelRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1FinanceLedgerCompaniesByCompanyIdTrace: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdTraceApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdTraceApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/trace`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          kind: queryArg.kind,
          searchQuery: queryArg.searchQuery,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdTraceAndId: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdTraceAndIdApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdTraceAndIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/trace/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdRecallValue: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdRecallValueApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdRecallValueApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/recall-value`,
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
    getApiV1FinanceLedgerCompaniesByCompanyIdRecallValueAndBatchId: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdRecallValueAndBatchIdApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdRecallValueAndBatchIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/recall-value/${queryArg.batchId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          asOf: queryArg.asOf,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdBatchProfit: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdBatchProfitApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdBatchProfitApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/batch-profit`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          from: queryArg["from"],
          to: queryArg.to,
        },
      }),
    }),
    getApiV1FinanceLedgerCompaniesByCompanyIdBatchProfitRows: build.query<
      GetApiV1FinanceLedgerCompaniesByCompanyIdBatchProfitRowsApiResponse,
      GetApiV1FinanceLedgerCompaniesByCompanyIdBatchProfitRowsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "finance-ledger/company", id: queryArg.companyId }],
      query: (queryArg) => ({
        url: `/api/v1/finance-ledger/companies/${queryArg.companyId}/batch-profit/rows`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          from: queryArg["from"],
          to: queryArg.to,
          by: queryArg.by,
          searchQuery: queryArg.searchQuery,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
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
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesAndIdRulesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceAssetRuleDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesAndIdRulesApiArg =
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
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesAndIdRulesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesAndIdRulesApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerAskFinanceAssetRulesRequest: DomainEntitiesFinanceLedgerAskFinanceAssetRulesRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetClassRulesAndRuleIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetClassRulesAndRuleIdApproveApiArg =
  {
    companyId: string;
    ruleId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetClassRulesAndRuleIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetClassRulesAndRuleIdRejectApiArg =
  {
    companyId: string;
    ruleId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceLeaseRulesDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerAskFinanceAssetRulesRequest: DomainEntitiesFinanceLedgerAskFinanceAssetRulesRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesHistoryApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceAssetRuleDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesHistoryApiArg = {
  companyId: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesAndRuleIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesAndRuleIdApproveApiArg =
  {
    companyId: string;
    ruleId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesAndRuleIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesAndRuleIdRejectApiArg =
  {
    companyId: string;
    ruleId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetsOptionsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceAssetOptionsDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetsOptionsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetsEquipmentApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceAssetEquipmentDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetsEquipmentApiArg = {
  companyId: string;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceAssetRowDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetsApiArg = {
  companyId: string;
  asOf?: string;
  status?: DomainEntitiesFinanceLedgerFinanceAssetStatus;
  classId?: string;
  location?: string;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceAssetDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdApiResponse =
  /** status 200 OK */ string;
export type PutApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerEditFinanceAssetRequest: DomainEntitiesFinanceLedgerEditFinanceAssetRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdHistoryApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceAssetMoveDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdHistoryApiArg =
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
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdScheduleApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceAssetScheduleDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdScheduleApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsSchedulePreviewApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceAssetScheduleDto;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsSchedulePreviewApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerPreviewFinanceAssetRequest: DomainEntitiesFinanceLedgerPreviewFinanceAssetRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsBuyApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsBuyApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceAssetRequest: DomainEntitiesFinanceLedgerCreateFinanceAssetRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsTakeOnApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsTakeOnApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceAssetRequest: DomainEntitiesFinanceLedgerCreateFinanceAssetRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdCostsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdCostsApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerFinanceAssetChangeRequest: DomainEntitiesFinanceLedgerFinanceAssetChangeRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdPutInUseApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdPutInUseApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceAssetChangeRequest: DomainEntitiesFinanceLedgerFinanceAssetChangeRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdLifeApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdLifeApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerFinanceAssetChangeRequest: DomainEntitiesFinanceLedgerFinanceAssetChangeRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdRevalueApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdRevalueApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceAssetChangeRequest: DomainEntitiesFinanceLedgerFinanceAssetChangeRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdImpairApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdImpairApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceAssetChangeRequest: DomainEntitiesFinanceLedgerFinanceAssetChangeRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdRestoreApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdRestoreApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceAssetChangeRequest: DomainEntitiesFinanceLedgerFinanceAssetChangeRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdDisposeApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdDisposeApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceAssetChangeRequest: DomainEntitiesFinanceLedgerFinanceAssetChangeRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdMoveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdMoveApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerFinanceAssetChangeRequest: DomainEntitiesFinanceLedgerFinanceAssetChangeRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetChangesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceAssetChangeDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetChangesApiArg = {
  companyId: string;
  status?: DomainEntitiesFinanceLedgerFinanceAssetChangeStatus;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetChangesAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetChangesAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetChangesAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetChangesAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceAssetClassDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceAssetClassRequest: DomainEntitiesFinanceLedgerCreateFinanceAssetClassRequest;
};
export type PutApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesAndIdApiResponse =
  /** status 200 OK */ string;
export type PutApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesAndIdApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerSaveFinanceAssetClassRequest: DomainEntitiesFinanceLedgerSaveFinanceAssetClassRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetProofApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceAssetProofDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetProofApiArg = {
  companyId: string;
  asOf: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetMovementApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceAssetMovementDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetMovementApiArg = {
  companyId: string;
  from: string;
  to: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceBankAccountDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceBankAccountRequest: DomainEntitiesFinanceLedgerCreateFinanceBankAccountRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdNumberApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceBankNumberDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdNumberApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PutApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdLimitsApiResponse =
  /** status 200 OK */ string;
export type PutApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdLimitsApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerChangeFinanceBankLimitsRequest: DomainEntitiesFinanceLedgerChangeFinanceBankLimitsRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdCloseApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdCloseApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceVersionRequest: DomainEntitiesFinanceLedgerFinanceVersionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinancePartyBankDetailDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsApiArg = {
  companyId: string;
  partyId?: string;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  endedToo?: boolean;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinancePartyBankDetailRequest: DomainEntitiesFinanceLedgerCreateFinancePartyBankDetailRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsAndIdNumberApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceBankNumberDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsAndIdNumberApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerApproveFinancePartyBankDetailRequest: DomainEntitiesFinanceLedgerApproveFinancePartyBankDetailRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsAndIdEndApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsAndIdEndApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceReasonRequest: DomainEntitiesFinanceLedgerFinanceReasonRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdReceiptsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceReceiptDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdReceiptsApiArg = {
  companyId: string;
  bankAccountId?: string;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdReceiptsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceMoneyRecordedDto;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdReceiptsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceReceiptRequest: DomainEntitiesFinanceLedgerCreateFinanceReceiptRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdReceiptsAndIdReturnApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdReceiptsAndIdReturnApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerReturnFinancePaymentRequest: DomainEntitiesFinanceLedgerReturnFinancePaymentRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBankTransfersApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceBankTransferDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBankTransfersApiArg = {
  companyId: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankTransfersApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceMoneyRecordedDto;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankTransfersApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerRecordFinanceBankTransferRequest: DomainEntitiesFinanceLedgerRecordFinanceBankTransferRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdStatementsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceBankStatementDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdStatementsApiArg =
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
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdStatementsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdStatementsApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerImportFinanceBankStatementRequest: DomainEntitiesFinanceLedgerImportFinanceBankStatementRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdStatementsPreviewApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceStatementPreviewDto;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdStatementsPreviewApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerImportFinanceBankStatementRequest: DomainEntitiesFinanceLedgerImportFinanceBankStatementRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdLinesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceBankLineSuggestionDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdLinesApiArg =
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
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdLedgerLinesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceBankLedgerLineDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdLedgerLinesApiArg =
  {
    companyId: string;
    id: string;
    searchQuery?: string;
    page?: number;
    pageSize?: number;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdMatchesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceBankMatchDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdMatchesApiArg =
  {
    companyId: string;
    id: string;
    undoneToo?: boolean;
    page?: number;
    pageSize?: number;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdMatchesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdMatchesApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerMatchFinanceBankLinesRequest: DomainEntitiesFinanceLedgerMatchFinanceBankLinesRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdMatchesAcceptApiResponse =
  /** status 200 OK */ number;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdMatchesAcceptApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerAcceptFinanceBankSuggestionsRequest: DomainEntitiesFinanceLedgerAcceptFinanceBankSuggestionsRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankMatchesAndIdUndoApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankMatchesAndIdUndoApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceReasonRequest: DomainEntitiesFinanceLedgerFinanceReasonRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankLinesAndIdCostApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankLinesAndIdCostApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerPostFinanceBankCostRequest: DomainEntitiesFinanceLedgerPostFinanceBankCostRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankLinesAndIdExplainApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankLinesAndIdExplainApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceReasonRequest: DomainEntitiesFinanceLedgerFinanceReasonRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdReportApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceBankReportDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdReportApiArg =
  {
    companyId: string;
    id: string;
    asOf: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdReconciliationsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceBankReconciliationDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdReconciliationsApiArg =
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
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdReconciliationsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdReconciliationsApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerPrepareFinanceBankReconciliationRequest: DomainEntitiesFinanceLedgerPrepareFinanceBankReconciliationRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBankReconciliationsAndIdReportApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceBankReportDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBankReconciliationsAndIdReportApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankReconciliationsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankReconciliationsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankReconciliationsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankReconciliationsAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankReconciliationsAndIdReopenApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankReconciliationsAndIdReopenApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceReasonRequest: DomainEntitiesFinanceLedgerFinanceReasonRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCashPositionApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceCashPositionDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCashPositionApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceBudgetSummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetsApiArg = {
  companyId: string;
  year?: number;
  kind?: DomainEntitiesFinanceLedgerFinanceBudgetKind;
  status?: DomainEntitiesFinanceLedgerFinanceBudgetStatus;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceBudgetRequest: DomainEntitiesFinanceLedgerCreateFinanceBudgetRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceBudgetDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdExportApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceBudgetExportDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdExportApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparisonApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceBudgetComparisonDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparisonApiArg = {
  companyId: string;
  year: number;
  fromMonth?: number;
  toMonth?: number;
  costCentreId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparisonOwnApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceBudgetComparisonDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparisonOwnApiArg =
  {
    companyId: string;
    year: number;
    fromMonth?: number;
    toMonth?: number;
    costCentreId?: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparisonMonthsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceBudgetMonthsDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparisonMonthsApiArg =
  {
    companyId: string;
    year: number;
    accountId: string;
    costCentreId?: string;
    withoutCostCentre?: boolean;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparisonOwnMonthsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceBudgetMonthsDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparisonOwnMonthsApiArg =
  {
    companyId: string;
    year: number;
    accountId: string;
    costCentreId?: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceForecastRequest: DomainEntitiesFinanceLedgerCreateFinanceForecastRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetTransfersApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetTransfersApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceBudgetTransferRequest: DomainEntitiesFinanceLedgerCreateFinanceBudgetTransferRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdImportApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceBudgetImportDto;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdImportApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerImportFinanceBudgetRequest: DomainEntitiesFinanceLedgerImportFinanceBudgetRequest;
  };
export type PutApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdLinesApiResponse =
  /** status 200 OK */ string;
export type PutApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdLinesApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerSetFinanceBudgetLineRequest: DomainEntitiesFinanceLedgerSetFinanceBudgetLineRequest;
};
export type DeleteApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdLinesLineIdApiResponse =
  /** status 200 OK */ string;
export type DeleteApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdLinesLineIdApiArg =
  {
    companyId: string;
    id: string;
    lineId: string;
    version: number;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdDiscardApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdDiscardApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceBudgetVersionRequest: DomainEntitiesFinanceLedgerFinanceBudgetVersionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdSubmitApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdSubmitApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceBudgetVersionRequest: DomainEntitiesFinanceLedgerFinanceBudgetVersionRequest;
  };
export type PutApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdLinesApiResponse =
  /** status 200 OK */ string;
export type PutApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdLinesApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerSetFinanceBudgetLineRequest: DomainEntitiesFinanceLedgerSetFinanceBudgetLineRequest;
  };
export type DeleteApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdLinesLineIdApiResponse =
  /** status 200 OK */ string;
export type DeleteApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdLinesLineIdApiArg =
  {
    companyId: string;
    id: string;
    lineId: string;
    version: number;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdDiscardApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdDiscardApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceBudgetVersionRequest: DomainEntitiesFinanceLedgerFinanceBudgetVersionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdSubmitApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdSubmitApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceBudgetVersionRequest: DomainEntitiesFinanceLedgerFinanceBudgetVersionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetTransfersAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetTransfersAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetTransfersAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetTransfersAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetRulesApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceBudgetRuleDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetRulesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetRulesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetRulesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerSetFinanceBudgetRuleRequest: DomainEntitiesFinanceLedgerSetFinanceBudgetRuleRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetRulesAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetRulesAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetRulesAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBudgetRulesAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetCommitmentsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceCommitmentDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBudgetCommitmentsApiArg = {
  companyId: string;
  outcome?: DomainEntitiesFinanceLedgerFinanceBudgetOutcome;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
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
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceCollectionsDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdNotesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceCollectionNoteDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdNotesApiArg =
  {
    companyId: string;
    partyId: string;
    page?: number;
    pageSize?: number;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsNotesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsNotesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceCollectionNoteRequest: DomainEntitiesFinanceLedgerCreateFinanceCollectionNoteRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsPromisesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsPromisesApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerCreateFinancePromiseRequest: DomainEntitiesFinanceLedgerCreateFinancePromiseRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsPromisesAndIdCancelApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsPromisesAndIdCancelApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsReminderLevelsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceReminderLevelDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsReminderLevelsApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsReminderLevelsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsReminderLevelsApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerSaveFinanceReminderLevelRequest: DomainEntitiesFinanceLedgerSaveFinanceReminderLevelRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsReminderLevelsUsualApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsReminderLevelsUsualApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsRemindersApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceReminderDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsRemindersApiArg =
  {
    companyId: string;
    partyId?: string;
    status?: DomainEntitiesFinanceLedgerFinanceReminderStatus;
    page?: number;
    pageSize?: number;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsRemindersApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsRemindersApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerPrepareFinanceReminderRequest: DomainEntitiesFinanceLedgerPrepareFinanceReminderRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdReminderDraftApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceReminderDraftDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdReminderDraftApiArg =
  {
    companyId: string;
    partyId: string;
    level: number;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsRemindersAndIdSentApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsRemindersAndIdSentApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerConfirmFinanceReminderRequest: DomainEntitiesFinanceLedgerConfirmFinanceReminderRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsRemindersAndIdCancelApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsRemindersAndIdCancelApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdStatementApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceCustomerStatementDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdStatementApiArg =
  {
    companyId: string;
    partyId: string;
    from: string;
    to: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdStatementExportApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceCustomerStatementDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdStatementExportApiArg =
  {
    companyId: string;
    partyId: string;
    from: string;
    to: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdDisputesApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceDisputesDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdDisputesApiArg = {
  companyId: string;
  partyId?: string;
  status?: DomainEntitiesFinanceLedgerFinanceDisputeStatus;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdDisputesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdDisputesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerOpenFinanceDisputeRequest: DomainEntitiesFinanceLedgerOpenFinanceDisputeRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdDisputesAndIdAssignApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdDisputesAndIdAssignApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerAssignFinanceDisputeRequest: DomainEntitiesFinanceLedgerAssignFinanceDisputeRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdDisputesAndIdSettleApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdDisputesAndIdSettleApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerSettleFinanceDisputeRequest: DomainEntitiesFinanceLedgerSettleFinanceDisputeRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCostCentresApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceCostCentreDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCostCentresApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCostCentresApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCostCentresApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceCostCentreRequest: DomainEntitiesFinanceLedgerCreateFinanceCostCentreRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCostCentresChoicesApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceCostCentreChoicesDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCostCentresChoicesApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PutApiV1FinanceLedgerCompaniesByCompanyIdCostCentresAndIdApiResponse =
  /** status 200 OK */ string;
export type PutApiV1FinanceLedgerCompaniesByCompanyIdCostCentresAndIdApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerEditFinanceCostCentreRequest: DomainEntitiesFinanceLedgerEditFinanceCostCentreRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCreditCustomersApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceCreditCustomerDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCreditCustomersApiArg = {
  companyId: string;
  searchQuery?: string;
  onHold?: boolean;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCreditLimitsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceCreditLimitDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCreditLimitsApiArg = {
  companyId: string;
  partyId?: string;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLimitsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLimitsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerAskFinanceCreditLimitRequest: DomainEntitiesFinanceLedgerAskFinanceCreditLimitRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLimitsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLimitsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLimitsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLimitsAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceCreditReleaseDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesApiArg = {
  companyId: string;
  partyId?: string;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerAskFinanceCreditReleaseRequest: DomainEntitiesFinanceLedgerAskFinanceCreditReleaseRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesAndIdEndApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesAndIdEndApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCreditChecksApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceCreditCheckDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCreditChecksApiArg = {
  companyId: string;
  outcome?: DomainEntitiesFinanceLedgerFinanceCreditOutcome;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCreditRuleApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceCreditRulesDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCreditRuleApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditRuleApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditRuleApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerAskFinanceCreditRuleRequest: DomainEntitiesFinanceLedgerAskFinanceCreditRuleRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditRuleAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditRuleAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditRuleAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditRuleAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerDeliveriesByKindAndIdCreditApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceDeliveryCreditDto;
export type GetApiV1FinanceLedgerDeliveriesByKindAndIdCreditApiArg = {
  kind: DomainEntitiesFinanceLedgerFinanceDeliveryKind;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdDailyWorkApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceDailyAreaDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdDailyWorkApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1FinanceLedgerCompaniesByCompanyIdDailyWorkAndAreaApiResponse =
  /** status 200 OK */ string;
export type PutApiV1FinanceLedgerCompaniesByCompanyIdDailyWorkAndAreaApiArg = {
  companyId: string;
  area: DomainEntitiesFinanceLedgerFinanceDailyArea;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerSwitchFinanceDailyAreaRequest: DomainEntitiesFinanceLedgerSwitchFinanceDailyAreaRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdDailyFactsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceDailyFactDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdDailyFactsApiArg = {
  companyId: string;
  area?: DomainEntitiesFinanceLedgerFinanceDailyArea;
  status?: DomainEntitiesFinanceLedgerFinanceDailyStatus;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdDailyFactsAndIdSettleApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdDailyFactsAndIdSettleApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerSettleFinanceDailyFactRequest: DomainEntitiesFinanceLedgerSettleFinanceDailyFactRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdDailyCheckApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceDailyCheckDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdDailyCheckApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdDailyCheckApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdDailyCheckApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdDailyCheckRecordApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdDailyCheckRecordApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerRecordMissingFinanceFactRequest: DomainEntitiesFinanceLedgerRecordMissingFinanceFactRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdDailyPaymentsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceDailyPaymentDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdDailyPaymentsApiArg = {
  companyId: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdDailyPaymentsBankAccountsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceDailyBankAccountDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdDailyPaymentsBankAccountsApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdDailyPaymentsAndIdConfirmApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdDailyPaymentsAndIdConfirmApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerConfirmFinancePaymentRequest: DomainEntitiesFinanceLedgerConfirmFinancePaymentRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceBatchHoursDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursApiArg = {
  companyId: string;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceBatchHoursRequest: DomainEntitiesFinanceLedgerCreateFinanceBatchHoursRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursBatchesApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceProductionBatchDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursBatchesApiArg = {
  companyId: string;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursWorkCentresApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceWorkCentreDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursWorkCentresApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceDealingSummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsApiArg = {
  companyId: string;
  status?: DomainEntitiesFinanceLedgerFinanceDealingStatus;
  kind?: DomainEntitiesFinanceLedgerFinanceDealingKind;
  searchQuery?: string;
  open?: boolean;
  otherCompanyId?: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceDealingRequest: DomainEntitiesFinanceLedgerCreateFinanceDealingRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceDealingDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsPartnersApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceDealingPartnerDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsPartnersApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsStockApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceDealingStockDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsStockApiArg =
  {
    companyId: string;
    searchQuery?: string;
    page?: number;
    pageSize?: number;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDealingStepRequest: DomainEntitiesFinanceLedgerFinanceDealingStepRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdAcceptApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdAcceptApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerAcceptFinanceDealingRequest: DomainEntitiesFinanceLedgerAcceptFinanceDealingRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdDisputeApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdDisputeApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDealingStepRequest: DomainEntitiesFinanceLedgerFinanceDealingStepRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdAnswerApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdAnswerApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDealingStepRequest: DomainEntitiesFinanceLedgerFinanceDealingStepRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdWithdrawApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdWithdrawApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDealingStepRequest: DomainEntitiesFinanceLedgerFinanceDealingStepRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdCancellationApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdCancellationApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerCancelFinanceDealingRequest: DomainEntitiesFinanceLedgerCancelFinanceDealingRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdCancellationAnswerApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdCancellationAnswerApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerAnswerFinanceDealingCancellationRequest: DomainEntitiesFinanceLedgerAnswerFinanceDealingCancellationRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdDepreciationApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceAssetRunsDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdDepreciationApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdDepreciationApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdDepreciationApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerFinanceAssetRunRequest: DomainEntitiesFinanceLedgerFinanceAssetRunRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdDepreciationAndIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceAssetRunDetailDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdDepreciationAndIdApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdDepreciationPreviewApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceAssetRunPreviewDto;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdDepreciationPreviewApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceAssetRunRequest: DomainEntitiesFinanceLedgerFinanceAssetRunRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdDepreciationAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdDepreciationAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdDepreciationAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdDepreciationAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceAssetTaxBookDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookApiArg = {
  companyId: string;
  year?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookOpeningsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookOpeningsApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerCreateFinanceAssetTaxOpeningRequest: DomainEntitiesFinanceLedgerCreateFinanceAssetTaxOpeningRequest;
  };
export type DeleteApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookOpeningsAndIdApiResponse =
  /** status 200 OK */ string;
export type DeleteApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookOpeningsAndIdApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookYearsAndYearApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookYearsAndYearApiArg =
  {
    companyId: string;
    year: number;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookYearsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookYearsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookYearsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookYearsAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceAssetCountDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsApiArg = {
  companyId: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceAssetCountRequest: DomainEntitiesFinanceLedgerCreateFinanceAssetCountRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsAndIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceAssetCountDetailDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsAndIdApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsAndIdLinesApiResponse =
  /** status 200 OK */ string;
export type PutApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsAndIdLinesApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerCountFinanceAssetRequest: DomainEntitiesFinanceLedgerCountFinanceAssetRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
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
export type GetApiV1FinanceLedgerCompaniesByCompanyIdGroupGoodsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceGroupGoodsDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdGroupGoodsApiArg = {
  companyId: string;
  open?: boolean;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdGroupGoodsAndLotIdReceivedBatchesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceReceivedBatchDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdGroupGoodsAndLotIdReceivedBatchesApiArg =
  {
    companyId: string;
    lotId: string;
    searchQuery?: string;
    page?: number;
    pageSize?: number;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGroupGoodsAndLotIdLinksApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGroupGoodsAndLotIdLinksApiArg =
  {
    companyId: string;
    lotId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerLinkFinanceGroupGoodsRequest: DomainEntitiesFinanceLedgerLinkFinanceGroupGoodsRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGroupGoodsLinksAndIdUndoApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdGroupGoodsLinksAndIdUndoApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerUndoFinanceGroupGoodsLinkRequest: DomainEntitiesFinanceLedgerUndoFinanceGroupGoodsLinkRequest;
  };
export type GetApiV1FinanceLedgerGroupsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceGroupDto[];
export type GetApiV1FinanceLedgerGroupsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerGroupsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerGroupsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceGroupRequest: DomainEntitiesFinanceLedgerCreateFinanceGroupRequest;
};
export type PutApiV1FinanceLedgerGroupsByGroupIdApiResponse =
  /** status 200 OK */ string;
export type PutApiV1FinanceLedgerGroupsByGroupIdApiArg = {
  groupId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerEditFinanceGroupRequest: DomainEntitiesFinanceLedgerEditFinanceGroupRequest;
};
export type DeleteApiV1FinanceLedgerGroupsByGroupIdApiResponse =
  /** status 200 OK */ string;
export type DeleteApiV1FinanceLedgerGroupsByGroupIdApiArg = {
  groupId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerGroupsByGroupIdPeopleApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceMemberDto[];
export type GetApiV1FinanceLedgerGroupsByGroupIdPeopleApiArg = {
  groupId: string;
  searchQuery?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1FinanceLedgerGroupsByGroupIdPeopleApiResponse =
  /** status 200 OK */ number;
export type PutApiV1FinanceLedgerGroupsByGroupIdPeopleApiArg = {
  groupId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerSetFinanceMembersRequest: DomainEntitiesFinanceLedgerSetFinanceMembersRequest;
};
export type PostApiV1FinanceLedgerGroupsByGroupIdCompaniesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerGroupsByGroupIdCompaniesApiArg = {
  groupId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerAddFinanceGroupCompanyRequest: DomainEntitiesFinanceLedgerAddFinanceGroupCompanyRequest;
};
export type PostApiV1FinanceLedgerGroupsByGroupIdOwnershipApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerGroupsByGroupIdOwnershipApiArg = {
  groupId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceOwnershipChangeRequest: DomainEntitiesFinanceLedgerCreateFinanceOwnershipChangeRequest;
};
export type PostApiV1FinanceLedgerGroupsByGroupIdOwnershipAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerGroupsByGroupIdOwnershipAndIdApproveApiArg = {
  groupId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerGroupsByGroupIdOwnershipAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerGroupsByGroupIdOwnershipAndIdRejectApiArg = {
  groupId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
};
export type GetApiV1FinanceLedgerGroupsByGroupIdRatesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceGroupRateDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerGroupsByGroupIdRatesApiArg = {
  groupId: string;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerGroupsByGroupIdRatesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerGroupsByGroupIdRatesApiArg = {
  groupId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceGroupRateRequest: DomainEntitiesFinanceLedgerCreateFinanceGroupRateRequest;
};
export type PostApiV1FinanceLedgerGroupsByGroupIdRatesAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerGroupsByGroupIdRatesAndIdApproveApiArg = {
  groupId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerGroupsByGroupIdRatesAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerGroupsByGroupIdRatesAndIdRejectApiArg = {
  groupId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
};
export type GetApiV1FinanceLedgerGroupsByGroupIdInflationApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceGroupInflationDto[];
export type GetApiV1FinanceLedgerGroupsByGroupIdInflationApiArg = {
  groupId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1FinanceLedgerGroupsByGroupIdInflationApiResponse =
  /** status 200 OK */ string;
export type PutApiV1FinanceLedgerGroupsByGroupIdInflationApiArg = {
  groupId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerSetFinanceGroupInflationRequest: DomainEntitiesFinanceLedgerSetFinanceGroupInflationRequest;
};
export type GetApiV1FinanceLedgerGroupsByGroupIdAccountsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceGroupAccountDto[];
export type GetApiV1FinanceLedgerGroupsByGroupIdAccountsApiArg = {
  groupId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerGroupsByGroupIdAccountsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerGroupsByGroupIdAccountsApiArg = {
  groupId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceGroupAccountRequest: DomainEntitiesFinanceLedgerCreateFinanceGroupAccountRequest;
};
export type PutApiV1FinanceLedgerGroupsByGroupIdAccountsAndIdApiResponse =
  /** status 200 OK */ string;
export type PutApiV1FinanceLedgerGroupsByGroupIdAccountsAndIdApiArg = {
  groupId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerEditFinanceGroupAccountRequest: DomainEntitiesFinanceLedgerEditFinanceGroupAccountRequest;
};
export type GetApiV1FinanceLedgerGroupsByGroupIdCompaniesAndCompanyIdAccountMatchesApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceGroupAccountMatchDto[];
export type GetApiV1FinanceLedgerGroupsByGroupIdCompaniesAndCompanyIdAccountMatchesApiArg =
  {
    groupId: string;
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PutApiV1FinanceLedgerGroupsByGroupIdCompaniesAndCompanyIdAccountMatchesApiResponse =
  /** status 200 OK */ number;
export type PutApiV1FinanceLedgerGroupsByGroupIdCompaniesAndCompanyIdAccountMatchesApiArg =
  {
    groupId: string;
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerSetFinanceGroupAccountMatchesRequest: DomainEntitiesFinanceLedgerSetFinanceGroupAccountMatchesRequest;
  };
export type GetApiV1FinanceLedgerGroupsByGroupIdBalancesApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceGroupBalanceDto[];
export type GetApiV1FinanceLedgerGroupsByGroupIdBalancesApiArg = {
  groupId: string;
  asOf: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerGroupsByGroupIdEntriesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceGroupEntryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerGroupsByGroupIdEntriesApiArg = {
  groupId: string;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerGroupsByGroupIdEntriesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerGroupsByGroupIdEntriesApiArg = {
  groupId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceGroupEntryRequest: DomainEntitiesFinanceLedgerCreateFinanceGroupEntryRequest;
};
export type PostApiV1FinanceLedgerGroupsByGroupIdEntriesAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerGroupsByGroupIdEntriesAndIdApproveApiArg = {
  groupId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerGroupsByGroupIdEntriesAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerGroupsByGroupIdEntriesAndIdRejectApiArg = {
  groupId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
};
export type GetApiV1FinanceLedgerGroupsByGroupIdStatementsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceGroupReportDto;
export type GetApiV1FinanceLedgerGroupsByGroupIdStatementsApiArg = {
  groupId: string;
  from: string;
  to: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerGroupsByGroupIdReportsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceGroupReportSummaryDto[];
export type GetApiV1FinanceLedgerGroupsByGroupIdReportsApiArg = {
  groupId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerGroupsByGroupIdReportsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerGroupsByGroupIdReportsApiArg = {
  groupId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerPrepareFinanceGroupReportRequest: DomainEntitiesFinanceLedgerPrepareFinanceGroupReportRequest;
};
export type GetApiV1FinanceLedgerGroupsByGroupIdReportsAndIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceGroupReportDto;
export type GetApiV1FinanceLedgerGroupsByGroupIdReportsAndIdApiArg = {
  groupId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerGroupsByGroupIdReportsAndIdPublishApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerGroupsByGroupIdReportsAndIdPublishApiArg = {
  groupId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerGroupsByGroupIdReportsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerGroupsByGroupIdReportsAndIdRejectApiArg = {
  groupId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
};
export type GetApiV1FinanceLedgerGroupsByGroupIdStatementsExportApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceGroupExportDto;
export type GetApiV1FinanceLedgerGroupsByGroupIdStatementsExportApiArg = {
  groupId: string;
  from: string;
  to: string;
  reportId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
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
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLeasesOptionsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceAssetOptionsDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLeasesOptionsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLeasesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceLeaseRowDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLeasesApiArg = {
  companyId: string;
  status?: DomainEntitiesFinanceLedgerFinanceLeaseStatus;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceLeaseRequest: DomainEntitiesFinanceLedgerCreateFinanceLeaseRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceLeaseDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesPreviewApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceLeasePreviewDto;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesPreviewApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerPreviewFinanceLeaseRequest: DomainEntitiesFinanceLedgerPreviewFinanceLeaseRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdPaymentsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdPaymentsApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceLeaseChangeRequest: DomainEntitiesFinanceLedgerFinanceLeaseChangeRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdTermsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdTermsApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerFinanceLeaseChangeRequest: DomainEntitiesFinanceLedgerFinanceLeaseChangeRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdEndApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdEndApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerFinanceLeaseChangeRequest: DomainEntitiesFinanceLedgerFinanceLeaseChangeRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLeaseChangesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceLeaseChangeDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLeaseChangesApiArg = {
  companyId: string;
  status?: DomainEntitiesFinanceLedgerFinanceAssetChangeStatus;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseChangesAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseChangesAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseChangesAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseChangesAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceAssetRunsDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerFinanceAssetRunRequest: DomainEntitiesFinanceLedgerFinanceAssetRunRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestAndIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceAssetRunDetailDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestAndIdApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestPreviewApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceAssetRunPreviewDto;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestPreviewApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceAssetRunRequest: DomainEntitiesFinanceLedgerFinanceAssetRunRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLeaseDisclosureApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceLeaseDisclosureDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdLeaseDisclosureApiArg = {
  companyId: string;
  from: string;
  to: string;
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
export type GetApiV1FinanceLedgerCompaniesByCompanyIdSettingsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceSettingsDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdSettingsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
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
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesRatesApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceLossRatesDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesRatesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesRatesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesRatesApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerAskFinanceLossRatesRequest: DomainEntitiesFinanceLedgerAskFinanceLossRatesRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesRatesAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesRatesAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesRatesAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesRatesAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceLossRunDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesApiArg = {
  companyId: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerPrepareFinanceLossRequest: DomainEntitiesFinanceLedgerPrepareFinanceLossRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesDraftApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceLossDraftDto;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesDraftApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerPrepareFinanceLossRequest: DomainEntitiesFinanceLedgerPrepareFinanceLossRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdWriteOffsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceWriteOffDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdWriteOffsApiArg = {
  companyId: string;
  partyId?: string;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerAskFinanceWriteOffRequest: DomainEntitiesFinanceLedgerAskFinanceWriteOffRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffsAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdWriteOffRecoveriesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceWriteOffRecoveryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdWriteOffRecoveriesApiArg =
  {
    companyId: string;
    status?: DomainEntitiesFinanceLedgerFinanceDecision;
    page?: number;
    pageSize?: number;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffRecoveriesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffRecoveriesApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerAskFinanceWriteOffRecoveryRequest: DomainEntitiesFinanceLedgerAskFinanceWriteOffRecoveryRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffRecoveriesAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffRecoveriesAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffRecoveriesAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffRecoveriesAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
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
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPaymentChoicesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinancePayableChoiceDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPaymentChoicesApiArg = {
  companyId: string;
  dueTo: string;
  payDate: string;
  method?: DomainEntitiesFinanceLedgerFinancePaymentMethod;
  currencyId?: string;
  partyId?: string;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPaymentHoldsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinancePaymentHoldDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPaymentHoldsApiArg = {
  companyId: string;
  releasedToo?: boolean;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentHoldsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentHoldsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinancePaymentHoldRequest: DomainEntitiesFinanceLedgerCreateFinancePaymentHoldRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentHoldsAndIdReleaseApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentHoldsAndIdReleaseApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceReasonRequest: DomainEntitiesFinanceLedgerFinanceReasonRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinancePaymentRunSummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsApiArg = {
  companyId: string;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  unfinished?: boolean;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinancePaymentRunRequest: DomainEntitiesFinanceLedgerCreateFinancePaymentRunRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinancePaymentRunDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerApproveFinancePaymentRunRequest: DomainEntitiesFinanceLedgerApproveFinancePaymentRunRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdBankFileApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinancePaymentFileDto;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdBankFileApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerMakeFinancePaymentFileRequest: DomainEntitiesFinanceLedgerMakeFinancePaymentFileRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdBankFileCheckApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinancePaymentFileCheckDto;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdBankFileCheckApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerCheckFinancePaymentFileRequest: DomainEntitiesFinanceLedgerCheckFinancePaymentFileRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdSendApiResponse =
  /** status 200 OK */ number;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdSendApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerSendFinancePaymentsRequest: DomainEntitiesFinanceLedgerSendFinancePaymentsRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentsConfirmApiResponse =
  /** status 200 OK */ number;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentsConfirmApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerConfirmFinancePaymentsPaidRequest: DomainEntitiesFinanceLedgerConfirmFinancePaymentsPaidRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentsAndIdFailApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentsAndIdFailApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceReasonRequest: DomainEntitiesFinanceLedgerFinanceReasonRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentsAndIdReturnApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentsAndIdReturnApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerReturnFinancePaymentRequest: DomainEntitiesFinanceLedgerReturnFinancePaymentRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPaymentSettingsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinancePaymentSettingsDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPaymentSettingsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentSettingsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentSettingsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerAskFinancePaymentSettingsRequest: DomainEntitiesFinanceLedgerAskFinancePaymentSettingsRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentSettingsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentSettingsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentSettingsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPaymentSettingsAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdFileSetupsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinancePaymentFileSetupDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdFileSetupsApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdFileSetupsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdFileSetupsApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerAskFinancePaymentFileSetupRequest: DomainEntitiesFinanceLedgerAskFinancePaymentFileSetupRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankFileSetupsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankFileSetupsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankFileSetupsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdBankFileSetupsAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdWaitingReceiptsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceMoneyRequestDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdWaitingReceiptsApiArg = {
  companyId: string;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdWaitingReceiptsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdWaitingReceiptsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdWaitingReceiptsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdWaitingReceiptsAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdWaitingBankTransfersApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceMoneyRequestDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdWaitingBankTransfersApiArg =
  {
    companyId: string;
    status?: DomainEntitiesFinanceLedgerFinanceDecision;
    page?: number;
    pageSize?: number;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdWaitingBankTransfersAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdWaitingBankTransfersAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdWaitingBankTransfersAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdWaitingBankTransfersAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollRunsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinancePayrollSummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollRunsApiArg = {
  companyId: string;
  status?: DomainEntitiesFinanceLedgerFinancePayrollStatus;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollRunsAndIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinancePayrollDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollRunsAndIdApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollOryxRunsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinancePayrollRunOptionDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollOryxRunsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollOryxRunsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollOryxRunsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerImportFinancePayrollRunRequest: DomainEntitiesFinanceLedgerImportFinancePayrollRunRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollSheetTemplateApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinancePayrollTemplateDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollSheetTemplateApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSheetsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinancePayrollUploadDto;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSheetsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  body: {
    requestId?: string;
    kind?: DomainEntitiesFinanceLedgerFinancePayrollKind;
    reference?: string;
    staffGroup?: string;
    periodStart?: string;
    periodEnd?: string;
    payDate?: string;
    currencyId?: string;
    people?: number;
    netPay?: number;
    correctsId?: string;
    file?: Blob;
  };
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollRunsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollRunsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollRunsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollRunsAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollDebtsAgeingApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceAgeingDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollDebtsAgeingApiArg =
  {
    companyId: string;
    asOf: string;
    loans?: boolean;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollDebtsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceOpenItemDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollDebtsApiArg = {
  companyId: string;
  asOf: string;
  loans?: boolean;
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
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollDebtsAndIdMatchesApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceItemMatchDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollDebtsAndIdMatchesApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinancePayrollSetupDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupItemsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupItemsApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerSaveFinancePayItemRequest: DomainEntitiesFinanceLedgerSaveFinancePayItemRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupUsualItemsApiResponse =
  /** status 200 OK */ number;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupUsualItemsApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupDepartmentsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupDepartmentsApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerSaveFinancePayDepartmentRequest: DomainEntitiesFinanceLedgerSaveFinancePayDepartmentRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupSmallestGroupApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupSmallestGroupApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerChangeFinancePayrollPrivacyRequest: DomainEntitiesFinanceLedgerChangeFinancePayrollPrivacyRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupSmallestGroupAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupSmallestGroupAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupSmallestGroupAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupSmallestGroupAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollProvisionsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceStaffProvisionDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollProvisionsApiArg = {
  companyId: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollProvisionsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollProvisionsApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerCreateFinanceStaffProvisionRequest: DomainEntitiesFinanceLedgerCreateFinanceStaffProvisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollProvisionsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollProvisionsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollProvisionsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdPayrollProvisionsAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollLabourCostApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceLabourCostDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdPayrollLabourCostApiArg = {
  companyId: string;
  from: string;
  to: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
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
export type PostApiV1FinanceLedgerCompaniesByCompanyIdSettingsChangesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdSettingsChangesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerChangeFinanceSettingRequest: DomainEntitiesFinanceLedgerChangeFinanceSettingRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdSettingsCloseTasksApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdSettingsCloseTasksApiArg =
  {
    companyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerChangeFinanceCloseTaskRequest: DomainEntitiesFinanceLedgerChangeFinanceCloseTaskRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdSettingsChangesAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdSettingsChangesAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdSettingsChangesAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdSettingsChangesAndIdRejectApiArg =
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
    costCentreId?: string;
    withoutCostCentre?: boolean;
    withoutYearTransfer?: boolean;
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
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTaxCodesApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceTaxCodeDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTaxCodesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxCodesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxCodesApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceTaxCodeRequest: DomainEntitiesFinanceLedgerCreateFinanceTaxCodeRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxCodesAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxCodesAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxCodesAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxCodesAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxQuoteApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceTaxQuoteDto;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxQuoteApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerFinanceTaxQuoteRequest: DomainEntitiesFinanceLedgerFinanceTaxQuoteRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxDocumentsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxDocumentsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceTaxDocumentRequest: DomainEntitiesFinanceLedgerCreateFinanceTaxDocumentRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTaxReportApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceTaxReportDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTaxReportApiArg = {
  companyId: string;
  asOf: string;
  from?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTaxLinesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceTaxLineDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTaxLinesApiArg = {
  companyId: string;
  asOf: string;
  view?: DomainEntitiesFinanceLedgerFinanceTaxLineView;
  from?: string;
  code?: string;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxLinesAndIdEvidenceApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxLinesAndIdEvidenceApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerSetFinanceTaxEvidenceRequest: DomainEntitiesFinanceLedgerSetFinanceTaxEvidenceRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxLinesAndIdCertificateApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxLinesAndIdCertificateApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerIssueFinanceTaxCertificateRequest: DomainEntitiesFinanceLedgerIssueFinanceTaxCertificateRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTaxPartiesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceTaxPartyDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTaxPartiesApiArg = {
  companyId: string;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1FinanceLedgerCompaniesByCompanyIdTaxPartiesAndPartyIdApiResponse =
  /** status 200 OK */ string;
export type PutApiV1FinanceLedgerCompaniesByCompanyIdTaxPartiesAndPartyIdApiArg =
  {
    companyId: string;
    partyId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerEditFinanceTaxPartyRequest: DomainEntitiesFinanceLedgerEditFinanceTaxPartyRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnKindsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceTaxReturnChoiceDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnKindsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceTaxReturnDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerPrepareFinanceTaxReturnRequest: DomainEntitiesFinanceLedgerPrepareFinanceTaxReturnRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsPreviewApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceTaxReturnPreviewDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsPreviewApiArg = {
  companyId: string;
  kind: string;
  month: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsAndIdFilingApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsAndIdFilingApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerRecordFinanceTaxFilingRequest: DomainEntitiesFinanceLedgerRecordFinanceTaxFilingRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTaxPaymentsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceTaxPaymentDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTaxPaymentsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxPaymentsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxPaymentsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerCreateFinanceTaxPaymentRequest: DomainEntitiesFinanceLedgerCreateFinanceTaxPaymentRequest;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTaxCalendarApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceTaxDueDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTaxCalendarApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTaxIncomeTaxApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceIncomeTaxPaperDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTaxIncomeTaxApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxIncomeTaxApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxIncomeTaxApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesFinanceLedgerPrepareFinanceIncomeTaxRequest: DomainEntitiesFinanceLedgerPrepareFinanceIncomeTaxRequest;
};
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxIncomeTaxAndIdApproveApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxIncomeTaxAndIdApproveApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxIncomeTaxAndIdRejectApiResponse =
  /** status 200 OK */ string;
export type PostApiV1FinanceLedgerCompaniesByCompanyIdTaxIncomeTaxAndIdRejectApiArg =
  {
    companyId: string;
    id: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerFinanceDecisionRequest: DomainEntitiesFinanceLedgerFinanceDecisionRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTaxAccountLabelsApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceTaxAccountLabelDto[];
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTaxAccountLabelsApiArg = {
  companyId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1FinanceLedgerCompaniesByCompanyIdTaxAccountLabelsAndAccountIdApiResponse =
  /** status 200 OK */ string;
export type PutApiV1FinanceLedgerCompaniesByCompanyIdTaxAccountLabelsAndAccountIdApiArg =
  {
    companyId: string;
    accountId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesFinanceLedgerSetFinanceTaxAccountLabelRequest: DomainEntitiesFinanceLedgerSetFinanceTaxAccountLabelRequest;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTraceApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceTraceStartDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTraceApiArg = {
  companyId: string;
  kind?: DomainEntitiesFinanceLedgerFinanceTraceKind;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTraceAndIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceTraceDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdTraceAndIdApiArg = {
  companyId: string;
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdRecallValueApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceTraceStartDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdRecallValueApiArg = {
  companyId: string;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdRecallValueAndBatchIdApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceRecallDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdRecallValueAndBatchIdApiArg =
  {
    companyId: string;
    batchId: string;
    asOf: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBatchProfitApiResponse =
  /** status 200 OK */ DomainEntitiesFinanceLedgerFinanceProfitDto;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBatchProfitApiArg = {
  companyId: string;
  from: string;
  to: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBatchProfitRowsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceProfitRowDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1FinanceLedgerCompaniesByCompanyIdBatchProfitRowsApiArg = {
  companyId: string;
  from: string;
  to: string;
  by?: DomainEntitiesFinanceLedgerFinanceProfitBy;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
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
export type DomainEntitiesFinanceLedgerFinanceDepreciationMethod =
  0 | 1 | 2 | 3;
export type DomainEntitiesFinanceLedgerFinanceAssetRuleValues = {
  method?: DomainEntitiesFinanceLedgerFinanceDepreciationMethod;
  lifeMonths?: number | null;
  yearRate?: number | null;
  residualShare?: number;
  factory?: boolean;
  fromNextMonth?: boolean;
  taxClass?: string | null;
  shortMonths?: number | null;
  lowValue?: number | null;
};
export type DomainEntitiesFinanceLedgerFinanceDecision = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceAssetRuleDto = {
  id?: string;
  classId?: string | null;
  class?: string | null;
  fromDate?: string;
  values?: DomainEntitiesFinanceLedgerFinanceAssetRuleValues;
  before?: DomainEntitiesFinanceLedgerFinanceAssetRuleValues;
  reason?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdAt?: string;
  createdById?: string;
  createdBy?: string | null;
  decidedAt?: string | null;
  decidedBy?: string | null;
  decisionReason?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceAssetRuleDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceAssetRuleDto[] | null;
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
export type DomainEntitiesFinanceLedgerAskFinanceAssetRulesRequest = {
  fromDate?: string;
  values?: DomainEntitiesFinanceLedgerFinanceAssetRuleValues;
  reason?: string | null;
  basedOn?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceDecisionRequest = {
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceOptionDto = {
  id?: string;
  name?: string | null;
  symbol?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceAssetRuleSetDto = {
  inUse?: DomainEntitiesFinanceLedgerFinanceAssetRuleDto;
  next?: DomainEntitiesFinanceLedgerFinanceAssetRuleDto;
  waiting?: DomainEntitiesFinanceLedgerFinanceAssetRuleDto;
};
export type DomainEntitiesFinanceLedgerFinanceLeaseRulesDto = {
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  usual?: DomainEntitiesFinanceLedgerFinanceAssetRuleValues;
  rules?: DomainEntitiesFinanceLedgerFinanceAssetRuleSetDto;
};
export type DomainEntitiesFinanceLedgerFinanceAssetKind = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceAssetClassDto = {
  id?: string;
  name?: string | null;
  kind?: DomainEntitiesFinanceLedgerFinanceAssetKind;
  rules?: DomainEntitiesFinanceLedgerFinanceAssetRuleSetDto;
  closed?: boolean;
  assets?: number;
  version?: number;
};
export type DomainEntitiesFinanceLedgerFinanceTaxClassDto = {
  key?: string | null;
  name?: string | null;
  rate?: number | null;
  shared?: boolean;
};
export type DomainEntitiesFinanceLedgerFinanceAssetOptionsDto = {
  ledgerCurrency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  taxCurrency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  currencies?: DomainEntitiesFinanceLedgerFinanceOptionDto[] | null;
  classes?: DomainEntitiesFinanceLedgerFinanceAssetClassDto[] | null;
  leaseRules?: DomainEntitiesFinanceLedgerFinanceAssetRuleValues;
  departments?: DomainEntitiesFinanceLedgerFinanceOptionDto[] | null;
  taxClasses?: DomainEntitiesFinanceLedgerFinanceTaxClassDto[] | null;
  locations?: string[] | null;
  parties?: DomainEntitiesFinanceLedgerFinanceOptionDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceAssetEquipmentDto = {
  id?: string;
  number?: string | null;
  name?: string | null;
  location?: string | null;
  department?: string | null;
  model?: string | null;
  serialNumber?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceAssetStatus = 0 | 1 | 2 | 3 | 4;
export type DomainEntitiesFinanceLedgerFinanceAssetRowDto = {
  id?: string;
  number?: string | null;
  name?: string | null;
  class?: string | null;
  kind?: DomainEntitiesFinanceLedgerFinanceAssetKind;
  status?: DomainEntitiesFinanceLedgerFinanceAssetStatus;
  parentId?: string | null;
  parent?: string | null;
  acquiredOn?: string;
  readyOn?: string | null;
  location?: string | null;
  cost?: number;
  depreciation?: number;
  value?: number;
  waiting?: boolean;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceAssetRowDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceAssetRowDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceAssetTermsDto = {
  fromMonth?: string;
  method?: DomainEntitiesFinanceLedgerFinanceDepreciationMethod;
  months?: number | null;
  yearRate?: number | null;
  units?: number | null;
  residual?: number;
  base?: number;
};
export type DomainEntitiesFinanceLedgerFinanceAssetPlan = {
  method?: DomainEntitiesFinanceLedgerFinanceDepreciationMethod;
  months?: number | null;
  yearRate?: number | null;
  units?: number | null;
  residual?: number;
};
export type DomainEntitiesFinanceLedgerFinanceAssetChangeKind =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type DomainEntitiesFinanceLedgerFinanceAssetCostKind =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export type DomainEntitiesFinanceLedgerFinanceAssetCost = {
  kind?: DomainEntitiesFinanceLedgerFinanceAssetCostKind;
  amount?: number;
};
export type DomainEntitiesFinanceLedgerFinanceAssetPartShare = {
  assetId?: string;
  amount?: number;
  depreciated?: number;
};
export type DomainEntitiesFinanceLedgerFinanceAssetChangeDetails = {
  currencyId?: string | null;
  costs?: DomainEntitiesFinanceLedgerFinanceAssetCost[] | null;
  parts?: DomainEntitiesFinanceLedgerFinanceAssetPartShare[] | null;
  entryId?: string | null;
  paid?: boolean;
  partyId?: string | null;
  document?: string | null;
  dueDate?: string | null;
  depreciated?: number;
  readyOn?: string | null;
  plan?: DomainEntitiesFinanceLedgerFinanceAssetPlan;
  value?: number | null;
  costPart?: number | null;
  proceeds?: number;
  location?: string | null;
  departmentId?: string | null;
  custodian?: string | null;
  taxAmount?: number | null;
  privateCar?: boolean;
};
export type DomainEntitiesFinanceLedgerFinanceAssetChangeStatus = 0 | 1 | 2 | 3;
export type DomainEntitiesFinanceLedgerFinanceEntryStatus = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceEntryLinkDto = {
  id?: string;
  number?: number | null;
  status?: DomainEntitiesFinanceLedgerFinanceEntryStatus;
};
export type DomainEntitiesFinanceLedgerFinanceAssetChangeDto = {
  id?: string;
  assetId?: string;
  assetNumber?: string | null;
  assetName?: string | null;
  kind?: DomainEntitiesFinanceLedgerFinanceAssetChangeKind;
  date?: string;
  reason?: string | null;
  details?: DomainEntitiesFinanceLedgerFinanceAssetChangeDetails;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  party?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceAssetChangeStatus;
  entry?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
  decidedBy?: string | null;
  decisionReason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceAssetDto = {
  id?: string;
  number?: string | null;
  name?: string | null;
  class?: string | null;
  kind?: DomainEntitiesFinanceLedgerFinanceAssetKind;
  status?: DomainEntitiesFinanceLedgerFinanceAssetStatus;
  parentId?: string | null;
  parent?: string | null;
  acquiredOn?: string;
  readyOn?: string | null;
  location?: string | null;
  cost?: number;
  depreciation?: number;
  value?: number;
  waiting?: boolean;
  classId?: string;
  factory?: boolean;
  disposedOn?: string | null;
  reserve?: number;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  terms?: DomainEntitiesFinanceLedgerFinanceAssetTermsDto;
  plan?: DomainEntitiesFinanceLedgerFinanceAssetPlan;
  departmentId?: string | null;
  department?: string | null;
  custodian?: string | null;
  serialNumber?: string | null;
  note?: string | null;
  taxClass?: string | null;
  equipment?: DomainEntitiesFinanceLedgerFinanceAssetEquipmentDto;
  leaseId?: string | null;
  parts?: DomainEntitiesFinanceLedgerFinanceAssetRowDto[] | null;
  changes?: DomainEntitiesFinanceLedgerFinanceAssetChangeDto[] | null;
  version?: number;
};
export type DomainEntitiesFinanceLedgerEditFinanceAssetRequest = {
  name?: string | null;
  serialNumber?: string | null;
  note?: string | null;
  equipmentId?: string | null;
  version?: number;
};
export type DomainEntitiesFinanceLedgerFinanceAssetMoveKind =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type DomainEntitiesFinanceLedgerFinanceAssetMoveDto = {
  entryId?: string;
  entryNumber?: number | null;
  date?: string;
  reason?: string | null;
  kind?: DomainEntitiesFinanceLedgerFinanceAssetMoveKind;
  reversal?: boolean;
  cost?: number;
  depreciation?: number;
  result?: number;
  value?: number;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceAssetMoveDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceAssetMoveDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceAssetScheduleRowDto = {
  month?: string;
  charge?: number;
  value?: number;
  posted?: boolean;
};
export type DomainEntitiesFinanceLedgerFinanceAssetScheduleDto = {
  byUnits?: boolean;
  rows?: DomainEntitiesFinanceLedgerFinanceAssetScheduleRowDto[] | null;
};
export type DomainEntitiesFinanceLedgerPreviewFinanceAssetRequest = {
  cost?: number;
  readyOn?: string;
  plan?: DomainEntitiesFinanceLedgerFinanceAssetPlan;
};
export type DomainEntitiesFinanceLedgerCreateFinanceAssetPart = {
  name?: string | null;
  amount?: number;
  depreciated?: number;
  plan?: DomainEntitiesFinanceLedgerFinanceAssetPlan;
  serialNumber?: string | null;
};
export type DomainEntitiesFinanceLedgerCreateFinanceAssetRequest = {
  requestId?: string;
  name?: string | null;
  number?: string | null;
  classId?: string;
  parentId?: string | null;
  takeOn?: boolean;
  date?: string;
  reason?: string | null;
  details?: DomainEntitiesFinanceLedgerFinanceAssetChangeDetails;
  parts?: DomainEntitiesFinanceLedgerCreateFinanceAssetPart[] | null;
  factory?: boolean | null;
  serialNumber?: string | null;
  note?: string | null;
  equipmentId?: string | null;
  taxClass?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceAssetChangeRequest = {
  requestId?: string;
  date?: string;
  reason?: string | null;
  details?: DomainEntitiesFinanceLedgerFinanceAssetChangeDetails;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceAssetChangeDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceAssetChangeDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerCreateFinanceAssetClassRequest = {
  name?: string | null;
  kind?: DomainEntitiesFinanceLedgerFinanceAssetKind;
  rules?: DomainEntitiesFinanceLedgerAskFinanceAssetRulesRequest;
};
export type DomainEntitiesFinanceLedgerSaveFinanceAssetClassRequest = {
  name?: string | null;
  closed?: boolean;
  version?: number;
};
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
  | 35
  | 36
  | 37
  | 38
  | 39
  | 40
  | 41
  | 42
  | 43
  | 44
  | 45
  | 46
  | 47
  | 48
  | 55
  | 56
  | 57
  | 58
  | 59
  | 60
  | 61
  | 62
  | 63
  | 64
  | 65
  | 66
  | 67
  | 68
  | 69
  | 70
  | 71
  | 72
  | 73
  | 74
  | 75
  | 76
  | 77
  | 78
  | 79
  | 80
  | 81
  | 82
  | 83
  | 84
  | 85
  | 86
  | 87
  | 88
  | 89
  | 90
  | 91
  | 92
  | 93
  | 94
  | 95
  | 96
  | 100
  | 101
  | 102;
export type DomainEntitiesFinanceLedgerFinanceAssetProofRowDto = {
  role?: DomainEntitiesFinanceLedgerFinanceAccountRole;
  accountId?: string | null;
  number?: string | null;
  name?: string | null;
  register?: number;
  ledger?: number;
  outside?: number;
};
export type DomainEntitiesFinanceLedgerFinanceAssetProofDto = {
  asOf?: string;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  agrees?: boolean;
  accounts?: DomainEntitiesFinanceLedgerFinanceAssetProofRowDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceAssetMovementRowDto = {
  class?: string | null;
  kind?: DomainEntitiesFinanceLedgerFinanceAssetKind;
  assets?: number;
  costOpening?: number;
  added?: number;
  revalued?: number;
  costLeft?: number;
  costClosing?: number;
  depreciationOpening?: number;
  charged?: number;
  impaired?: number;
  depreciationLeft?: number;
  depreciationClosing?: number;
  valueOpening?: number;
  valueClosing?: number;
  underConstruction?: number;
};
export type DomainEntitiesFinanceLedgerFinanceAssetMovementDto = {
  from?: string;
  to?: string;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  classes?: DomainEntitiesFinanceLedgerFinanceAssetMovementRowDto[] | null;
  total?: DomainEntitiesFinanceLedgerFinanceAssetMovementRowDto;
};
export type DomainEntitiesFinanceLedgerFinanceBankAccountDto = {
  id?: string;
  name?: string | null;
  bankName?: string | null;
  branch?: string | null;
  maskedNumber?: string | null;
  swift?: string | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  ledgerAccountId?: string;
  ledgerAccountNumber?: string | null;
  ledgerAccountName?: string | null;
  paymentLimit?: number;
  dailyLimit?: number;
  newPaymentLimit?: number | null;
  newDailyLimit?: number | null;
  limitsAskedById?: string | null;
  limitsAskedBy?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  decidedBy?: string | null;
  decisionReason?: string | null;
  isClosed?: boolean;
  version?: number;
};
export type DomainEntitiesFinanceLedgerCreateFinanceBankAccountRequest = {
  name?: string | null;
  bankName?: string | null;
  branch?: string | null;
  accountNumber?: string | null;
  swift?: string | null;
  currencyId?: string;
  ledgerAccountId?: string;
  paymentLimit?: number;
  dailyLimit?: number;
};
export type DomainEntitiesFinanceLedgerFinanceBankNumberDto = {
  accountNumber?: string | null;
};
export type DomainEntitiesFinanceLedgerChangeFinanceBankLimitsRequest = {
  paymentLimit?: number;
  dailyLimit?: number;
  version?: number;
};
export type DomainEntitiesFinanceLedgerFinanceVersionRequest = {
  version?: number;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinancePaymentMethod = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinancePartyBankDetailDto = {
  id?: string;
  partyId?: string;
  party?: string | null;
  method?: DomainEntitiesFinanceLedgerFinancePaymentMethod;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  bankName?: string | null;
  branch?: string | null;
  swift?: string | null;
  accountName?: string | null;
  maskedNumber?: string | null;
  evidence?: string | null;
  calledPerson?: string | null;
  calledOn?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
  decidedBy?: string | null;
  decidedAt?: string | null;
  decisionReason?: string | null;
  endedAt?: string | null;
  endReason?: string | null;
  usableFrom?: string | null;
  warnings?: string[] | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinancePartyBankDetailDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinancePartyBankDetailDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerCreateFinancePartyBankDetailRequest = {
  partyId?: string;
  method?: DomainEntitiesFinanceLedgerFinancePaymentMethod;
  currencyId?: string;
  bankName?: string | null;
  branch?: string | null;
  swift?: string | null;
  accountName?: string | null;
  accountNumber?: string | null;
  evidence?: string | null;
};
export type DomainEntitiesFinanceLedgerApproveFinancePartyBankDetailRequest = {
  calledPerson?: string | null;
  calledOn?: string;
};
export type DomainEntitiesFinanceLedgerFinanceReasonRequest = {
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceReceiptDto = {
  id?: string;
  date?: string;
  partyId?: string;
  party?: string | null;
  bankAccount?: string | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  method?: DomainEntitiesFinanceLedgerFinancePaymentMethod;
  amount?: number;
  reference?: string | null;
  entryId?: string;
  entryNumber?: number;
  createdBy?: string | null;
  returnedOn?: string | null;
  returnReason?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceReceiptDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceReceiptDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceMoneyRecordedDto = {
  id?: string;
  waits?: boolean;
};
export type DomainEntitiesFinanceLedgerFinancePaymentRequestItem = {
  id?: string;
  amount?: number;
};
export type DomainEntitiesFinanceLedgerCreateFinanceReceiptRequest = {
  requestId?: string;
  bankAccountId?: string;
  partyId?: string;
  date?: string;
  method?: DomainEntitiesFinanceLedgerFinancePaymentMethod;
  amount?: number;
  reference?: string | null;
  items?: DomainEntitiesFinanceLedgerFinancePaymentRequestItem[] | null;
  statementLineId?: string | null;
};
export type DomainEntitiesFinanceLedgerReturnFinancePaymentRequest = {
  date?: string;
  reason?: string | null;
  statementLineId?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceBankTransferDto = {
  id?: string;
  from?: string | null;
  to?: string | null;
  sentOn?: string;
  sentAmount?: number;
  sentCurrency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  receivedOn?: string;
  receivedAmount?: number;
  receivedCurrency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  reference?: string | null;
  sentEntryId?: string;
  receivedEntryId?: string;
  createdBy?: string | null;
  createdAt?: string;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceBankTransferDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceBankTransferDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerRecordFinanceBankTransferRequest = {
  requestId?: string;
  fromId?: string;
  toId?: string;
  sentOn?: string;
  sentAmount?: number;
  receivedOn?: string;
  receivedAmount?: number;
  reference?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceStatementFormat = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceBankStatementDto = {
  id?: string;
  fileName?: string | null;
  format?: DomainEntitiesFinanceLedgerFinanceStatementFormat;
  fromDate?: string;
  toDate?: string;
  opening?: number;
  closing?: number;
  newLines?: number;
  knownLines?: number;
  createdBy?: string | null;
  createdAt?: string;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceBankStatementDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceBankStatementDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceStatementColumns = {
  date?: number;
  amount?: number | null;
  moneyIn?: number | null;
  moneyOut?: number | null;
  balance?: number | null;
  reference?: number | null;
  description?: number | null;
  dateFormat?: string | null;
  decimalComma?: boolean;
};
export type DomainEntitiesFinanceLedgerImportFinanceBankStatementRequest = {
  fileName?: string | null;
  fileContent?: string | null;
  columns?: DomainEntitiesFinanceLedgerFinanceStatementColumns;
  coversTo?: string | null;
  opening?: number | null;
  closing?: number | null;
};
export type DomainEntitiesFinanceLedgerFinanceStatementLineDto = {
  id?: string;
  date?: string;
  amount?: number;
  reference?: string | null;
  description?: string | null;
  isOpening?: boolean;
  matchId?: string | null;
  explanation?: string | null;
  explainedBy?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceStatementPreviewDto = {
  format?: DomainEntitiesFinanceLedgerFinanceStatementFormat;
  headings?: string[] | null;
  columns?: DomainEntitiesFinanceLedgerFinanceStatementColumns;
  problem?: string | null;
  fromDate?: string | null;
  toDate?: string | null;
  opening?: number | null;
  closing?: number | null;
  newLines?: number;
  knownLines?: number;
  lines?: DomainEntitiesFinanceLedgerFinanceStatementLineDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceBankCandidateKind = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceBankCandidateDto = {
  kind?: DomainEntitiesFinanceLedgerFinanceBankCandidateKind;
  ids?: string[] | null;
  date?: string;
  amount?: number;
  description?: string | null;
  reference?: string | null;
  reasons?: string[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceBankLineSuggestionDto = {
  line?: DomainEntitiesFinanceLedgerFinanceStatementLineDto;
  candidates?: DomainEntitiesFinanceLedgerFinanceBankCandidateDto[] | null;
  isCertain?: boolean;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceBankLineSuggestionDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceBankLineSuggestionDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceBankLedgerLineDto = {
  id?: string;
  entryId?: string;
  entryNumber?: number;
  date?: string;
  description?: string | null;
  reference?: string | null;
  amount?: number;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceBankLedgerLineDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceBankLedgerLineDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceBankMatchKind = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceBankMatchDto = {
  id?: string;
  kind?: DomainEntitiesFinanceLedgerFinanceBankMatchKind;
  why?: string | null;
  amount?: number;
  createdBy?: string | null;
  createdAt?: string;
  undoneBy?: string | null;
  undoneAt?: string | null;
  undoReason?: string | null;
  statementLines?: DomainEntitiesFinanceLedgerFinanceStatementLineDto[] | null;
  ledgerLines?: DomainEntitiesFinanceLedgerFinanceBankLedgerLineDto[] | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceBankMatchDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceBankMatchDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerMatchFinanceBankLinesRequest = {
  requestId?: string;
  statementLineIds?: string[] | null;
  entryLineIds?: string[] | null;
};
export type DomainEntitiesFinanceLedgerAcceptFinanceBankSuggestionsRequest = {
  statementLineIds?: string[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceBankCostKind = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerPostFinanceBankCostRequest = {
  kind?: DomainEntitiesFinanceLedgerFinanceBankCostKind;
  costCentreId?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceBankReportDto = {
  bankAccountId?: string;
  bankAccount?: string | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  asOf?: string;
  coveredTo?: string | null;
  ledgerBalance?: number;
  ledgerValue?: number;
  statementBalance?: number;
  notAtBank?: number;
  notInBooks?: number;
  agrees?: boolean;
  ledgerOnly?: DomainEntitiesFinanceLedgerFinanceBankLedgerLineDto[] | null;
  statementOnly?: DomainEntitiesFinanceLedgerFinanceStatementLineDto[] | null;
  blocked?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceReconciliationStatus =
  0 | 1 | 2 | 3;
export type DomainEntitiesFinanceLedgerFinanceBankReconciliationDto = {
  id?: string;
  asOf?: string;
  ledgerBalance?: number;
  statementBalance?: number;
  status?: DomainEntitiesFinanceLedgerFinanceReconciliationStatus;
  note?: string | null;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
  decidedBy?: string | null;
  decidedAt?: string | null;
  decisionReason?: string | null;
  reopenReason?: string | null;
  ledgerChanged?: boolean;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceBankReconciliationDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceBankReconciliationDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerPrepareFinanceBankReconciliationRequest =
  {
    asOf?: string;
    note?: string | null;
  };
export type DomainEntitiesFinanceLedgerFinanceCashAccountDto = {
  id?: string;
  name?: string | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  ledgerBalance?: number;
  statementBalance?: number | null;
  statementDate?: string | null;
  paymentsUnderWay?: number | null;
  available?: number | null;
  reconciledTo?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceCashWeekDto = {
  start?: string;
  in?: number;
  outInPayments?: number;
  outDue?: number;
  closing?: number;
};
export type DomainEntitiesFinanceLedgerFinanceCashForecastDto = {
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  balance?: number;
  notMatchedFromCustomers?: number;
  notMatchedWithSuppliers?: number;
  lateFromCustomers?: number;
  lateToSuppliers?: number;
  laterIn?: number;
  laterOut?: number;
  weeks?: DomainEntitiesFinanceLedgerFinanceCashWeekDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceCashPositionDto = {
  asOf?: string;
  accounts?: DomainEntitiesFinanceLedgerFinanceCashAccountDto[] | null;
  currencies?: DomainEntitiesFinanceLedgerFinanceCashForecastDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceBudgetKind = 0 | 1 | 2 | 3;
export type DomainEntitiesFinanceLedgerFinanceBudgetStatus = 0 | 1 | 2 | 3 | 4;
export type DomainEntitiesFinanceLedgerFinanceBudgetSummaryDto = {
  id?: string;
  year?: number;
  number?: number;
  kind?: DomainEntitiesFinanceLedgerFinanceBudgetKind;
  name?: string | null;
  reason?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceBudgetStatus;
  isCurrent?: boolean;
  actualMonths?: number;
  income?: number;
  costs?: number;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
  submittedBy?: string | null;
  decidedBy?: string | null;
  decidedAt?: string | null;
  decisionReason?: string | null;
  version?: number;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceBudgetSummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceBudgetSummaryDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceBudgetStart = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerCreateFinanceBudgetRequest = {
  requestId?: string;
  year?: number;
  name?: string | null;
  reason?: string | null;
  start?: DomainEntitiesFinanceLedgerFinanceBudgetStart;
  startVersionId?: string | null;
  actualMonths?: number;
  changePercent?: number;
};
export type DomainEntitiesFinanceLedgerFinanceBudgetLinkDto = {
  id?: string;
  number?: number;
  name?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceAccountType = 0 | 1 | 2 | 3 | 4;
export type DomainEntitiesFinanceLedgerFinanceBudgetLineDto = {
  id?: string;
  accountId?: string;
  accountNumber?: string | null;
  accountName?: string | null;
  accountType?: DomainEntitiesFinanceLedgerFinanceAccountType;
  costCentreId?: string | null;
  costCentreCode?: string | null;
  costCentreName?: string | null;
  months?: number[] | null;
  total?: number;
  before?: number | null;
};
export type DomainEntitiesFinanceLedgerFinanceBudgetMoveDto = {
  from?: string | null;
  to?: string | null;
  months?: number[] | null;
  total?: number;
};
export type DomainEntitiesFinanceLedgerFinanceBudgetDto = {
  id?: string;
  year?: number;
  number?: number;
  kind?: DomainEntitiesFinanceLedgerFinanceBudgetKind;
  name?: string | null;
  reason?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceBudgetStatus;
  isCurrent?: boolean;
  actualMonths?: number;
  income?: number;
  costs?: number;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
  submittedBy?: string | null;
  decidedBy?: string | null;
  decidedAt?: string | null;
  decisionReason?: string | null;
  version?: number;
  startDate?: string;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  ownWork?: boolean;
  basedOn?: DomainEntitiesFinanceLedgerFinanceBudgetLinkDto;
  lines?: DomainEntitiesFinanceLedgerFinanceBudgetLineDto[] | null;
  removed?: DomainEntitiesFinanceLedgerFinanceBudgetLineDto[] | null;
  moves?: DomainEntitiesFinanceLedgerFinanceBudgetMoveDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceBudgetExportDto = {
  notice?: string | null;
  company?: string | null;
  exportedBy?: string | null;
  exportedAt?: string;
  budget?: DomainEntitiesFinanceLedgerFinanceBudgetDto;
};
export type DomainEntitiesFinanceLedgerFinanceStatementRowKind = 0 | 1 | 2 | 3;
export type DomainEntitiesFinanceLedgerFinanceBudgetCentreRowDto = {
  original?: number;
  budget?: number;
  actual?: number;
  committed?: number;
  difference?: number;
  yearBudget?: number;
  yearForecast?: number | null;
  costCentreId?: string | null;
  label?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceBudgetRowDto = {
  original?: number;
  budget?: number;
  actual?: number;
  committed?: number;
  difference?: number;
  yearBudget?: number;
  yearForecast?: number | null;
  kind?: DomainEntitiesFinanceLedgerFinanceStatementRowKind;
  label?: string | null;
  accountId?: string | null;
  number?: string | null;
  notBudgeted?: boolean;
  centres?: DomainEntitiesFinanceLedgerFinanceBudgetCentreRowDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceBudgetComparisonDto = {
  year?: number;
  startDate?: string;
  fromMonth?: number;
  toMonth?: number;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  original?: DomainEntitiesFinanceLedgerFinanceBudgetLinkDto;
  current?: DomainEntitiesFinanceLedgerFinanceBudgetLinkDto;
  forecast?: DomainEntitiesFinanceLedgerFinanceBudgetLinkDto;
  costCentres?: string[] | null;
  rows?: DomainEntitiesFinanceLedgerFinanceBudgetRowDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceStatementGroup =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;
export type DomainEntitiesFinanceLedgerFinanceAccountDto = {
  id?: string;
  number?: string | null;
  name?: string | null;
  type?: DomainEntitiesFinanceLedgerFinanceAccountType;
  role?: DomainEntitiesFinanceLedgerFinanceAccountRole;
  group?: DomainEntitiesFinanceLedgerFinanceStatementGroup;
  control?: DomainEntitiesFinanceLedgerFinanceAccountRole;
  needsCostCentre?: boolean;
  isClosed?: boolean;
  version?: number;
};
export type DomainEntitiesFinanceLedgerFinanceBudgetMonthDto = {
  from?: string;
  to?: string;
  original?: number;
  budget?: number;
  actual?: number;
  committed?: number;
  difference?: number;
  forecast?: number | null;
};
export type DomainEntitiesFinanceLedgerFinanceBudgetMonthsDto = {
  account?: DomainEntitiesFinanceLedgerFinanceAccountDto;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  months?: DomainEntitiesFinanceLedgerFinanceBudgetMonthDto[] | null;
  total?: DomainEntitiesFinanceLedgerFinanceBudgetMonthDto;
};
export type DomainEntitiesFinanceLedgerCreateFinanceForecastRequest = {
  requestId?: string;
  year?: number;
  name?: string | null;
  reason?: string | null;
  actualMonths?: number;
};
export type DomainEntitiesFinanceLedgerCreateFinanceBudgetTransferRequest = {
  requestId?: string;
  year?: number;
  reason?: string | null;
  fromAccountId?: string;
  fromCostCentreId?: string | null;
  toAccountId?: string;
  toCostCentreId?: string | null;
  months?: number[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceBudgetProblemDto = {
  row?: number;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceBudgetImportDto = {
  loaded?: number;
  problems?: DomainEntitiesFinanceLedgerFinanceBudgetProblemDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceBudgetImportRow = {
  row?: number;
  account?: string | null;
  costCentre?: string | null;
  months?: string[] | null;
};
export type DomainEntitiesFinanceLedgerImportFinanceBudgetRequest = {
  version?: number;
  rows?: DomainEntitiesFinanceLedgerFinanceBudgetImportRow[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceBudgetSpread = 0 | 1;
export type DomainEntitiesFinanceLedgerSetFinanceBudgetLineRequest = {
  accountId?: string;
  costCentreId?: string | null;
  months?: number[] | null;
  total?: number | null;
  spread?: DomainEntitiesFinanceLedgerFinanceBudgetSpread;
  version?: number;
};
export type DomainEntitiesFinanceLedgerFinanceBudgetVersionRequest = {
  version?: number;
};
export type DomainEntitiesFinanceLedgerFinanceBudgetAction = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceBudgetBasis = 0 | 1 | 2 | 3;
export type DomainEntitiesFinanceLedgerFinanceBudgetRuleDto = {
  id?: string;
  accountId?: string | null;
  account?: string | null;
  fromDate?: string;
  action?: DomainEntitiesFinanceLedgerFinanceBudgetAction;
  basis?: DomainEntitiesFinanceLedgerFinanceBudgetBasis;
  tolerancePercent?: number;
  reason?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
  ownMayApprove?: boolean;
  decidedBy?: string | null;
  decidedAt?: string | null;
  decisionReason?: string | null;
};
export type DomainEntitiesFinanceLedgerSetFinanceBudgetRuleRequest = {
  accountId?: string | null;
  fromDate?: string;
  action?: DomainEntitiesFinanceLedgerFinanceBudgetAction;
  basis?: DomainEntitiesFinanceLedgerFinanceBudgetBasis;
  tolerancePercent?: number;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceCommitmentStage = 0 | 1;
export type DomainEntitiesFinanceLedgerFinanceBudgetOutcome = 0 | 1 | 2 | 3 | 4;
export type DomainEntitiesFinanceLedgerFinanceCommitmentDto = {
  sourceKey?: string | null;
  reference?: string | null;
  description?: string | null;
  stage?: DomainEntitiesFinanceLedgerFinanceCommitmentStage;
  account?: string | null;
  costCentre?: string | null;
  date?: string;
  open?: number;
  outcome?: DomainEntitiesFinanceLedgerFinanceBudgetOutcome;
  message?: string | null;
  reason?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceCommitmentDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceCommitmentDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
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
export type DomainEntitiesFinanceLedgerFinanceCloseState = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceCloseResult = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceCloseTaskDto = {
  key?: string | null;
  name?: string | null;
  detail?: string | null;
  state?: DomainEntitiesFinanceLedgerFinanceCloseState;
  page?: string | null;
  canSign?: boolean;
  signerId?: string | null;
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
export type DomainEntitiesFinanceLedgerFinancePeriodReopeningDto = {
  ownMayApprove?: boolean;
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
export type DomainEntitiesFinanceLedgerFinancePromiseState = 0 | 1 | 2 | 3 | 4;
export type DomainEntitiesFinanceLedgerFinanceCollectionRowDto = {
  notDue?: number;
  days1To30?: number;
  days31To60?: number;
  days61To90?: number;
  over90?: number;
  unmatched?: number;
  total?: number;
  partyId?: string;
  name?: string | null;
  late?: number;
  disputed?: number;
  daysLate?: number;
  lastReminderOn?: string | null;
  lastReminderLevel?: number | null;
  nextLevel?: number | null;
  reminderWaits?: boolean;
  promise?: DomainEntitiesFinanceLedgerFinancePromiseState;
  promisedOn?: string | null;
  nextOn?: string | null;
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
export type DomainEntitiesFinanceLedgerFinanceCollectionsDto = {
  asOf?: string;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  rows?: DomainEntitiesFinanceLedgerFinanceCollectionRowDto[] | null;
  total?: DomainEntitiesFinanceLedgerFinanceAgeingAmountsDto;
};
export type DomainEntitiesFinanceLedgerFinanceCollectionNoteDto = {
  id?: string;
  date?: string;
  contact?: string | null;
  text?: string | null;
  nextOn?: string | null;
  promisedAmount?: number | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  promisedOn?: string | null;
  received?: number;
  state?: DomainEntitiesFinanceLedgerFinancePromiseState;
  createdBy?: string | null;
  createdAt?: string;
  cancelReason?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceCollectionNoteDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceCollectionNoteDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerCreateFinanceCollectionNoteRequest = {
  requestId?: string;
  partyId?: string;
  date?: string;
  contact?: string | null;
  text?: string | null;
  nextOn?: string | null;
};
export type DomainEntitiesFinanceLedgerCreateFinancePromiseRequest = {
  requestId?: string;
  partyId?: string;
  date?: string;
  contact?: string | null;
  text?: string | null;
  nextOn?: string | null;
  amount?: number;
  currencyId?: string;
  promisedOn?: string;
};
export type DomainEntitiesFinanceLedgerFinanceReminderLevelDto = {
  id?: string;
  level?: number;
  name?: string | null;
  daysLate?: number;
  subject?: string | null;
  body?: string | null;
  inUse?: boolean;
  version?: number;
  updatedBy?: string | null;
  updatedAt?: string;
};
export type DomainEntitiesFinanceLedgerSaveFinanceReminderLevelRequest = {
  id?: string | null;
  level?: number;
  name?: string | null;
  daysLate?: number;
  subject?: string | null;
  body?: string | null;
  inUse?: boolean;
  version?: number;
};
export type DomainEntitiesFinanceLedgerFinanceReminderItem = {
  entryLineId?: string;
  document?: string | null;
  date?: string;
  dueDate?: string;
  daysLate?: number;
  currencyId?: string;
  currency?: string | null;
  open?: number;
  disputed?: number;
};
export type DomainEntitiesFinanceLedgerFinanceReminderStatus = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceReminderDto = {
  id?: string;
  partyId?: string;
  customer?: string | null;
  level?: number;
  levelName?: string | null;
  date?: string;
  subject?: string | null;
  body?: string | null;
  items?: DomainEntitiesFinanceLedgerFinanceReminderItem[] | null;
  status?: DomainEntitiesFinanceLedgerFinanceReminderStatus;
  createdBy?: string | null;
  createdAt?: string;
  sentOn?: string | null;
  sentHow?: string | null;
  closedBy?: string | null;
  cancelReason?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceReminderDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceReminderDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerPrepareFinanceReminderRequest = {
  requestId?: string;
  partyId?: string;
  level?: number;
  subject?: string | null;
  body?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceReminderDraftDto = {
  level?: number;
  levelName?: string | null;
  subject?: string | null;
  body?: string | null;
  items?: DomainEntitiesFinanceLedgerFinanceReminderItem[] | null;
};
export type DomainEntitiesFinanceLedgerConfirmFinanceReminderRequest = {
  sentOn?: string;
  sentHow?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceCustomerStatementLineDto = {
  date?: string;
  document?: string | null;
  description?: string | null;
  dueDate?: string | null;
  charged?: number;
  paid?: number;
  balance?: number;
};
export type DomainEntitiesFinanceLedgerFinanceCustomerStatementPartDto = {
  notDue?: number;
  days1To30?: number;
  days31To60?: number;
  days61To90?: number;
  over90?: number;
  unmatched?: number;
  total?: number;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  opening?: number;
  charged?: number;
  paid?: number;
  closing?: number;
  lines?: DomainEntitiesFinanceLedgerFinanceCustomerStatementLineDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceCustomerStatementDto = {
  company?: string | null;
  customer?: string | null;
  from?: string;
  to?: string;
  parts?: DomainEntitiesFinanceLedgerFinanceCustomerStatementPartDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceDisputeStatus = 0 | 1;
export type DomainEntitiesFinanceLedgerFinanceDisputeOutcome = 0 | 1 | 2 | 3;
export type DomainEntitiesFinanceLedgerFinanceDisputeDto = {
  id?: string;
  partyId?: string;
  customer?: string | null;
  entryLineId?: string;
  document?: string | null;
  amount?: number;
  open?: number;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  openedOn?: string;
  reason?: string | null;
  ownerId?: string;
  owner?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceDisputeStatus;
  version?: number;
  createdBy?: string | null;
  outcome?: DomainEntitiesFinanceLedgerFinanceDisputeOutcome;
  outcomeText?: string | null;
  settledOn?: string | null;
  settledBy?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceSettingPersonDto = {
  id?: string;
  name?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceDisputesDto = {
  rows?: DomainEntitiesFinanceLedgerFinanceDisputeDto[] | null;
  people?: DomainEntitiesFinanceLedgerFinanceSettingPersonDto[] | null;
};
export type DomainEntitiesFinanceLedgerOpenFinanceDisputeRequest = {
  requestId?: string;
  entryLineId?: string;
  amount?: number;
  openedOn?: string;
  reason?: string | null;
  ownerId?: string;
};
export type DomainEntitiesFinanceLedgerAssignFinanceDisputeRequest = {
  ownerId?: string;
  version?: number;
};
export type DomainEntitiesFinanceLedgerSettleFinanceDisputeRequest = {
  outcome?: DomainEntitiesFinanceLedgerFinanceDisputeOutcome;
  outcomeText?: string | null;
  settledOn?: string;
  version?: number;
};
export type DomainEntitiesFinanceLedgerFinanceCostCentreDto = {
  id?: string;
  code?: string | null;
  name?: string | null;
  departmentId?: string | null;
  department?: string | null;
  managerId?: string | null;
  manager?: string | null;
  isClosed?: boolean;
  version?: number;
};
export type DomainEntitiesFinanceLedgerCreateFinanceCostCentreRequest = {
  code?: string | null;
  name?: string | null;
  departmentId?: string | null;
  managerId?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceCostCentreChoicesDto = {
  departments?: DomainEntitiesFinanceLedgerFinanceOptionDto[] | null;
  people?: DomainEntitiesFinanceLedgerFinanceOptionDto[] | null;
};
export type DomainEntitiesFinanceLedgerEditFinanceCostCentreRequest = {
  name?: string | null;
  departmentId?: string | null;
  managerId?: string | null;
  isClosed?: boolean;
  version?: number;
};
export type DomainEntitiesFinanceLedgerFinanceExposureDto = {
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  openItems?: number;
  delivered?: number;
  orders?: number;
  total?: number;
  limit?: number | null;
  daysLate?: number;
  onHold?: boolean;
  reasons?: string[] | null;
  releasedUntil?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceCreditCustomerDto = {
  partyId?: string | null;
  customerId?: string | null;
  name?: string | null;
  exposure?: DomainEntitiesFinanceLedgerFinanceExposureDto;
  limitWaits?: boolean;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceCreditCustomerDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceCreditCustomerDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceCreditLimitDto = {
  id?: string;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
  decidedBy?: string | null;
  decidedAt?: string | null;
  decisionReason?: string | null;
  partyId?: string;
  customer?: string | null;
  fromDate?: string;
  amount?: number | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  reason?: string | null;
  inUse?: boolean;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceCreditLimitDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceCreditLimitDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerAskFinanceCreditLimitRequest = {
  requestId?: string;
  partyId?: string | null;
  customerId?: string | null;
  fromDate?: string;
  amount?: number | null;
  currencyId?: string;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceCreditReleaseDto = {
  id?: string;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
  decidedBy?: string | null;
  decidedAt?: string | null;
  decisionReason?: string | null;
  partyId?: string;
  customer?: string | null;
  untilDate?: string;
  upTo?: number | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  reason?: string | null;
  endedAt?: string | null;
  endedBy?: string | null;
  endReason?: string | null;
  inUse?: boolean;
  ownMayApprove?: boolean;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceCreditReleaseDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceCreditReleaseDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerAskFinanceCreditReleaseRequest = {
  requestId?: string;
  partyId?: string;
  untilDate?: string;
  upTo?: number | null;
  currencyId?: string | null;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceCreditOutcome = 0 | 1 | 2 | 3;
export type DomainEntitiesFinanceLedgerFinanceCreditCheckDto = {
  id?: string;
  partyId?: string | null;
  customer?: string | null;
  document?: string | null;
  checkedAt?: string;
  outcome?: DomainEntitiesFinanceLedgerFinanceCreditOutcome;
  detail?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceCreditCheckDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceCreditCheckDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceDeliveryAction = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceCreditRuleDto = {
  id?: string;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
  decidedBy?: string | null;
  decidedAt?: string | null;
  decisionReason?: string | null;
  fromDate?: string;
  action?: DomainEntitiesFinanceLedgerFinanceDeliveryAction;
  lateDays?: number;
  countDelivered?: boolean;
  countOrders?: boolean;
  needsLimit?: boolean;
  disputedOutOfHolds?: boolean;
  disputedOutOfReminders?: boolean;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceCreditRulesDto = {
  now?: DomainEntitiesFinanceLedgerFinanceCreditRuleDto;
  history?: DomainEntitiesFinanceLedgerFinanceCreditRuleDto[] | null;
};
export type DomainEntitiesFinanceLedgerAskFinanceCreditRuleRequest = {
  fromDate?: string;
  action?: DomainEntitiesFinanceLedgerFinanceDeliveryAction;
  lateDays?: number;
  countDelivered?: boolean;
  countOrders?: boolean;
  needsLimit?: boolean;
  disputedOutOfHolds?: boolean;
  disputedOutOfReminders?: boolean;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceDeliveryCreditDto = {
  action?: DomainEntitiesFinanceLedgerFinanceDeliveryAction;
  detail?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceDeliveryKind = 0 | 1;
export type DomainEntitiesFinanceLedgerFinanceDailyArea =
  0 | 1 | 2 | 3 | 4 | 5 | 6;
export type DomainEntitiesFinanceLedgerFinanceDailyAreaDto = {
  area?: DomainEntitiesFinanceLedgerFinanceDailyArea;
  on?: boolean;
  fromDate?: string | null;
  switchedOnAt?: string | null;
  switchedOnBy?: string | null;
  usedBy?: string | null;
  waiting?: number;
  needsPerson?: number;
};
export type DomainEntitiesFinanceLedgerSwitchFinanceDailyAreaRequest = {
  on?: boolean;
  fromDate?: string | null;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceDailyKind =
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
  | 18;
export type DomainEntitiesFinanceLedgerFinanceDailyStatus =
  0 | 1 | 2 | 3 | 4 | 5;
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
  | 20
  | 21
  | 22
  | 23
  | 30
  | 50
  | 60
  | 61
  | 62
  | 63
  | 64
  | 65
  | 66
  | 67
  | 80
  | 81
  | 82
  | 83
  | 84
  | 85
  | 86
  | 87
  | 88
  | 90
  | 91
  | 92
  | 93
  | 94
  | 95
  | 96
  | 98
  | 99
  | 100
  | 101
  | 102
  | 103
  | 104
  | 105
  | 106
  | 107
  | 108
  | 109
  | 110
  | 111
  | 112
  | 113
  | 120
  | 121
  | 122
  | 123
  | 124
  | 125
  | 126
  | 127
  | 128
  | 130
  | 131
  | 132
  | 133
  | 140
  | 141
  | 142;
export type DomainEntitiesFinanceLedgerFinanceEventStatus = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceDailyLedgerFactDto = {
  id?: string;
  type?: DomainEntitiesFinanceLedgerFinanceEventType;
  description?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceEventStatus;
  waitReason?: string | null;
  entry?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto;
};
export type DomainEntitiesFinanceLedgerFinanceDailyFactDto = {
  id?: string;
  area?: DomainEntitiesFinanceLedgerFinanceDailyArea;
  kind?: DomainEntitiesFinanceLedgerFinanceDailyKind;
  sourceId?: string;
  date?: string;
  reference?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceDailyStatus;
  reason?: string | null;
  addedLate?: boolean;
  createdAt?: string;
  createdBy?: string | null;
  settledBy?: string | null;
  settledAt?: string | null;
  facts?: DomainEntitiesFinanceLedgerFinanceDailyLedgerFactDto[] | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceDailyFactDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceDailyFactDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceDailySettlement = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerSettleFinanceDailyFactRequest = {
  settlement?: DomainEntitiesFinanceLedgerFinanceDailySettlement;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceDailyProblem =
  0 | 1 | 2 | 3 | 4 | 5;
export type DomainEntitiesFinanceLedgerFinanceDailyFinding = {
  problem?: DomainEntitiesFinanceLedgerFinanceDailyProblem;
  area?: DomainEntitiesFinanceLedgerFinanceDailyArea;
  kind?: DomainEntitiesFinanceLedgerFinanceDailyKind;
  sourceId?: string;
  reference?: string | null;
  date?: string;
  explanation?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceDailyCheckDto = {
  id?: string;
  ranAt?: string;
  more?: boolean;
  ranBy?: string | null;
  compared?: number;
  findings?: DomainEntitiesFinanceLedgerFinanceDailyFinding[] | null;
};
export type DomainEntitiesFinanceLedgerRecordMissingFinanceFactRequest = {
  kind?: DomainEntitiesFinanceLedgerFinanceDailyKind;
  sourceId?: string;
};
export type DomainEntitiesFinanceLedgerFinanceDailyPaymentDto = {
  factId?: string;
  reference?: string | null;
  paidTo?: string | null;
  for?: string | null;
  received?: boolean;
  amount?: number;
  currencyId?: string;
  currency?: string | null;
  paymentDate?: string;
  recordedBy?: string | null;
  recordedById?: string;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceDailyPaymentDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceDailyPaymentDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceDailyBankAccountDto = {
  id?: string;
  name?: string | null;
  currencyId?: string;
  currency?: string | null;
};
export type DomainEntitiesFinanceLedgerConfirmFinancePaymentRequest = {
  paidOn?: string;
  bankAccountId?: string | null;
  bankAmount?: number | null;
};
export type DomainEntitiesFinanceLedgerFinanceProductionCost = 0 | 1;
export type DomainEntitiesFinanceLedgerFinanceBatchHoursDto = {
  id?: string;
  productionId?: string;
  batchNumber?: string | null;
  product?: string | null;
  kind?: DomainEntitiesFinanceLedgerFinanceProductionCost;
  workCentre?: string | null;
  hours?: number;
  date?: string;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  ownMayApprove?: boolean;
  createdById?: string;
  createdBy?: string | null;
  decidedBy?: string | null;
  decisionReason?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceBatchHoursDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceBatchHoursDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerCreateFinanceBatchHoursRequest = {
  productionId?: string;
  kind?: DomainEntitiesFinanceLedgerFinanceProductionCost;
  workCentre: string;
  hours?: number;
  date?: string;
};
export type DomainEntitiesFinanceLedgerFinanceProductionBatchDto = {
  productionId?: string;
  batchNumber?: string | null;
  product?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceWorkCentreDto = {
  kind?: DomainEntitiesFinanceLedgerFinanceProductionCost;
  workCentre?: string | null;
  fromDate?: string;
};
export type DomainEntitiesFinanceLedgerFinanceDealingKind =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type DomainEntitiesFinanceLedgerFinanceDealingStatus =
  0 | 1 | 2 | 3 | 4 | 5;
export type DomainEntitiesFinanceLedgerFinanceDealingSummaryDto = {
  id?: string;
  number?: number;
  kind?: DomainEntitiesFinanceLedgerFinanceDealingKind;
  date?: string;
  dueDate?: string | null;
  isClaim?: boolean;
  otherCompany?: string | null;
  otherCompanyId?: string;
  document?: string | null;
  description?: string | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  amount?: number;
  open?: number;
  status?: DomainEntitiesFinanceLedgerFinanceDealingStatus;
  preparedHere?: boolean;
  cancelWaitsHere?: boolean | null;
  createdById?: string;
  version?: number;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceDealingSummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceDealingSummaryDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceDealingPriceBasis = 0 | 1 | 2 | 3;
export type DomainEntitiesFinanceLedgerFinanceDealingLotRequest = {
  lotId?: string;
  quantity?: number;
  amount?: number;
};
export type DomainEntitiesFinanceLedgerFinanceDealingPartRequest = {
  dealingId?: string;
  amount?: number;
};
export type DomainEntitiesFinanceLedgerCreateFinanceDealingRequest = {
  requestId?: string;
  kind?: DomainEntitiesFinanceLedgerFinanceDealingKind;
  otherCompanyId?: string;
  isClaim?: boolean;
  date?: string;
  dueDate?: string | null;
  document?: string | null;
  description?: string | null;
  currencyId?: string;
  amount?: number;
  priceBasis?: DomainEntitiesFinanceLedgerFinanceDealingPriceBasis;
  agreement?: string | null;
  costAccountId?: string | null;
  lots?: DomainEntitiesFinanceLedgerFinanceDealingLotRequest[] | null;
  parts?: DomainEntitiesFinanceLedgerFinanceDealingPartRequest[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceDealingLotDto = {
  number?: string | null;
  itemName?: string | null;
  unit?: string | null;
  quantity?: number;
  amount?: number;
};
export type DomainEntitiesFinanceLedgerFinanceDealingPartDto = {
  dealingId?: string;
  number?: number;
  kind?: DomainEntitiesFinanceLedgerFinanceDealingKind;
  isClaim?: boolean;
  date?: string;
  amount?: number;
};
export type DomainEntitiesFinanceLedgerFinanceDealingDto = {
  id?: string;
  number?: number;
  kind?: DomainEntitiesFinanceLedgerFinanceDealingKind;
  date?: string;
  dueDate?: string | null;
  isClaim?: boolean;
  otherCompany?: string | null;
  otherCompanyId?: string;
  document?: string | null;
  description?: string | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  amount?: number;
  open?: number;
  status?: DomainEntitiesFinanceLedgerFinanceDealingStatus;
  preparedHere?: boolean;
  cancelWaitsHere?: boolean | null;
  createdById?: string;
  version?: number;
  priceBasis?: DomainEntitiesFinanceLedgerFinanceDealingPriceBasis;
  agreement?: string | null;
  costAccount?: string | null;
  createdBy?: string | null;
  approvedBy?: string | null;
  acceptedBy?: string | null;
  remark?: string | null;
  answer?: string | null;
  cancelDate?: string | null;
  cancelReason?: string | null;
  cancelAskedBy?: string | null;
  cancelAskedById?: string | null;
  cancelAcceptedBy?: string | null;
  lots?: DomainEntitiesFinanceLedgerFinanceDealingLotDto[] | null;
  parts?: DomainEntitiesFinanceLedgerFinanceDealingPartDto[] | null;
  entries?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceDealingPartnerDto = {
  companyId?: string;
  name?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceDealingStockDto = {
  lotId?: string;
  number?: string | null;
  itemName?: string | null;
  unit?: string | null;
  quantity?: number;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceDealingStockDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceDealingStockDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceDealingStepRequest = {
  version?: number;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerAcceptFinanceDealingRequest = {
  version?: number;
  costAccountId?: string | null;
};
export type DomainEntitiesFinanceLedgerCancelFinanceDealingRequest = {
  version?: number;
  date?: string;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerAnswerFinanceDealingCancellationRequest =
  {
    version?: number;
    agree?: boolean;
    reason?: string | null;
  };
export type DomainEntitiesFinanceLedgerFinanceAssetRunKind = 0 | 1;
export type DomainEntitiesFinanceLedgerFinanceAssetRunDto = {
  id?: string;
  month?: string;
  kind?: DomainEntitiesFinanceLedgerFinanceAssetRunKind;
  status?: DomainEntitiesFinanceLedgerFinanceAssetChangeStatus;
  total?: number;
  exchange?: number;
  count?: number;
  entry?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto;
  createdById?: string;
  createdBy?: string | null;
  decidedBy?: string | null;
  decisionReason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceAssetRunsDto = {
  next?: string | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  runs?: DomainEntitiesFinanceLedgerFinanceAssetRunDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceAssetRunUnits = {
  assetId?: string;
  units?: number;
};
export type DomainEntitiesFinanceLedgerFinanceAssetRunRequest = {
  requestId?: string;
  month?: string;
  units?: DomainEntitiesFinanceLedgerFinanceAssetRunUnits[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceAssetRunLine = {
  id?: string;
  number?: string | null;
  name?: string | null;
  amount?: number;
  units?: number;
  exchange?: number;
  factory?: boolean;
};
export type DomainEntitiesFinanceLedgerFinanceAssetRunDetailDto = {
  id?: string;
  month?: string;
  kind?: DomainEntitiesFinanceLedgerFinanceAssetRunKind;
  status?: DomainEntitiesFinanceLedgerFinanceAssetChangeStatus;
  total?: number;
  exchange?: number;
  count?: number;
  entry?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto;
  createdById?: string;
  createdBy?: string | null;
  decidedBy?: string | null;
  decisionReason?: string | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  lines?: DomainEntitiesFinanceLedgerFinanceAssetRunLine[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceAssetRunPreviewDto = {
  month?: string;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  lines?: DomainEntitiesFinanceLedgerFinanceAssetRunLine[] | null;
  total?: number;
  exchange?: number;
  problems?: string[] | null;
  needUnits?: DomainEntitiesFinanceLedgerFinanceAssetRunLine[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceAssetTaxLine = {
  taxClass?: string | null;
  name?: string | null;
  itemId?: string | null;
  item?: string | null;
  rate?: number;
  cost?: number;
  opening?: number;
  added?: number;
  sold?: number;
  allowance?: number;
  income?: number;
  closing?: number;
};
export type DomainEntitiesFinanceLedgerFinanceAssetTaxItemKind = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceAssetTaxItemDto = {
  id?: string;
  kind?: DomainEntitiesFinanceLedgerFinanceAssetTaxItemKind;
  taxClass?: string | null;
  description?: string | null;
  date?: string;
  amount?: number;
  allowedBefore?: number;
};
export type DomainEntitiesFinanceLedgerFinanceAssetTaxYearDto = {
  id?: string;
  year?: number;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  allowance?: number;
  createdById?: string;
  createdBy?: string | null;
  decidedBy?: string | null;
  decisionReason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceAssetTaxBookDto = {
  missing?: string | null;
  rules?: string | null;
  notes?: string[] | null;
  reviewedBy?: string | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  year?: number;
  from?: string | null;
  to?: string | null;
  lines?: DomainEntitiesFinanceLedgerFinanceAssetTaxLine[] | null;
  allowance?: number;
  income?: number;
  closing?: number;
  problems?: string[] | null;
  items?: DomainEntitiesFinanceLedgerFinanceAssetTaxItemDto[] | null;
  years?: DomainEntitiesFinanceLedgerFinanceAssetTaxYearDto[] | null;
  classes?: DomainEntitiesFinanceLedgerFinanceTaxClassDto[] | null;
};
export type DomainEntitiesFinanceLedgerCreateFinanceAssetTaxOpeningRequest = {
  taxClass?: string | null;
  date?: string;
  amount?: number;
  allowedBefore?: number;
  lifeYears?: number | null;
  assetId?: string | null;
  description?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceAssetCountStatus = 0 | 1;
export type DomainEntitiesFinanceLedgerFinanceAssetCountDto = {
  id?: string;
  name?: string | null;
  date?: string;
  location?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceAssetCountStatus;
  total?: number;
  counted?: number;
  missing?: number;
  elsewhere?: number;
  createdById?: string;
  createdBy?: string | null;
  decidedBy?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceAssetCountDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceAssetCountDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerCreateFinanceAssetCountRequest = {
  name?: string | null;
  date?: string;
  location?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceAssetFound = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceAssetCondition = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceAssetCountLineDto = {
  assetId?: string;
  number?: string | null;
  name?: string | null;
  serialNumber?: string | null;
  expected?: string | null;
  found?: DomainEntitiesFinanceLedgerFinanceAssetFound;
  location?: string | null;
  condition?: DomainEntitiesFinanceLedgerFinanceAssetCondition;
  note?: string | null;
  countedBy?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceAssetCountDetailDto = {
  id?: string;
  name?: string | null;
  date?: string;
  location?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceAssetCountStatus;
  total?: number;
  counted?: number;
  missing?: number;
  elsewhere?: number;
  createdById?: string;
  createdBy?: string | null;
  decidedBy?: string | null;
  countedByMe?: boolean;
  lines?: DomainEntitiesFinanceLedgerFinanceAssetCountLineDto[] | null;
};
export type DomainEntitiesFinanceLedgerCountFinanceAssetRequest = {
  assetId?: string;
  found?: DomainEntitiesFinanceLedgerFinanceAssetFound;
  location?: string | null;
  condition?: DomainEntitiesFinanceLedgerFinanceAssetCondition;
  note?: string | null;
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
export type DomainEntitiesFinanceLedgerFinanceEventTypeDto = {
  type?: DomainEntitiesFinanceLedgerFinanceEventType;
  amounts?: string[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceSide = 0 | 1;
export type DomainEntitiesFinanceLedgerFinancePostingRuleLine = {
  side?: DomainEntitiesFinanceLedgerFinanceSide;
  role?: DomainEntitiesFinanceLedgerFinanceAccountRole;
  amount?: string | null;
};
export type DomainEntitiesFinanceLedgerFinancePostingRuleDto = {
  ownMayApprove?: boolean;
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
  costCentreId?: string | null;
  costCentre?: string | null;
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
  costCentreId?: string | null;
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
  costCentres?: DomainEntitiesFinanceLedgerFinanceOptionDto[] | null;
  me?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  myLevel?: DomainEntitiesEmployeesEmployeeLevel;
  mostSpreadMonths?: number;
  receiptFrom?: number;
};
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
export type DomainEntitiesFinanceLedgerFinanceFacilityLimitDto = {
  id?: string;
  version?: number;
  fromDate?: string;
  limit?: number;
  expiresOn?: string;
  reason?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  ownMayApprove?: boolean;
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
export type DomainEntitiesFinanceLedgerFinanceGroupGoodsLinkDto = {
  id?: string;
  batchId?: string;
  batchNumber?: string | null;
  material?: string | null;
  grnNumber?: string | null;
  quantity?: number;
  note?: string | null;
  createdAt?: string;
  createdBy?: string | null;
  undoneAt?: string | null;
  undoneBy?: string | null;
  undoReason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceGroupGoodsDto = {
  lotId?: string;
  number?: string | null;
  itemName?: string | null;
  unit?: string | null;
  seller?: string | null;
  bought?: number;
  linked?: number;
  inQuarantine?: number;
  links?: DomainEntitiesFinanceLedgerFinanceGroupGoodsLinkDto[] | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceGroupGoodsDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceGroupGoodsDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceReceivedBatchDto = {
  batchId?: string;
  batchNumber?: string | null;
  material?: string | null;
  grnNumber?: string | null;
  receivedOn?: string;
  quantity?: number;
  unit?: string | null;
  inLedgerUnit?: number | null;
  needsNote?: boolean;
  refusal?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceReceivedBatchDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceReceivedBatchDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerLinkFinanceGroupGoodsRequest = {
  batchId?: string;
  note?: string | null;
};
export type DomainEntitiesFinanceLedgerUndoFinanceGroupGoodsLinkRequest = {
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceOwnershipChangeDto = {
  id?: string;
  date?: string;
  share?: number;
  price?: number;
  cost?: number;
  postInBooks?: boolean;
  reason?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  decidedBy?: string | null;
  decisionReason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceGroupCompanyDto = {
  companyId?: string | null;
  name?: string | null;
  isParent?: boolean;
  share?: number | null;
  ledgerCurrency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  unmatchedAccounts?: number;
  changes?: DomainEntitiesFinanceLedgerFinanceOwnershipChangeDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceGroupDto = {
  id?: string;
  name?: string | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  version?: number;
  practice?: boolean;
  companies?: DomainEntitiesFinanceLedgerFinanceGroupCompanyDto[] | null;
};
export type DomainEntitiesFinanceLedgerCreateFinanceGroupRequest = {
  name?: string | null;
  currencyId?: string;
  parentCompanyId?: string;
  date?: string;
};
export type DomainEntitiesFinanceLedgerEditFinanceGroupRequest = {
  name?: string | null;
  version?: number;
};
export type DomainEntitiesFinanceLedgerFinanceMemberDto = {
  userId?: string;
  name?: string | null;
  isMember?: boolean;
};
export type DomainEntitiesFinanceLedgerSetFinanceMembersRequest = {
  userIds?: string[] | null;
};
export type DomainEntitiesFinanceLedgerAddFinanceGroupCompanyRequest = {
  companyId?: string;
};
export type DomainEntitiesFinanceLedgerCreateFinanceOwnershipChangeRequest = {
  companyId?: string;
  date?: string;
  share?: number;
  price?: number;
  postInBooks?: boolean;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceGroupRateKind = 0 | 1;
export type DomainEntitiesFinanceLedgerFinanceGroupRateDto = {
  id?: string;
  kind?: DomainEntitiesFinanceLedgerFinanceGroupRateKind;
  date?: string;
  baseCurrency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  quoteCurrency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  rate?: number;
  source?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  decidedBy?: string | null;
  decisionReason?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceGroupRateDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceGroupRateDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerCreateFinanceGroupRateRequest = {
  kind?: DomainEntitiesFinanceLedgerFinanceGroupRateKind;
  date?: string;
  baseCurrencyId?: string;
  quoteCurrencyId?: string;
  rate?: number;
  source?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceGroupInflationDto = {
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  year?: number;
  veryHigh?: boolean;
  reason?: string | null;
  decidedBy?: string | null;
  decidedAt?: string;
};
export type DomainEntitiesFinanceLedgerSetFinanceGroupInflationRequest = {
  currencyId?: string;
  year?: number;
  veryHigh?: boolean;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceGroupAccountDto = {
  id?: string;
  number?: string | null;
  name?: string | null;
  type?: DomainEntitiesFinanceLedgerFinanceAccountType;
  place?: DomainEntitiesFinanceLedgerFinanceStatementGroup;
  version?: number;
};
export type DomainEntitiesFinanceLedgerCreateFinanceGroupAccountRequest = {
  number?: string | null;
  name?: string | null;
  type?: DomainEntitiesFinanceLedgerFinanceAccountType;
  place?: DomainEntitiesFinanceLedgerFinanceStatementGroup;
};
export type DomainEntitiesFinanceLedgerEditFinanceGroupAccountRequest = {
  name?: string | null;
  place?: DomainEntitiesFinanceLedgerFinanceStatementGroup;
  version?: number;
};
export type DomainEntitiesFinanceLedgerFinanceGroupAccountMatchDto = {
  accountId?: string;
  number?: string | null;
  name?: string | null;
  type?: DomainEntitiesFinanceLedgerFinanceAccountType;
  groupAccountId?: string | null;
  suggestedId?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceGroupAccountChoiceDto = {
  accountId?: string;
  groupAccountId?: string;
};
export type DomainEntitiesFinanceLedgerSetFinanceGroupAccountMatchesRequest = {
  matches?: DomainEntitiesFinanceLedgerFinanceGroupAccountChoiceDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceGroupBalanceDto = {
  claimCompany?: string | null;
  debtCompany?: string | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  claim?: number;
  debt?: number;
  difference?: number;
  waiting?: number;
  waitingAmount?: number;
};
export type DomainEntitiesFinanceLedgerFinanceGroupEntryLineDto = {
  number?: string | null;
  label?: string | null;
  debit?: number;
  credit?: number;
};
export type DomainEntitiesFinanceLedgerFinanceGroupEntryDto = {
  id?: string;
  number?: number | null;
  date?: string;
  reason?: string | null;
  company?: string | null;
  total?: number;
  lines?: DomainEntitiesFinanceLedgerFinanceGroupEntryLineDto[] | null;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  decidedBy?: string | null;
  decisionReason?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceGroupEntryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceGroupEntryDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceGroupLine =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type DomainEntitiesFinanceLedgerFinanceGroupEntryLine = {
  groupAccountId?: string | null;
  line?: DomainEntitiesFinanceLedgerFinanceGroupLine;
  debit?: number;
  credit?: number;
};
export type DomainEntitiesFinanceLedgerCreateFinanceGroupEntryRequest = {
  requestId?: string;
  date?: string;
  reason?: string | null;
  companyId?: string | null;
  lines?: DomainEntitiesFinanceLedgerFinanceGroupEntryLine[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceGroupColumnDto = {
  companyId?: string | null;
  name?: string | null;
  share?: number | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  closingRate?: number | null;
};
export type DomainEntitiesFinanceLedgerFinanceGroupDetailDto = {
  companyId?: string;
  accountId?: string;
  number?: string | null;
  name?: string | null;
  ledger?: number;
  amount?: number;
  from?: string | null;
  to?: string;
};
export type DomainEntitiesFinanceLedgerFinanceGroupRowDto = {
  kind?: DomainEntitiesFinanceLedgerFinanceStatementRowKind;
  label?: string | null;
  groupAccountId?: string | null;
  line?: DomainEntitiesFinanceLedgerFinanceGroupLine;
  number?: string | null;
  companies?: number[] | null;
  adjustments?: number | null;
  amount?: number | null;
  details?: DomainEntitiesFinanceLedgerFinanceGroupDetailDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceGroupAdjustmentKind =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type DomainEntitiesFinanceLedgerFinanceGroupAdjustmentLineDto = {
  groupAccountId?: string | null;
  line?: DomainEntitiesFinanceLedgerFinanceGroupLine;
  number?: string | null;
  label?: string | null;
  amount?: number;
};
export type DomainEntitiesFinanceLedgerFinanceGroupAdjustmentDto = {
  kind?: DomainEntitiesFinanceLedgerFinanceGroupAdjustmentKind;
  label?: string | null;
  companyId?: string | null;
  otherCompanyId?: string | null;
  lines?: DomainEntitiesFinanceLedgerFinanceGroupAdjustmentLineDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceGroupProblemCode =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type DomainEntitiesFinanceLedgerFinanceGroupProblemEffect = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceGroupProblemDto = {
  code?: DomainEntitiesFinanceLedgerFinanceGroupProblemCode;
  effect?: DomainEntitiesFinanceLedgerFinanceGroupProblemEffect;
  companyId?: string | null;
  otherCompanyId?: string | null;
  detail?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceGroupReportDto = {
  groupId?: string;
  group?: string | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  from?: string;
  to?: string;
  calculatedAt?: string;
  columns?: DomainEntitiesFinanceLedgerFinanceGroupColumnDto[] | null;
  profitAndLoss?: DomainEntitiesFinanceLedgerFinanceGroupRowDto[] | null;
  balanceSheet?: DomainEntitiesFinanceLedgerFinanceGroupRowDto[] | null;
  adjustments?: DomainEntitiesFinanceLedgerFinanceGroupAdjustmentDto[] | null;
  problems?: DomainEntitiesFinanceLedgerFinanceGroupProblemDto[] | null;
  canPublish?: boolean;
};
export type DomainEntitiesFinanceLedgerFinanceGroupReportSummaryDto = {
  id?: string;
  from?: string;
  to?: string;
  version?: number;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
  decidedBy?: string | null;
  decidedAt?: string | null;
  decisionReason?: string | null;
};
export type DomainEntitiesFinanceLedgerPrepareFinanceGroupReportRequest = {
  from?: string;
  to?: string;
};
export type DomainEntitiesFinanceLedgerFinanceGroupExportDto = {
  notice?: string | null;
  exportedAt?: string;
  exportedBy?: string | null;
  version?: number | null;
  report?: DomainEntitiesFinanceLedgerFinanceGroupReportDto;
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
  ownMayApprove?: boolean;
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
  ownMayApprove?: boolean;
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
  ownMayApprove?: boolean;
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
export type DomainEntitiesFinanceLedgerFinanceLeaseExemption = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceLeaseStatus = 0 | 1 | 2 | 3;
export type DomainEntitiesFinanceLedgerFinanceLeaseRowDto = {
  id?: string;
  number?: string | null;
  name?: string | null;
  lessor?: string | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  startsOn?: string;
  endsOn?: string;
  exemption?: DomainEntitiesFinanceLedgerFinanceLeaseExemption;
  status?: DomainEntitiesFinanceLedgerFinanceLeaseStatus;
  amount?: number;
  value?: number;
  assetValue?: number;
  waiting?: boolean;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceLeaseRowDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceLeaseRowDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceLeasePayment = {
  date?: string;
  amount?: number;
};
export type DomainEntitiesFinanceLedgerCreateFinanceLeaseRequest = {
  requestId?: string;
  number?: string | null;
  name?: string | null;
  lessor?: string | null;
  contract?: string | null;
  classId?: string;
  factory?: boolean | null;
  currencyId?: string;
  startsOn?: string;
  endsOn?: string;
  yearRate?: number | null;
  payments?: DomainEntitiesFinanceLedgerFinanceLeasePayment[] | null;
  exemption?: DomainEntitiesFinanceLedgerFinanceLeaseExemption;
  purchaseOption?: boolean;
  startCosts?: number;
  incentive?: number;
  newValue?: number | null;
  assetMonths?: number | null;
  note?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceLeaseScheduleRowDto = {
  date?: string;
  opening?: number;
  interest?: number;
  payment?: number;
  closing?: number;
};
export type DomainEntitiesFinanceLedgerFinanceLeaseMoveDto = {
  entryId?: string;
  entryNumber?: number | null;
  date?: string;
  reason?: string | null;
  amount?: number;
  value?: number;
  interest?: number;
  exchange?: number;
  paid?: number;
  balanceAmount?: number;
  balance?: number;
};
export type DomainEntitiesFinanceLedgerFinanceLeaseChangeKind = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceLeaseChangeDto = {
  id?: string;
  leaseId?: string;
  leaseNumber?: string | null;
  leaseName?: string | null;
  kind?: DomainEntitiesFinanceLedgerFinanceLeaseChangeKind;
  date?: string;
  reason?: string | null;
  amount?: number;
  yearRate?: number | null;
  endsOn?: string | null;
  payments?: DomainEntitiesFinanceLedgerFinanceLeasePayment[] | null;
  givenBack?: number;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  status?: DomainEntitiesFinanceLedgerFinanceAssetChangeStatus;
  entry?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto;
  createdById?: string;
  createdBy?: string | null;
  decidedBy?: string | null;
  decisionReason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceLeaseDto = {
  id?: string;
  number?: string | null;
  name?: string | null;
  lessor?: string | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  startsOn?: string;
  endsOn?: string;
  exemption?: DomainEntitiesFinanceLedgerFinanceLeaseExemption;
  status?: DomainEntitiesFinanceLedgerFinanceLeaseStatus;
  amount?: number;
  value?: number;
  assetValue?: number;
  waiting?: boolean;
  ledgerCurrency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  contract?: string | null;
  class?: string | null;
  factory?: boolean;
  purchaseOption?: boolean;
  startCosts?: number;
  incentive?: number;
  newValue?: number | null;
  note?: string | null;
  yearRate?: number | null;
  assetId?: string | null;
  assetMonths?: number | null;
  endedOn?: string | null;
  schedule?: DomainEntitiesFinanceLedgerFinanceLeaseScheduleRowDto[] | null;
  payments?: DomainEntitiesFinanceLedgerFinanceLeasePayment[] | null;
  moves?: DomainEntitiesFinanceLedgerFinanceLeaseMoveDto[] | null;
  changes?: DomainEntitiesFinanceLedgerFinanceLeaseChangeDto[] | null;
  createdById?: string;
  createdBy?: string | null;
  decidedBy?: string | null;
  decisionReason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceLeasePreviewDto = {
  liability?: number;
  interest?: number;
  payments?: number;
  rows?: DomainEntitiesFinanceLedgerFinanceLeaseScheduleRowDto[] | null;
};
export type DomainEntitiesFinanceLedgerPreviewFinanceLeaseRequest = {
  startsOn?: string;
  yearRate?: number;
  payments?: DomainEntitiesFinanceLedgerFinanceLeasePayment[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceLeaseChangeRequest = {
  requestId?: string;
  date?: string;
  reason?: string | null;
  amount?: number;
  yearRate?: number | null;
  endsOn?: string | null;
  payments?: DomainEntitiesFinanceLedgerFinanceLeasePayment[] | null;
  givenBack?: number;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceLeaseChangeDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceLeaseChangeDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceLeaseClassDto = {
  class?: string | null;
  depreciation?: number;
  value?: number;
};
export type DomainEntitiesFinanceLedgerFinanceLeaseBand = 0 | 1 | 2 | 3;
export type DomainEntitiesFinanceLedgerFinanceLeaseMaturityDto = {
  band?: DomainEntitiesFinanceLedgerFinanceLeaseBand;
  amount?: number;
};
export type DomainEntitiesFinanceLedgerFinanceLeaseDisclosureDto = {
  from?: string;
  to?: string;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  depreciation?: number;
  interest?: number;
  shortTermRent?: number;
  lowValueRent?: number;
  exchange?: number;
  gainsAndLosses?: number;
  cashPaid?: number;
  assetsAdded?: number;
  assetValue?: number;
  classes?: DomainEntitiesFinanceLedgerFinanceLeaseClassDto[] | null;
  liability?: number;
  dueWithinAYear?: number;
  dueLater?: number;
  maturity?: DomainEntitiesFinanceLedgerFinanceLeaseMaturityDto[] | null;
  problem?: string | null;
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
export type DomainEntitiesFinanceLedgerFinanceTaxKind = 0 | 1 | 2 | 3 | 4 | 5;
export type DomainEntitiesFinanceLedgerFinanceTaxTreatment = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceTaxRecovery = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceTaxPart = {
  name?: string | null;
  rate?: number | null;
  on?: string[] | null;
  neverClaimed?: boolean;
};
export type DomainEntitiesFinanceLedgerFinancePackTaxCodeDto = {
  code?: string | null;
  name?: string | null;
  kind?: DomainEntitiesFinanceLedgerFinanceTaxKind;
  treatment?: DomainEntitiesFinanceLedgerFinanceTaxTreatment;
  recovery?: DomainEntitiesFinanceLedgerFinanceTaxRecovery;
  parts?: DomainEntitiesFinanceLedgerFinanceTaxPart[] | null;
  return?: string | null;
  yearlyThreshold?: number | null;
  from?: string;
  to?: string | null;
  source?: string | null;
  checked?: string;
  note?: string | null;
};
export type DomainEntitiesFinanceLedgerFinancePackTaxReturnDto = {
  key?: string | null;
  name?: string | null;
  dueDay?: number | null;
  claimMonths?: number | null;
  nothingBelow?: number | null;
  allAbove?: number | null;
  source?: string | null;
};
export type DomainEntitiesFinanceLedgerFinancePackIncomeTaxDto = {
  generalCode?: string | null;
  levyCodes?: string[] | null;
  instalments?: number;
  returnMonths?: number;
  lossYears?: number;
  source?: string | null;
};
export type DomainEntitiesFinanceLedgerFinancePackTaxDto = {
  codes?: DomainEntitiesFinanceLedgerFinancePackTaxCodeDto[] | null;
  returns?: DomainEntitiesFinanceLedgerFinancePackTaxReturnDto[] | null;
  incomeTax?: DomainEntitiesFinanceLedgerFinancePackIncomeTaxDto;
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
  tax?: DomainEntitiesFinanceLedgerFinancePackTaxDto;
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
export type DomainEntitiesFinanceLedgerFinanceSettingKind = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceSettingChoiceDto = {
  value?: string | null;
  name?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceSettingDto = {
  key?: string | null;
  group?: string | null;
  name?: string | null;
  explanation?: string | null;
  kind?: DomainEntitiesFinanceLedgerFinanceSettingKind;
  value?: string | null;
  default?: string | null;
  choices?: DomainEntitiesFinanceLedgerFinanceSettingChoiceDto[] | null;
  lowest?: number | null;
  highest?: number | null;
  unit?: string | null;
  changeWaits?: boolean;
};
export type DomainEntitiesFinanceLedgerFinanceOwnCloseTaskDto = {
  id?: string;
  name?: string | null;
  detail?: string | null;
  signerId?: string | null;
  signer?: string | null;
  changeWaits?: boolean;
};
export type DomainEntitiesFinanceLedgerFinanceSettingChangeDto = {
  id?: string;
  key?: string | null;
  name?: string | null;
  oldValue?: string | null;
  value?: string | null;
  reason?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
  decidedBy?: string | null;
  decidedAt?: string | null;
  decisionReason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceSettingsDto = {
  settings?: DomainEntitiesFinanceLedgerFinanceSettingDto[] | null;
  closeTasks?: DomainEntitiesFinanceLedgerFinanceOwnCloseTaskDto[] | null;
  people?: DomainEntitiesFinanceLedgerFinanceSettingPersonDto[] | null;
  changes?: DomainEntitiesFinanceLedgerFinanceSettingChangeDto[] | null;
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
  usesGiven?: DomainEntitiesFinanceLedgerFinancePackAccountDto[] | null;
  taxCodes?: string[] | null;
};
export type DomainEntitiesFinanceLedgerApplyFinancePackRequest = {
  key?: string | null;
  packVersion?: number;
  version?: number;
};
export type DomainEntitiesFinanceLedgerFinanceCheckCode =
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
  | 26
  | 27
  | 28
  | 29
  | 30
  | 32
  | 33
  | 34
  | 35
  | 36
  | 37
  | 38
  | 39
  | 40
  | 41
  | 42
  | 44
  | 45;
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
export type DomainEntitiesFinanceLedgerCreateFinanceAccountRequest = {
  number?: string | null;
  name?: string | null;
  type?: DomainEntitiesFinanceLedgerFinanceAccountType;
  group?: DomainEntitiesFinanceLedgerFinanceStatementGroup;
};
export type DomainEntitiesFinanceLedgerEditFinanceAccountRequest = {
  name?: string | null;
  group?: DomainEntitiesFinanceLedgerFinanceStatementGroup;
  needsCostCentre?: boolean | null;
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
  ownMayApprove?: boolean;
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
  costCentreId?: string | null;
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
  costCentre?: string | null;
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
  ownMayApprove?: boolean;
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
export type DomainEntitiesFinanceLedgerFinanceLossRatesDto = {
  id?: string;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
  decidedBy?: string | null;
  decidedAt?: string | null;
  decisionReason?: string | null;
  fromDate?: string;
  notDue?: number;
  days1To30?: number;
  days31To60?: number;
  days61To90?: number;
  over90?: number;
  basis?: string | null;
  inUse?: boolean;
};
export type DomainEntitiesFinanceLedgerAskFinanceLossRatesRequest = {
  fromDate?: string;
  notDue?: number;
  days1To30?: number;
  days31To60?: number;
  days61To90?: number;
  over90?: number;
  basis?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceLossRow = {
  partyId?: string | null;
  name?: string | null;
  notDue?: number;
  days1To30?: number;
  days31To60?: number;
  days61To90?: number;
  over90?: number;
  byRates?: number;
  assessed?: number | null;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceLossRunDto = {
  id?: string;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
  decidedBy?: string | null;
  decidedAt?: string | null;
  decisionReason?: string | null;
  date?: string;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  needed?: number;
  held?: number;
  rows?: DomainEntitiesFinanceLedgerFinanceLossRow[] | null;
  entry?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto;
  waitReason?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceLossRunDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceLossRunDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceLossAssessmentRequest = {
  partyId?: string;
  amount?: number;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerPrepareFinanceLossRequest = {
  requestId?: string;
  date?: string;
  assessed?: DomainEntitiesFinanceLedgerFinanceLossAssessmentRequest[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceLossDraftDto = {
  date?: string;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  rates?: DomainEntitiesFinanceLedgerFinanceLossRatesDto;
  rows?: DomainEntitiesFinanceLedgerFinanceLossRow[] | null;
  needed?: number;
  held?: number;
};
export type DomainEntitiesFinanceLedgerFinanceWriteOffDto = {
  id?: string;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
  decidedBy?: string | null;
  decidedAt?: string | null;
  decisionReason?: string | null;
  partyId?: string;
  customer?: string | null;
  document?: string | null;
  amount?: number;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  date?: string;
  reason?: string | null;
  recovered?: number;
  entry?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto;
  waitReason?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceWriteOffDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceWriteOffDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerAskFinanceWriteOffRequest = {
  requestId?: string;
  entryLineId?: string;
  amount?: number;
  date?: string;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceWriteOffRecoveryDto = {
  id?: string;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
  decidedBy?: string | null;
  decidedAt?: string | null;
  decisionReason?: string | null;
  writeOffId?: string;
  customer?: string | null;
  document?: string | null;
  amount?: number;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  date?: string;
  reason?: string | null;
  entry?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto;
  waitReason?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceWriteOffRecoveryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceWriteOffRecoveryDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerAskFinanceWriteOffRecoveryRequest = {
  requestId?: string;
  writeOffId?: string;
  amount?: number;
  date?: string;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceItemArea =
  0 | 1 | 2 | 3 | 80 | 81;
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
export type DomainEntitiesFinanceLedgerFinancePayableChoiceDto = {
  id?: string;
  partyId?: string | null;
  party?: string | null;
  accountId?: string;
  accountName?: string | null;
  entryId?: string;
  document?: string | null;
  description?: string | null;
  date?: string;
  dueDate?: string;
  daysLate?: number;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  open?: number;
  inPayments?: number;
  available?: number;
  holdId?: string | null;
  holdReason?: string | null;
  notMatched?: number;
  claims?: number;
  blocked?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinancePayableChoiceDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinancePayableChoiceDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinancePaymentHoldDto = {
  id?: string;
  partyId?: string;
  party?: string | null;
  document?: string | null;
  isWholeSupplier?: boolean;
  reason?: string | null;
  createdBy?: string | null;
  createdAt?: string;
  releasedBy?: string | null;
  releasedAt?: string | null;
  releaseReason?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinancePaymentHoldDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinancePaymentHoldDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerCreateFinancePaymentHoldRequest = {
  partyId?: string;
  itemId?: string | null;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceCurrencyAmountDto = {
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  amount?: number;
};
export type DomainEntitiesFinanceLedgerFinancePaymentRunSummaryDto = {
  id?: string;
  number?: number;
  bankAccount?: string | null;
  payDate?: string;
  method?: DomainEntitiesFinanceLedgerFinancePaymentMethod;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  payments?: number;
  unfinished?: number;
  totals?: DomainEntitiesFinanceLedgerFinanceCurrencyAmountDto[] | null;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinancePaymentRunSummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinancePaymentRunSummaryDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerCreateFinancePaymentRunRequest = {
  requestId?: string;
  bankAccountId?: string;
  payDate?: string;
  method?: DomainEntitiesFinanceLedgerFinancePaymentMethod;
  items?: DomainEntitiesFinanceLedgerFinancePaymentRequestItem[] | null;
};
export type DomainEntitiesFinanceLedgerFinancePaymentFileFormat = 0 | 1;
export type DomainEntitiesFinanceLedgerFinancePaymentStatus =
  0 | 1 | 2 | 3 | 4 | 5 | 6;
export type DomainEntitiesFinanceLedgerFinancePaymentItemDto = {
  id?: string;
  document?: string | null;
  description?: string | null;
  dueDate?: string | null;
  amount?: number;
};
export type DomainEntitiesFinanceLedgerFinancePaymentDto = {
  id?: string;
  number?: string | null;
  partyId?: string;
  party?: string | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  amount?: number;
  paidTo?: string | null;
  warning?: string | null;
  status?: DomainEntitiesFinanceLedgerFinancePaymentStatus;
  bankReference?: string | null;
  paidOn?: string | null;
  bankAmount?: number | null;
  paidBy?: string | null;
  paidEntryId?: string | null;
  endReason?: string | null;
  endedBy?: string | null;
  returnedOn?: string | null;
  returnedEntryId?: string | null;
  items?: DomainEntitiesFinanceLedgerFinancePaymentItemDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinancePaymentRunDto = {
  id?: string;
  number?: number;
  bankAccount?: string | null;
  payDate?: string;
  method?: DomainEntitiesFinanceLedgerFinancePaymentMethod;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  payments?: number;
  unfinished?: number;
  totals?: DomainEntitiesFinanceLedgerFinanceCurrencyAmountDto[] | null;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
  bankAccountId?: string;
  bankCurrency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  decidedBy?: string | null;
  decidedAt?: string | null;
  decisionReason?: string | null;
  fileFormat?: DomainEntitiesFinanceLedgerFinancePaymentFileFormat;
  accountFileFormat?: DomainEntitiesFinanceLedgerFinancePaymentFileFormat;
  fileHash?: string | null;
  fileMadeAt?: string | null;
  fileMadeBy?: string | null;
  lines?: DomainEntitiesFinanceLedgerFinancePaymentDto[] | null;
};
export type DomainEntitiesFinanceLedgerApproveFinancePaymentRunRequest = {
  leaveOut?: string[] | null;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinancePaymentFileDto = {
  fileName?: string | null;
  content?: string | null;
  hash?: string | null;
};
export type DomainEntitiesFinanceLedgerMakeFinancePaymentFileRequest = {
  format?: DomainEntitiesFinanceLedgerFinancePaymentFileFormat;
};
export type DomainEntitiesFinanceLedgerFinancePaymentFileCheckDto = {
  same?: boolean;
};
export type DomainEntitiesFinanceLedgerCheckFinancePaymentFileRequest = {
  fileContent?: string | null;
};
export type DomainEntitiesFinanceLedgerSendFinancePaymentItem = {
  id?: string;
  reference?: string | null;
};
export type DomainEntitiesFinanceLedgerSendFinancePaymentsRequest = {
  payments?: DomainEntitiesFinanceLedgerSendFinancePaymentItem[] | null;
};
export type DomainEntitiesFinanceLedgerConfirmFinancePaymentsPaidRequest = {
  paymentIds?: string[] | null;
  date?: string;
  bankReference?: string | null;
  bankAmount?: number | null;
  statementLineId?: string | null;
};
export type DomainEntitiesFinanceLedgerFinancePaymentChoicesDto = {
  newBankDetailDays?: number;
  newBankDetailWarningDays?: number;
  rateDifferencePercent?: number;
  matchDaysBefore?: number;
  matchDaysAfter?: number;
  forecastWeeks?: number;
  reconciledWithinDays?: number;
  receiptsNeedApproval?: boolean;
  transfersNeedApproval?: boolean;
  approverMayConfirm?: boolean;
};
export type DomainEntitiesFinanceLedgerFinancePaymentSettingsVersionDto = {
  id?: string;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  isInUse?: boolean;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
  decidedBy?: string | null;
  decidedAt?: string | null;
  decisionReason?: string | null;
  newBankDetailDays?: number;
  newBankDetailWarningDays?: number;
  rateDifferencePercent?: number;
  matchDaysBefore?: number;
  matchDaysAfter?: number;
  forecastWeeks?: number;
  reconciledWithinDays?: number;
  receiptsNeedApproval?: boolean;
  transfersNeedApproval?: boolean;
  approverMayConfirm?: boolean;
  before?: DomainEntitiesFinanceLedgerFinancePaymentChoicesDto;
};
export type DomainEntitiesFinanceLedgerFinancePaymentSettingsDto = {
  newBankDetailDays?: number;
  newBankDetailWarningDays?: number;
  rateDifferencePercent?: number;
  matchDaysBefore?: number;
  matchDaysAfter?: number;
  forecastWeeks?: number;
  reconciledWithinDays?: number;
  receiptsNeedApproval?: boolean;
  transfersNeedApproval?: boolean;
  approverMayConfirm?: boolean;
  versions?:
    DomainEntitiesFinanceLedgerFinancePaymentSettingsVersionDto[] | null;
};
export type DomainEntitiesFinanceLedgerAskFinancePaymentSettingsRequest = {
  newBankDetailDays?: number;
  newBankDetailWarningDays?: number;
  rateDifferencePercent?: number;
  matchDaysBefore?: number;
  matchDaysAfter?: number;
  forecastWeeks?: number;
  reconciledWithinDays?: number;
  receiptsNeedApproval?: boolean;
  transfersNeedApproval?: boolean;
  approverMayConfirm?: boolean;
};
export type DomainEntitiesFinanceLedgerFinancePaymentFileField =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export type DomainEntitiesFinanceLedgerFinancePaymentFileColumn = {
  field?: DomainEntitiesFinanceLedgerFinancePaymentFileField;
  heading?: string | null;
};
export type DomainEntitiesFinanceLedgerFinancePaymentFileSetupDto = {
  id?: string;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  isInUse?: boolean;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
  decidedBy?: string | null;
  decidedAt?: string | null;
  decisionReason?: string | null;
  format?: DomainEntitiesFinanceLedgerFinancePaymentFileFormat;
  columns?: DomainEntitiesFinanceLedgerFinancePaymentFileColumn[] | null;
  separator?: string | null;
  dateFormat?: string | null;
  hasHeadings?: boolean;
  messageVersion?: string | null;
  example?: string | null;
};
export type DomainEntitiesFinanceLedgerAskFinancePaymentFileSetupRequest = {
  format?: DomainEntitiesFinanceLedgerFinancePaymentFileFormat;
  columns?: DomainEntitiesFinanceLedgerFinancePaymentFileColumn[] | null;
  separator?: string | null;
  dateFormat?: string | null;
  hasHeadings?: boolean;
  messageVersion?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceMoneyRequestDto = {
  id?: string;
  date?: string;
  party?: string | null;
  bankAccount?: string | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  amount?: number;
  toBankAccount?: string | null;
  toCurrency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  receivedAmount?: number | null;
  reference?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
  decidedBy?: string | null;
  decidedAt?: string | null;
  decisionReason?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceMoneyRequestDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceMoneyRequestDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinancePayrollKind = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinancePayrollSource = 0 | 1;
export type DomainEntitiesFinanceLedgerFinancePayrollStatus = 0 | 1 | 2 | 3;
export type DomainEntitiesFinanceLedgerFinancePayrollSummaryDto = {
  id?: string;
  kind?: DomainEntitiesFinanceLedgerFinancePayrollKind;
  reference?: string | null;
  staffGroup?: string | null;
  periodStart?: string;
  periodEnd?: string;
  date?: string;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  grossPay?: number;
  employerCost?: number;
  netPay?: number;
  source?: DomainEntitiesFinanceLedgerFinancePayrollSource;
  status?: DomainEntitiesFinanceLedgerFinancePayrollStatus;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
  entry?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto;
  waitReason?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinancePayrollSummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinancePayrollSummaryDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinancePayItemKind = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinancePayrollItemTotal = {
  name?: string | null;
  kind?: DomainEntitiesFinanceLedgerFinancePayItemKind;
  amount?: number;
};
export type DomainEntitiesFinanceLedgerFinancePayrollCostDto = {
  department?: string | null;
  workCentre?: string | null;
  account?: string | null;
  amount?: number;
};
export type DomainEntitiesFinanceLedgerFinancePayrollDebt = {
  use?: DomainEntitiesFinanceLedgerFinanceAccountRole;
  body?: string | null;
  amount?: number;
  dueDate?: string;
};
export type DomainEntitiesFinanceLedgerFinancePayrollDto = {
  id?: string;
  kind?: DomainEntitiesFinanceLedgerFinancePayrollKind;
  reference?: string | null;
  staffGroup?: string | null;
  periodStart?: string;
  periodEnd?: string;
  date?: string;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  grossPay?: number;
  employerCost?: number;
  netPay?: number;
  source?: DomainEntitiesFinanceLedgerFinancePayrollSource;
  status?: DomainEntitiesFinanceLedgerFinancePayrollStatus;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
  entry?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto;
  waitReason?: string | null;
  payDate?: string;
  people?: number;
  deductions?: number;
  items?: DomainEntitiesFinanceLedgerFinancePayrollItemTotal[] | null;
  costs?: DomainEntitiesFinanceLedgerFinancePayrollCostDto[] | null;
  debts?: DomainEntitiesFinanceLedgerFinancePayrollDebt[] | null;
  decidedBy?: string | null;
  decidedAt?: string | null;
  decisionReason?: string | null;
  correctsId?: string | null;
  correctsReference?: string | null;
  reversedBy?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto;
  attention?: string[] | null;
};
export type DomainEntitiesFinanceLedgerFinancePayrollRunOptionDto = {
  id?: string;
  periodStart?: string;
  periodEnd?: string;
};
export type DomainEntitiesFinanceLedgerImportFinancePayrollRunRequest = {
  requestId?: string;
  runId?: string;
  reference?: string | null;
  currencyId?: string;
  payDate?: string;
};
export type DomainEntitiesFinanceLedgerFinancePayrollTemplateDto = {
  fileName?: string | null;
  content?: string | null;
};
export type DomainEntitiesFinanceLedgerFinancePayrollRowErrorDto = {
  row?: number;
  column?: string | null;
  problem?: string | null;
};
export type DomainEntitiesFinanceLedgerFinancePayrollUploadDto = {
  id?: string | null;
  errors?: DomainEntitiesFinanceLedgerFinancePayrollRowErrorDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinancePayrollGroupChangeDto = {
  id?: string;
  oldPeople?: number;
  people?: number;
  reason?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  createdAt?: string;
  decidedBy?: string | null;
  decidedAt?: string | null;
  decisionReason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinancePayItemDto = {
  id?: string;
  code?: string | null;
  name?: string | null;
  kind?: DomainEntitiesFinanceLedgerFinancePayItemKind;
  use?: DomainEntitiesFinanceLedgerFinanceAccountRole;
  body?: string | null;
  dueDay?: number | null;
  accountId?: string | null;
  isClosed?: boolean;
  version?: number;
};
export type DomainEntitiesFinanceLedgerFinancePayDepartmentPart = {
  accountId?: string;
  workCentre?: string | null;
  percent?: number;
};
export type DomainEntitiesFinanceLedgerFinancePayDepartmentDto = {
  id?: string;
  name?: string | null;
  departmentId?: string | null;
  parts?: DomainEntitiesFinanceLedgerFinancePayDepartmentPart[] | null;
  isClosed?: boolean;
  version?: number;
};
export type DomainEntitiesFinanceLedgerFinancePayDepartmentOptionDto = {
  id?: string;
  name?: string | null;
};
export type DomainEntitiesFinanceLedgerFinancePayrollSetupDto = {
  smallestGroup?: number;
  groupChanges?:
    DomainEntitiesFinanceLedgerFinancePayrollGroupChangeDto[] | null;
  items?: DomainEntitiesFinanceLedgerFinancePayItemDto[] | null;
  departments?: DomainEntitiesFinanceLedgerFinancePayDepartmentDto[] | null;
  unmapped?: DomainEntitiesFinanceLedgerFinancePayDepartmentOptionDto[] | null;
  accounts?: DomainEntitiesFinanceLedgerFinanceAccountDto[] | null;
  workCentres?: string[] | null;
};
export type DomainEntitiesFinanceLedgerSaveFinancePayItemRequest = {
  id?: string | null;
  code?: string | null;
  name?: string | null;
  kind?: DomainEntitiesFinanceLedgerFinancePayItemKind;
  use?: DomainEntitiesFinanceLedgerFinanceAccountRole;
  body?: string | null;
  dueDay?: number | null;
  accountId?: string | null;
  isClosed?: boolean;
  version?: number;
};
export type DomainEntitiesFinanceLedgerSaveFinancePayDepartmentRequest = {
  id?: string | null;
  name?: string | null;
  departmentId?: string | null;
  parts?: DomainEntitiesFinanceLedgerFinancePayDepartmentPart[] | null;
  isClosed?: boolean;
  version?: number;
};
export type DomainEntitiesFinanceLedgerChangeFinancePayrollPrivacyRequest = {
  smallestGroup?: number;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceStaffProvisionKind = 0 | 1;
export type DomainEntitiesFinanceLedgerFinanceStaffProvisionDto = {
  id?: string;
  kind?: DomainEntitiesFinanceLedgerFinanceStaffProvisionKind;
  date?: string;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  amount?: number;
  people?: number;
  basis?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  decidedBy?: string | null;
  decisionReason?: string | null;
  entry?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto;
  waitReason?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceStaffProvisionDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceStaffProvisionDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerCreateFinanceStaffProvisionRequest = {
  requestId?: string;
  kind?: DomainEntitiesFinanceLedgerFinanceStaffProvisionKind;
  date?: string;
  currencyId?: string;
  amount?: number;
  people?: number;
  basis?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceLabourCostRowDto = {
  workCentre?: string | null;
  actual?: number;
  planned?: number | null;
  hours?: number;
  charged?: number;
  actualHourly?: number | null;
};
export type DomainEntitiesFinanceLedgerFinanceLabourCostDto = {
  from?: string;
  to?: string;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  rows?: DomainEntitiesFinanceLedgerFinanceLabourCostRowDto[] | null;
  actual?: number;
  charged?: number;
  ledger?: number;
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
  ownMayApprove?: boolean;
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
  ownMayApprove?: boolean;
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
export type DomainEntitiesFinanceLedgerChangeFinanceSettingRequest = {
  key?: string | null;
  value?: string | null;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerChangeFinanceCloseTaskRequest = {
  id?: string | null;
  name?: string | null;
  detail?: string | null;
  signerId?: string | null;
  inUse?: boolean;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceStatementKind = 0 | 1 | 2;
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
export type DomainEntitiesFinanceLedgerFinanceProductionRateDto = {
  ownMayApprove?: boolean;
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
export type DomainEntitiesFinanceLedgerFinanceTaxCodeDto = {
  id?: string;
  code?: string | null;
  version?: number;
  name?: string | null;
  kind?: DomainEntitiesFinanceLedgerFinanceTaxKind;
  treatment?: DomainEntitiesFinanceLedgerFinanceTaxTreatment;
  recovery?: DomainEntitiesFinanceLedgerFinanceTaxRecovery;
  parts?: DomainEntitiesFinanceLedgerFinanceTaxPart[] | null;
  return?: string | null;
  yearlyThreshold?: number | null;
  fromDate?: string;
  toDate?: string | null;
  source?: string | null;
  sourceDate?: string;
  note?: string | null;
  pack?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  createdById?: string;
  createdBy?: string | null;
  decidedBy?: string | null;
  decisionReason?: string | null;
};
export type DomainEntitiesFinanceLedgerCreateFinanceTaxCodeRequest = {
  code?: string | null;
  name?: string | null;
  kind?: DomainEntitiesFinanceLedgerFinanceTaxKind;
  treatment?: DomainEntitiesFinanceLedgerFinanceTaxTreatment;
  recovery?: DomainEntitiesFinanceLedgerFinanceTaxRecovery;
  parts?: DomainEntitiesFinanceLedgerFinanceTaxPart[] | null;
  return?: string | null;
  yearlyThreshold?: number | null;
  fromDate?: string;
  toDate?: string | null;
  source?: string | null;
  sourceDate?: string;
  note?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceTaxQuotePartDto = {
  name?: string | null;
  rate?: number | null;
  base?: number;
  amount?: number;
  taxCurrencyAmount?: number;
  claimable?: boolean;
};
export type DomainEntitiesFinanceLedgerFinanceTaxQuoteDto = {
  notice?: string | null;
  code?: string | null;
  codeVersion?: number;
  kind?: DomainEntitiesFinanceLedgerFinanceTaxKind;
  treatment?: DomainEntitiesFinanceLedgerFinanceTaxTreatment;
  parts?: DomainEntitiesFinanceLedgerFinanceTaxQuotePartDto[] | null;
  base?: number;
  tax?: number;
  claimable?: number;
  cost?: number;
  total?: number;
  explanation?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceTaxAssessed = {
  part?: string | null;
  amount?: number;
};
export type DomainEntitiesFinanceLedgerFinanceTaxQuoteRequest = {
  code?: string | null;
  base?: number;
  currencyId?: string;
  date?: string;
  partyId?: string | null;
  assessed?: DomainEntitiesFinanceLedgerFinanceTaxAssessed[] | null;
};
export type DomainEntitiesFinanceLedgerCreateFinanceTaxDocumentRequest = {
  requestId?: string;
  code?: string | null;
  date?: string;
  partyId?: string | null;
  document?: string | null;
  base?: number;
  currencyId?: string;
  accountId?: string | null;
  assessed?: DomainEntitiesFinanceLedgerFinanceTaxAssessed[] | null;
  credit?: boolean;
  evidence?: string | null;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceTaxAccountDto = {
  accountId?: string;
  number?: string | null;
  name?: string | null;
  use?: DomainEntitiesFinanceLedgerFinanceAccountRole;
  ledger?: number;
  taxLines?: number;
  settled?: number;
  byHand?: number;
  agrees?: boolean;
};
export type DomainEntitiesFinanceLedgerFinanceTaxTotalDto = {
  return?: string | null;
  code?: string | null;
  name?: string | null;
  kind?: DomainEntitiesFinanceLedgerFinanceTaxKind;
  treatment?: DomainEntitiesFinanceLedgerFinanceTaxTreatment;
  part?: string | null;
  rate?: number | null;
  claimable?: boolean;
  documents?: number;
  taxBase?: number;
  taxAmount?: number;
  ledgerBase?: number;
  ledgerAmount?: number;
};
export type DomainEntitiesFinanceLedgerFinanceTaxReportDto = {
  notice?: string | null;
  from?: string | null;
  asOf?: string;
  ledgerCurrency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  taxCurrency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  accounts?: DomainEntitiesFinanceLedgerFinanceTaxAccountDto[] | null;
  totals?: DomainEntitiesFinanceLedgerFinanceTaxTotalDto[] | null;
  salesInLedger?: number;
  salesWithoutCode?: number;
};
export type DomainEntitiesFinanceLedgerFinanceTaxLineDto = {
  id?: string;
  entryId?: string;
  entryNumber?: number | null;
  date?: string;
  code?: string | null;
  codeName?: string | null;
  kind?: DomainEntitiesFinanceLedgerFinanceTaxKind;
  part?: string | null;
  rate?: number | null;
  partyId?: string | null;
  party?: string | null;
  taxNumber?: string | null;
  document?: string | null;
  reason?: string | null;
  base?: number;
  amount?: number;
  currency?: string | null;
  taxBase?: number;
  taxAmount?: number;
  ledgerAmount?: number;
  evidence?: string | null;
  evidenceDate?: string | null;
  inReturn?: boolean;
  reversed?: boolean;
  claimBy?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceTaxLineDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceTaxLineDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceTaxLineView =
  0 | 1 | 2 | 3 | 4 | 5;
export type DomainEntitiesFinanceLedgerSetFinanceTaxEvidenceRequest = {
  evidence?: string | null;
  date?: string;
};
export type DomainEntitiesFinanceLedgerIssueFinanceTaxCertificateRequest = {
  date?: string;
};
export type DomainEntitiesFinanceLedgerFinanceTaxPartyDto = {
  partyId?: string;
  name?: string | null;
  taxNumber?: string | null;
  exemptionReference?: string | null;
  exemptUntil?: string | null;
  version?: number;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceTaxPartyDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceTaxPartyDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerEditFinanceTaxPartyRequest = {
  taxNumber?: string | null;
  exemptionReference?: string | null;
  exemptUntil?: string | null;
  version?: number;
};
export type DomainEntitiesFinanceLedgerFinanceTaxReturnChoiceDto = {
  key?: string | null;
  name?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceTaxReturnDto = {
  fromDate?: string;
  toDate?: string;
  dueDate?: string;
  due?: number;
  charged?: number;
  claimed?: number;
  withheld?: number;
  lost?: number;
  expired?: number;
  taxableSales?: number;
  allSales?: number;
  id?: string;
  return?: string | null;
  name?: string | null;
  notice?: string | null;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  entry?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto;
  payable?: number;
  paid?: number;
  createdById?: string;
  createdBy?: string | null;
  decidedBy?: string | null;
  decisionReason?: string | null;
  filedReference?: string | null;
  filedOn?: string | null;
};
export type DomainEntitiesFinanceLedgerPrepareFinanceTaxReturnRequest = {
  requestId?: string;
  return?: string | null;
  month?: string;
  entryDate?: string;
};
export type DomainEntitiesFinanceLedgerFinanceTaxReturnPreviewDto = {
  fromDate?: string;
  toDate?: string;
  dueDate?: string;
  due?: number;
  charged?: number;
  claimed?: number;
  withheld?: number;
  lost?: number;
  expired?: number;
  taxableSales?: number;
  allSales?: number;
  return?: string | null;
  name?: string | null;
  notice?: string | null;
  lineCount?: number;
  withoutInvoice?: number;
  withoutInvoiceAmount?: number;
  totals?: DomainEntitiesFinanceLedgerFinanceTaxTotalDto[] | null;
};
export type DomainEntitiesFinanceLedgerRecordFinanceTaxFilingRequest = {
  reference?: string | null;
  date?: string;
};
export type DomainEntitiesFinanceLedgerFinanceTaxPaymentKind = 0 | 1 | 2 | 3;
export type DomainEntitiesFinanceLedgerFinanceTaxPaymentDto = {
  id?: string;
  kind?: DomainEntitiesFinanceLedgerFinanceTaxPaymentKind;
  return?: string | null;
  date?: string;
  amount?: number;
  reference?: string | null;
  entry?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto;
};
export type DomainEntitiesFinanceLedgerCreateFinanceTaxPaymentRequest = {
  requestId?: string;
  kind?: DomainEntitiesFinanceLedgerFinanceTaxPaymentKind;
  returnId?: string | null;
  date?: string;
  amount?: number;
  reference?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceTaxDueKind = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceTaxDueDto = {
  kind?: DomainEntitiesFinanceLedgerFinanceTaxDueKind;
  name?: string | null;
  dueDate?: string;
  from?: string;
  to?: string;
  amount?: number | null;
  done?: boolean;
  late?: boolean;
};
export type DomainEntitiesFinanceLedgerFinanceIncomeTaxKind = 0 | 1;
export type DomainEntitiesFinanceLedgerFinanceIncomeTaxAdjustment = {
  name?: string | null;
  amount?: number;
  permanent?: boolean;
  reason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceIncomeTaxShare = {
  code?: string | null;
  amount?: number;
  proof?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceIncomeTaxLoss = {
  year?: number;
  available?: number;
  used?: number;
};
export type DomainEntitiesFinanceLedgerFinanceIncomeTaxDifference = {
  name?: string | null;
  liability?: boolean;
  bookValue?: number;
  taxValue?: number;
  inTaxCurrency?: boolean;
};
export type DomainEntitiesFinanceLedgerFinanceIncomeTaxInput = {
  expectedProfit?: number;
  adjustments?: DomainEntitiesFinanceLedgerFinanceIncomeTaxAdjustment[] | null;
  generalCode?: string | null;
  shares?: DomainEntitiesFinanceLedgerFinanceIncomeTaxShare[] | null;
  losses?: DomainEntitiesFinanceLedgerFinanceIncomeTaxLoss[] | null;
  levyCodes?: string[] | null;
  differences?: DomainEntitiesFinanceLedgerFinanceIncomeTaxDifference[] | null;
  deferredCode?: string | null;
  deferredAssetReason?: string | null;
};
export type DomainEntitiesFinanceLedgerFinanceIncomeTaxLine = {
  name?: string | null;
  base?: number;
  rate?: number | null;
  amount?: number;
};
export type DomainEntitiesFinanceLedgerFinanceIncomeTaxResult = {
  profitBeforeTax?: number;
  leftOut?: number;
  adjustments?: number;
  lossesUsed?: number;
  chargeable?: number;
  taxes?: DomainEntitiesFinanceLedgerFinanceIncomeTaxLine[] | null;
  levies?: DomainEntitiesFinanceLedgerFinanceIncomeTaxLine[] | null;
  incomeTax?: number;
  levy?: number;
  deferred?: DomainEntitiesFinanceLedgerFinanceIncomeTaxLine[] | null;
  deferredTax?: number;
  deferredBefore?: number;
  alreadyPosted?: number;
  paidInAdvance?: number;
  provenCertificates?: number;
  unprovenCertificates?: number;
  stillToPay?: number;
  incomeTaxInTaxCurrency?: number;
  whyNotGeneralRate?: DomainEntitiesFinanceLedgerFinanceIncomeTaxLine[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceIncomeTaxPaperDto = {
  id?: string;
  notice?: string | null;
  kind?: DomainEntitiesFinanceLedgerFinanceIncomeTaxKind;
  fromDate?: string;
  toDate?: string;
  input?: DomainEntitiesFinanceLedgerFinanceIncomeTaxInput;
  result?: DomainEntitiesFinanceLedgerFinanceIncomeTaxResult;
  entry?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto;
  status?: DomainEntitiesFinanceLedgerFinanceDecision;
  outOfDate?: boolean;
  accountsWithoutLabel?: string[] | null;
  createdById?: string;
  createdBy?: string | null;
  decidedBy?: string | null;
  decisionReason?: string | null;
};
export type DomainEntitiesFinanceLedgerPrepareFinanceIncomeTaxRequest = {
  requestId?: string;
  kind?: DomainEntitiesFinanceLedgerFinanceIncomeTaxKind;
  toDate?: string;
  input?: DomainEntitiesFinanceLedgerFinanceIncomeTaxInput;
};
export type DomainEntitiesFinanceLedgerFinanceTaxLabel = 0 | 1;
export type DomainEntitiesFinanceLedgerFinanceTaxAccountLabelDto = {
  accountId?: string;
  number?: string | null;
  name?: string | null;
  type?: DomainEntitiesFinanceLedgerFinanceAccountType;
  label?: DomainEntitiesFinanceLedgerFinanceTaxLabel;
};
export type DomainEntitiesFinanceLedgerSetFinanceTaxAccountLabelRequest = {
  label?: DomainEntitiesFinanceLedgerFinanceTaxLabel;
};
export type DomainEntitiesFinanceLedgerFinanceTraceKind = 0 | 1 | 2;
export type DomainEntitiesFinanceLedgerFinanceTraceStartDto = {
  id?: string;
  kind?: DomainEntitiesFinanceLedgerFinanceTraceKind;
  number?: string | null;
  name?: string | null;
  date?: string | null;
  amount?: number | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceTraceStartDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceTraceStartDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceTraceSettlementDto = {
  date?: string;
  amount?: number;
  entries?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceTraceGoodsDto = {
  batchId?: string;
  batch?: string | null;
  item?: string | null;
  unit?: string | null;
  quantity?: number;
  sales?: number;
  cost?: number;
};
export type DomainEntitiesFinanceLedgerFinanceTraceSaleDto = {
  entry?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto;
  date?: string;
  source?: DomainEntitiesFinanceLedgerFinanceEventType;
  document?: string | null;
  partyId?: string | null;
  party?: string | null;
  dueDate?: string | null;
  amount?: number;
  owed?: number | null;
  settled?: DomainEntitiesFinanceLedgerFinanceTraceSettlementDto[] | null;
  goods?: DomainEntitiesFinanceLedgerFinanceTraceGoodsDto[] | null;
  sales?: number;
  cost?: number;
  shared?: boolean;
};
export type DomainEntitiesFinanceLedgerFinanceTraceBatchDto = {
  id?: string;
  number?: string | null;
  item?: string | null;
  unit?: string | null;
  quantity?: number;
  cost?: number;
  inProgress?: boolean;
  usedIn?: DomainEntitiesFinanceLedgerFinanceBatchLinkDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceTraceBillDto = {
  entry?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto;
  date?: string;
  source?: DomainEntitiesFinanceLedgerFinanceEventType;
  document?: string | null;
  partyId?: string | null;
  party?: string | null;
  dueDate?: string | null;
  amount?: number;
  owed?: number | null;
  settled?: DomainEntitiesFinanceLedgerFinanceTraceSettlementDto[] | null;
  forTheseGoods?: number | null;
  batches?: string[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceTraceEntryDto = {
  entry?: DomainEntitiesFinanceLedgerFinanceEntryLinkDto;
  date?: string;
  source?: DomainEntitiesFinanceLedgerFinanceEventType;
  reference?: string | null;
  description?: string | null;
  total?: number;
};
export type DomainEntitiesFinanceLedgerFinanceTraceDto = {
  id?: string;
  kind?: DomainEntitiesFinanceLedgerFinanceTraceKind;
  number?: string | null;
  name?: string | null;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  sales?: DomainEntitiesFinanceLedgerFinanceTraceSaleDto[] | null;
  batches?: DomainEntitiesFinanceLedgerFinanceTraceBatchDto[] | null;
  materials?: DomainEntitiesFinanceLedgerFinanceTraceBatchDto[] | null;
  bills?: DomainEntitiesFinanceLedgerFinanceTraceBillDto[] | null;
  entries?: DomainEntitiesFinanceLedgerFinanceTraceEntryDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceRecallPlaceDto = {
  place?: DomainEntitiesFinanceLedgerFinanceAccountRole;
  quantity?: number;
  value?: number;
  actualCost?: number;
};
export type DomainEntitiesFinanceLedgerFinanceRecallBatchDto = {
  id?: string;
  number?: string | null;
  item?: string | null;
  unit?: string | null;
  produced?: boolean;
  places?: DomainEntitiesFinanceLedgerFinanceRecallPlaceDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceRecallCustomerDto = {
  partyId?: string | null;
  name?: string | null;
  sales?: number;
  owed?: number;
  invoices?: DomainEntitiesFinanceLedgerFinanceTraceSaleDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceRecallDto = {
  id?: string;
  number?: string | null;
  item?: string | null;
  asOf?: string;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  inStock?: number;
  inProduction?: number;
  sold?: number;
  owed?: number;
  batches?: DomainEntitiesFinanceLedgerFinanceRecallBatchDto[] | null;
  customers?: DomainEntitiesFinanceLedgerFinanceRecallCustomerDto[] | null;
};
export type DomainEntitiesFinanceLedgerFinanceProfitAmountsDto = {
  sales?: number;
  cost?: number;
  costInBooks?: number;
  profit?: number;
  margin?: number | null;
  lost?: number;
};
export type DomainEntitiesFinanceLedgerFinanceProfitCheckDto = {
  role?: DomainEntitiesFinanceLedgerFinanceAccountRole;
  batches?: number;
  withoutBatch?: number;
  ledger?: number;
};
export type DomainEntitiesFinanceLedgerFinanceProfitDto = {
  from?: string;
  to?: string;
  currency?: DomainEntitiesFinanceLedgerFinanceOptionDto;
  total?: DomainEntitiesFinanceLedgerFinanceProfitAmountsDto;
  checks?: DomainEntitiesFinanceLedgerFinanceProfitCheckDto[] | null;
  agrees?: boolean;
};
export type DomainEntitiesFinanceLedgerFinanceProfitRowDto = {
  sales?: number;
  cost?: number;
  costInBooks?: number;
  profit?: number;
  margin?: number | null;
  lost?: number;
  batchId?: string | null;
  batch?: string | null;
  item?: string | null;
  unit?: string | null;
  quantity?: number;
};
export type AppUtilsPaginateable601SystemCollectionsGenericList601DomainEntitiesFinanceLedgerFinanceProfitRowDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesFinanceLedgerFinanceProfitRowDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesFinanceLedgerFinanceProfitBy = 0 | 1;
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
  useGetApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesAndIdRulesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesAndIdRulesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesAndIdRulesMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdAssetClassRulesAndRuleIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdAssetClassRulesAndRuleIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesHistoryQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesHistoryQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesAndRuleIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLeaseRulesAndRuleIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdAssetsOptionsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdAssetsOptionsQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdAssetsEquipmentQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdAssetsEquipmentQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdAssetsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdAssetsQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdQuery,
  usePutApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdHistoryQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdHistoryQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdScheduleQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdScheduleQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdAssetsSchedulePreviewMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdAssetsBuyMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdAssetsTakeOnMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdCostsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdPutInUseMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdLifeMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdRevalueMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdImpairMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdRestoreMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdDisposeMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdAssetsAndIdMoveMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdAssetChangesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdAssetChangesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdAssetChangesAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdAssetChangesAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesMutation,
  usePutApiV1FinanceLedgerCompaniesByCompanyIdAssetClassesAndIdMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdAssetProofQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdAssetProofQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdAssetMovementQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdAssetMovementQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdNumberQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdNumberQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdRejectMutation,
  usePutApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdLimitsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdCloseMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsAndIdNumberQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsAndIdNumberQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsAndIdRejectMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBankDetailsAndIdEndMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdReceiptsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdReceiptsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdReceiptsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdReceiptsAndIdReturnMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdBankTransfersQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdBankTransfersQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBankTransfersMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdStatementsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdStatementsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdStatementsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdStatementsPreviewMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdLinesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdLinesQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdLedgerLinesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdLedgerLinesQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdMatchesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdMatchesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdMatchesMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdMatchesAcceptMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBankMatchesAndIdUndoMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBankLinesAndIdCostMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBankLinesAndIdExplainMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdReportQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdReportQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdReconciliationsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdReconciliationsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdReconciliationsMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdBankReconciliationsAndIdReportQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdBankReconciliationsAndIdReportQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBankReconciliationsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBankReconciliationsAndIdRejectMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBankReconciliationsAndIdReopenMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdCashPositionQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdCashPositionQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdBudgetsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdBudgetsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdExportQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdExportQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparisonQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparisonQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparisonOwnQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparisonOwnQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparisonMonthsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparisonMonthsQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparisonOwnMonthsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdBudgetComparisonOwnMonthsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBudgetTransfersMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdImportMutation,
  usePutApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdLinesMutation,
  useDeleteApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdLinesLineIdMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdDiscardMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdSubmitMutation,
  usePutApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdLinesMutation,
  useDeleteApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdLinesLineIdMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdDiscardMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdSubmitMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBudgetsAndIdRejectMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBudgetForecastsAndIdRejectMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBudgetTransfersAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBudgetTransfersAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdBudgetRulesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdBudgetRulesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBudgetRulesMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBudgetRulesAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBudgetRulesAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdBudgetCommitmentsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdBudgetCommitmentsQuery,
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
  useGetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdNotesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdNotesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsNotesMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsPromisesMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsPromisesAndIdCancelMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsReminderLevelsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsReminderLevelsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsReminderLevelsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsReminderLevelsUsualMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsRemindersQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsRemindersQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsRemindersMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdReminderDraftQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdReminderDraftQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsRemindersAndIdSentMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCollectionsRemindersAndIdCancelMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdStatementQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdStatementQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdStatementExportQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdCollectionsCustomersAndPartyIdStatementExportQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdDisputesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdDisputesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdDisputesMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdDisputesAndIdAssignMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdDisputesAndIdSettleMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdCostCentresQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdCostCentresQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCostCentresMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdCostCentresChoicesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdCostCentresChoicesQuery,
  usePutApiV1FinanceLedgerCompaniesByCompanyIdCostCentresAndIdMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdCreditCustomersQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdCreditCustomersQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdCreditLimitsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdCreditLimitsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCreditLimitsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCreditLimitsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCreditLimitsAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesAndIdRejectMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCreditReleasesAndIdEndMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdCreditChecksQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdCreditChecksQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdCreditRuleQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdCreditRuleQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCreditRuleMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCreditRuleAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCreditRuleAndIdRejectMutation,
  useGetApiV1FinanceLedgerDeliveriesByKindAndIdCreditQuery,
  useLazyGetApiV1FinanceLedgerDeliveriesByKindAndIdCreditQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdDailyWorkQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdDailyWorkQuery,
  usePutApiV1FinanceLedgerCompaniesByCompanyIdDailyWorkAndAreaMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdDailyFactsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdDailyFactsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdDailyFactsAndIdSettleMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdDailyCheckQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdDailyCheckQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdDailyCheckMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdDailyCheckRecordMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdDailyPaymentsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdDailyPaymentsQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdDailyPaymentsBankAccountsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdDailyPaymentsBankAccountsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdDailyPaymentsAndIdConfirmMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursBatchesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursBatchesQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursWorkCentresQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursWorkCentresQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBatchHoursAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsPartnersQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsPartnersQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsStockQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsStockQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdAcceptMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdDisputeMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdAnswerMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdWithdrawMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdCancellationMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdGroupDealingsAndIdCancellationAnswerMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdDepreciationQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdDepreciationQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdDepreciationMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdDepreciationAndIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdDepreciationAndIdQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdDepreciationPreviewMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdDepreciationAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdDepreciationAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookOpeningsMutation,
  useDeleteApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookOpeningsAndIdMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookYearsAndYearMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookYearsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdAssetTaxBookYearsAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsAndIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsAndIdQuery,
  usePutApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsAndIdLinesMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdAssetCountsAndIdApproveMutation,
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
  useGetApiV1FinanceLedgerCompaniesByCompanyIdGroupGoodsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdGroupGoodsQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdGroupGoodsAndLotIdReceivedBatchesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdGroupGoodsAndLotIdReceivedBatchesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdGroupGoodsAndLotIdLinksMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdGroupGoodsLinksAndIdUndoMutation,
  useGetApiV1FinanceLedgerGroupsQuery,
  useLazyGetApiV1FinanceLedgerGroupsQuery,
  usePostApiV1FinanceLedgerGroupsMutation,
  usePutApiV1FinanceLedgerGroupsByGroupIdMutation,
  useDeleteApiV1FinanceLedgerGroupsByGroupIdMutation,
  useGetApiV1FinanceLedgerGroupsByGroupIdPeopleQuery,
  useLazyGetApiV1FinanceLedgerGroupsByGroupIdPeopleQuery,
  usePutApiV1FinanceLedgerGroupsByGroupIdPeopleMutation,
  usePostApiV1FinanceLedgerGroupsByGroupIdCompaniesMutation,
  usePostApiV1FinanceLedgerGroupsByGroupIdOwnershipMutation,
  usePostApiV1FinanceLedgerGroupsByGroupIdOwnershipAndIdApproveMutation,
  usePostApiV1FinanceLedgerGroupsByGroupIdOwnershipAndIdRejectMutation,
  useGetApiV1FinanceLedgerGroupsByGroupIdRatesQuery,
  useLazyGetApiV1FinanceLedgerGroupsByGroupIdRatesQuery,
  usePostApiV1FinanceLedgerGroupsByGroupIdRatesMutation,
  usePostApiV1FinanceLedgerGroupsByGroupIdRatesAndIdApproveMutation,
  usePostApiV1FinanceLedgerGroupsByGroupIdRatesAndIdRejectMutation,
  useGetApiV1FinanceLedgerGroupsByGroupIdInflationQuery,
  useLazyGetApiV1FinanceLedgerGroupsByGroupIdInflationQuery,
  usePutApiV1FinanceLedgerGroupsByGroupIdInflationMutation,
  useGetApiV1FinanceLedgerGroupsByGroupIdAccountsQuery,
  useLazyGetApiV1FinanceLedgerGroupsByGroupIdAccountsQuery,
  usePostApiV1FinanceLedgerGroupsByGroupIdAccountsMutation,
  usePutApiV1FinanceLedgerGroupsByGroupIdAccountsAndIdMutation,
  useGetApiV1FinanceLedgerGroupsByGroupIdCompaniesAndCompanyIdAccountMatchesQuery,
  useLazyGetApiV1FinanceLedgerGroupsByGroupIdCompaniesAndCompanyIdAccountMatchesQuery,
  usePutApiV1FinanceLedgerGroupsByGroupIdCompaniesAndCompanyIdAccountMatchesMutation,
  useGetApiV1FinanceLedgerGroupsByGroupIdBalancesQuery,
  useLazyGetApiV1FinanceLedgerGroupsByGroupIdBalancesQuery,
  useGetApiV1FinanceLedgerGroupsByGroupIdEntriesQuery,
  useLazyGetApiV1FinanceLedgerGroupsByGroupIdEntriesQuery,
  usePostApiV1FinanceLedgerGroupsByGroupIdEntriesMutation,
  usePostApiV1FinanceLedgerGroupsByGroupIdEntriesAndIdApproveMutation,
  usePostApiV1FinanceLedgerGroupsByGroupIdEntriesAndIdRejectMutation,
  useGetApiV1FinanceLedgerGroupsByGroupIdStatementsQuery,
  useLazyGetApiV1FinanceLedgerGroupsByGroupIdStatementsQuery,
  useGetApiV1FinanceLedgerGroupsByGroupIdReportsQuery,
  useLazyGetApiV1FinanceLedgerGroupsByGroupIdReportsQuery,
  usePostApiV1FinanceLedgerGroupsByGroupIdReportsMutation,
  useGetApiV1FinanceLedgerGroupsByGroupIdReportsAndIdQuery,
  useLazyGetApiV1FinanceLedgerGroupsByGroupIdReportsAndIdQuery,
  usePostApiV1FinanceLedgerGroupsByGroupIdReportsAndIdPublishMutation,
  usePostApiV1FinanceLedgerGroupsByGroupIdReportsAndIdRejectMutation,
  useGetApiV1FinanceLedgerGroupsByGroupIdStatementsExportQuery,
  useLazyGetApiV1FinanceLedgerGroupsByGroupIdStatementsExportQuery,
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
  useGetApiV1FinanceLedgerCompaniesByCompanyIdLeasesOptionsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdLeasesOptionsQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdLeasesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdLeasesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLeasesMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLeasesPreviewMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdRejectMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdPaymentsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdTermsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLeasesAndIdEndMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdLeaseChangesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdLeaseChangesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLeaseChangesAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLeaseChangesAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestAndIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestAndIdQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestPreviewMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdLeaseInterestAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdLeaseDisclosureQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdLeaseDisclosureQuery,
  useGetApiV1FinanceLedgerCompaniesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesQuery,
  usePostApiV1FinanceLedgerCompaniesMutation,
  useGetApiV1FinanceLedgerCurrenciesQuery,
  useLazyGetApiV1FinanceLedgerCurrenciesQuery,
  useGetApiV1FinanceLedgerPacksQuery,
  useLazyGetApiV1FinanceLedgerPacksQuery,
  usePutApiV1FinanceLedgerCompaniesByCompanyIdSettingsMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdSettingsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdSettingsQuery,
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
  useGetApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesRatesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesRatesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesRatesMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesRatesAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesRatesAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesDraftMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdCreditLossesAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdWriteOffsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdWriteOffsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffsAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdWriteOffRecoveriesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdWriteOffRecoveriesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffRecoveriesMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffRecoveriesAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdWriteOffRecoveriesAndIdRejectMutation,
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
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPaymentChoicesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPaymentChoicesQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPaymentHoldsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPaymentHoldsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPaymentHoldsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPaymentHoldsAndIdReleaseMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdRejectMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdBankFileMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdBankFileCheckMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPaymentRunsAndIdSendMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPaymentsConfirmMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPaymentsAndIdFailMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPaymentsAndIdReturnMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPaymentSettingsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPaymentSettingsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPaymentSettingsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPaymentSettingsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPaymentSettingsAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdFileSetupsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdFileSetupsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBankAccountsAndIdFileSetupsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBankFileSetupsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdBankFileSetupsAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdWaitingReceiptsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdWaitingReceiptsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdWaitingReceiptsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdWaitingReceiptsAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdWaitingBankTransfersQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdWaitingBankTransfersQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdWaitingBankTransfersAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdWaitingBankTransfersAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPayrollRunsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPayrollRunsQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPayrollRunsAndIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPayrollRunsAndIdQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPayrollOryxRunsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPayrollOryxRunsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPayrollOryxRunsMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPayrollSheetTemplateQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPayrollSheetTemplateQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSheetsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPayrollRunsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPayrollRunsAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPayrollDebtsAgeingQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPayrollDebtsAgeingQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPayrollDebtsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPayrollDebtsQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPayrollDebtsAndIdMatchesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPayrollDebtsAndIdMatchesQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupItemsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupUsualItemsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupDepartmentsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupSmallestGroupMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupSmallestGroupAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPayrollSetupSmallestGroupAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPayrollProvisionsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPayrollProvisionsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPayrollProvisionsMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPayrollProvisionsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdPayrollProvisionsAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdPayrollLabourCostQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdPayrollLabourCostQuery,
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
  usePostApiV1FinanceLedgerCompaniesByCompanyIdSettingsChangesMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdSettingsCloseTasksMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdSettingsChangesAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdSettingsChangesAndIdRejectMutation,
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
  useGetApiV1FinanceLedgerCompaniesByCompanyIdTaxCodesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdTaxCodesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTaxCodesMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTaxCodesAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTaxCodesAndIdRejectMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTaxQuoteMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTaxDocumentsMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdTaxReportQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdTaxReportQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdTaxLinesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdTaxLinesQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTaxLinesAndIdEvidenceMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTaxLinesAndIdCertificateMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdTaxPartiesQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdTaxPartiesQuery,
  usePutApiV1FinanceLedgerCompaniesByCompanyIdTaxPartiesAndPartyIdMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnKindsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnKindsQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsPreviewQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsPreviewQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsAndIdRejectMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTaxReturnsAndIdFilingMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdTaxPaymentsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdTaxPaymentsQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTaxPaymentsMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdTaxCalendarQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdTaxCalendarQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdTaxIncomeTaxQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdTaxIncomeTaxQuery,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTaxIncomeTaxMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTaxIncomeTaxAndIdApproveMutation,
  usePostApiV1FinanceLedgerCompaniesByCompanyIdTaxIncomeTaxAndIdRejectMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdTaxAccountLabelsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdTaxAccountLabelsQuery,
  usePutApiV1FinanceLedgerCompaniesByCompanyIdTaxAccountLabelsAndAccountIdMutation,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdTraceQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdTraceQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdTraceAndIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdTraceAndIdQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdRecallValueQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdRecallValueQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdRecallValueAndBatchIdQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdRecallValueAndBatchIdQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdBatchProfitQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdBatchProfitQuery,
  useGetApiV1FinanceLedgerCompaniesByCompanyIdBatchProfitRowsQuery,
  useLazyGetApiV1FinanceLedgerCompaniesByCompanyIdBatchProfitRowsQuery,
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
