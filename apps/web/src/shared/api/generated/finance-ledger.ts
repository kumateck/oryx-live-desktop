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
  | 55
  | 56
  | 57
  | 58
  | 59
  | 60
  | 61
  | 62
  | 63
  | 64;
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
  | 80
  | 81
  | 82
  | 83
  | 84
  | 85
  | 86
  | 87
  | 88;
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
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 32 | 33;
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
