import { api } from "../base-api";
const injectedRtkApi = api.injectEndpoints({
  endpoints: (build) => ({
    postApiV1RndProjectsByRndProjectIdAnalyticalMethods: build.mutation<
      PostApiV1RndProjectsByRndProjectIdAnalyticalMethodsApiResponse,
      PostApiV1RndProjectsByRndProjectIdAnalyticalMethodsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/project", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/project", id: queryArg.rndProjectId }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/projects/${queryArg.rndProjectId}/analytical-methods`,
        method: "POST",
        body: queryArg.domainEntitiesRndAnalyticalMethodsCreateRndAnalyticalMethodRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1RndProjectsByRndProjectIdAnalyticalMethods: build.query<
      GetApiV1RndProjectsByRndProjectIdAnalyticalMethodsApiResponse,
      GetApiV1RndProjectsByRndProjectIdAnalyticalMethodsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "rnd/project", id: queryArg.rndProjectId }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/projects/${queryArg.rndProjectId}/analytical-methods`,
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
    putApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodId:
      build.mutation<
        PutApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdApiResponse,
        PutApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/rnd/projects/${queryArg.rndProjectId}/analytical-methods/${queryArg.methodId}`,
          method: "PUT",
          body: queryArg.domainEntitiesRndAnalyticalMethodsCreateRndAnalyticalMethodRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodId: build.query<
      GetApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdApiResponse,
      GetApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "rnd/project", id: queryArg.rndProjectId }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/projects/${queryArg.rndProjectId}/analytical-methods/${queryArg.methodId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdStatus:
      build.mutation<
        PutApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdStatusApiResponse,
        PutApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdStatusApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/rnd/projects/${queryArg.rndProjectId}/analytical-methods/${queryArg.methodId}/status`,
          method: "PUT",
          body: queryArg.domainEntitiesRndAnalyticalMethodsUpdateRndAnalyticalMethodStatusRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdTransfer:
      build.mutation<
        PostApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdTransferApiResponse,
        PostApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdTransferApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/rnd/projects/${queryArg.rndProjectId}/analytical-methods/${queryArg.methodId}/transfer`,
          method: "POST",
          body: queryArg.domainEntitiesRndAnalyticalMethodsTransferRndAnalyticalMethodRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1RndProjectsByRndProjectIdFormulations: build.mutation<
      PostApiV1RndProjectsByRndProjectIdFormulationsApiResponse,
      PostApiV1RndProjectsByRndProjectIdFormulationsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/project", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/project", id: queryArg.rndProjectId }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/projects/${queryArg.rndProjectId}/formulations`,
        method: "POST",
        body: queryArg.domainEntitiesRndFormulationsCreateRndFormulationRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1RndProjectsByRndProjectIdFormulations: build.query<
      GetApiV1RndProjectsByRndProjectIdFormulationsApiResponse,
      GetApiV1RndProjectsByRndProjectIdFormulationsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "rnd/project", id: queryArg.rndProjectId }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/projects/${queryArg.rndProjectId}/formulations`,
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
    postApiV1RndProjectsByRndProjectIdFormulationsAndFormulationIdNewVersion:
      build.mutation<
        PostApiV1RndProjectsByRndProjectIdFormulationsAndFormulationIdNewVersionApiResponse,
        PostApiV1RndProjectsByRndProjectIdFormulationsAndFormulationIdNewVersionApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/rnd/projects/${queryArg.rndProjectId}/formulations/${queryArg.formulationId}/new-version`,
          method: "POST",
          body: queryArg.domainEntitiesRndFormulationsCreateRndFormulationRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    putApiV1RndProjectsByRndProjectIdFormulationsAndFormulationId:
      build.mutation<
        PutApiV1RndProjectsByRndProjectIdFormulationsAndFormulationIdApiResponse,
        PutApiV1RndProjectsByRndProjectIdFormulationsAndFormulationIdApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/rnd/projects/${queryArg.rndProjectId}/formulations/${queryArg.formulationId}`,
          method: "PUT",
          body: queryArg.domainEntitiesRndFormulationsCreateRndFormulationRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1RndProjectsByRndProjectIdFormulationsAndFormulationId: build.query<
      GetApiV1RndProjectsByRndProjectIdFormulationsAndFormulationIdApiResponse,
      GetApiV1RndProjectsByRndProjectIdFormulationsAndFormulationIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "rnd/project", id: queryArg.rndProjectId }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/projects/${queryArg.rndProjectId}/formulations/${queryArg.formulationId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1RndProjectsByRndProjectIdFormulationsAndFormulationIdStatus:
      build.mutation<
        PutApiV1RndProjectsByRndProjectIdFormulationsAndFormulationIdStatusApiResponse,
        PutApiV1RndProjectsByRndProjectIdFormulationsAndFormulationIdStatusApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/rnd/projects/${queryArg.rndProjectId}/formulations/${queryArg.formulationId}/status`,
          method: "PUT",
          body: queryArg.domainEntitiesRndFormulationsUpdateRndFormulationStatusRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1RndFormulationReviewsByFormulationId: build.query<
      GetApiV1RndFormulationReviewsByFormulationIdApiResponse,
      GetApiV1RndFormulationReviewsByFormulationIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "rnd/formulation-review", id: queryArg.formulationId }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/formulation-reviews/${queryArg.formulationId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1RndFormulationReviews: build.query<
      GetApiV1RndFormulationReviewsApiResponse,
      GetApiV1RndFormulationReviewsApiArg
    >({
      providesTags: [{ type: "rnd/formulation-review", id: "LIST" }, { type: "rnd", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/formulation-reviews`,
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
    postApiV1RndProjects: build.mutation<
      PostApiV1RndProjectsApiResponse,
      PostApiV1RndProjectsApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "rnd/project", id: "LIST" }, { type: "rnd", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/projects`,
        method: "POST",
        body: queryArg.domainEntitiesRndProjectsCreateRndProjectRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1RndProjects: build.query<
      GetApiV1RndProjectsApiResponse,
      GetApiV1RndProjectsApiArg
    >({
      providesTags: [{ type: "rnd/project", id: "LIST" }, { type: "rnd", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/projects`,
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
    putApiV1RndProjectsById: build.mutation<
      PutApiV1RndProjectsByIdApiResponse,
      PutApiV1RndProjectsByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/project", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/project", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/projects/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesRndProjectsUpdateRndProjectRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    deleteApiV1RndProjectsById: build.mutation<
      DeleteApiV1RndProjectsByIdApiResponse,
      DeleteApiV1RndProjectsByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/project", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/project", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/projects/${queryArg.id}`,
        method: "DELETE",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1RndProjectsById: build.query<
      GetApiV1RndProjectsByIdApiResponse,
      GetApiV1RndProjectsByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "rnd/project", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/projects/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1RndProjectsByIdStatus: build.mutation<
      PutApiV1RndProjectsByIdStatusApiResponse,
      PutApiV1RndProjectsByIdStatusApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/project", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/project", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/projects/${queryArg.id}/status`,
        method: "PUT",
        body: queryArg.domainEntitiesRndProjectsUpdateRndProjectStatusRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndProjectsByRndProjectIdTrialBatches: build.mutation<
      PostApiV1RndProjectsByRndProjectIdTrialBatchesApiResponse,
      PostApiV1RndProjectsByRndProjectIdTrialBatchesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/project", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/project", id: queryArg.rndProjectId }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/projects/${queryArg.rndProjectId}/trial-batches`,
        method: "POST",
        body: queryArg.domainEntitiesRndTrialBatchesCreateRndTrialBatchRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1RndProjectsByRndProjectIdTrialBatches: build.query<
      GetApiV1RndProjectsByRndProjectIdTrialBatchesApiResponse,
      GetApiV1RndProjectsByRndProjectIdTrialBatchesApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "rnd/project", id: queryArg.rndProjectId }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/projects/${queryArg.rndProjectId}/trial-batches`,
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
    getApiV1RndProjectsByRndProjectIdTrialBatchesAndTrialBatchId: build.query<
      GetApiV1RndProjectsByRndProjectIdTrialBatchesAndTrialBatchIdApiResponse,
      GetApiV1RndProjectsByRndProjectIdTrialBatchesAndTrialBatchIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "rnd/project", id: queryArg.rndProjectId }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/projects/${queryArg.rndProjectId}/trial-batches/${queryArg.trialBatchId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdRequirementsRequirementIdResults:
      build.mutation<
        PostApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdRequirementsRequirementIdResultsApiResponse,
        PostApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdRequirementsRequirementIdResultsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/rnd/projects/${queryArg.rndProjectId}/analytical-methods/${queryArg.methodId}/requirements/${queryArg.requirementId}/results`,
          method: "POST",
          body: queryArg.domainEntitiesRndAnalyticalMethodsRecordRndMethodResultRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    postApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdValidate:
      build.mutation<
        PostApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdValidateApiResponse,
        PostApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdValidateApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/rnd/projects/${queryArg.rndProjectId}/analytical-methods/${queryArg.methodId}/validate`,
          method: "POST",
          body: queryArg.domainEntitiesRndAnalyticalMethodsValidateRndAnalyticalMethodRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1RndDeviations: build.query<
      GetApiV1RndDeviationsApiResponse,
      GetApiV1RndDeviationsApiArg
    >({
      providesTags: [{ type: "rnd/deviation", id: "LIST" }, { type: "rnd", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/deviations`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
          status: queryArg.status,
          projectId: queryArg.projectId,
        },
      }),
    }),
    postApiV1RndDeviations: build.mutation<
      PostApiV1RndDeviationsApiResponse,
      PostApiV1RndDeviationsApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "rnd/deviation", id: "LIST" }, { type: "rnd", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/deviations`,
        method: "POST",
        body: queryArg.domainEntitiesRndDeviationsRaiseRndDeviationRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1RndDeviationsById: build.query<
      GetApiV1RndDeviationsByIdApiResponse,
      GetApiV1RndDeviationsByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "rnd/deviation", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/deviations/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndDeviationsByIdAssess: build.mutation<
      PostApiV1RndDeviationsByIdAssessApiResponse,
      PostApiV1RndDeviationsByIdAssessApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/deviation", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/deviation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/deviations/${queryArg.id}/assess`,
        method: "POST",
        body: queryArg.domainEntitiesRndDeviationsAssessRndDeviationRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndDeviationsByIdClose: build.mutation<
      PostApiV1RndDeviationsByIdCloseApiResponse,
      PostApiV1RndDeviationsByIdCloseApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/deviation", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/deviation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/deviations/${queryArg.id}/close`,
        method: "POST",
        body: queryArg.domainEntitiesRndDeviationsCloseRndDeviationRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1RndDocuments: build.query<
      GetApiV1RndDocumentsApiResponse,
      GetApiV1RndDocumentsApiArg
    >({
      providesTags: [{ type: "rnd/document", id: "LIST" }, { type: "rnd", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/documents`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          kind: queryArg.kind,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
          status: queryArg.status,
          projectId: queryArg.projectId,
        },
      }),
    }),
    postApiV1RndDocuments: build.mutation<
      PostApiV1RndDocumentsApiResponse,
      PostApiV1RndDocumentsApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "rnd/document", id: "LIST" }, { type: "rnd", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/documents`,
        method: "POST",
        body: queryArg.domainEntitiesRndDocumentsCreateRndDocumentRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1RndDocumentsById: build.query<
      GetApiV1RndDocumentsByIdApiResponse,
      GetApiV1RndDocumentsByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "rnd/document", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/documents/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1RndDocumentsById: build.mutation<
      PutApiV1RndDocumentsByIdApiResponse,
      PutApiV1RndDocumentsByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/document", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/document", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/documents/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesRndDocumentsSaveRndDocumentRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndDocumentsByIdSubmit: build.mutation<
      PostApiV1RndDocumentsByIdSubmitApiResponse,
      PostApiV1RndDocumentsByIdSubmitApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/document", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/document", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/documents/${queryArg.id}/submit`,
        method: "POST",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndDocumentsByIdSendBack: build.mutation<
      PostApiV1RndDocumentsByIdSendBackApiResponse,
      PostApiV1RndDocumentsByIdSendBackApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/document", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/document", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/documents/${queryArg.id}/send-back`,
        method: "POST",
        body: queryArg.domainEntitiesRndTrialBatchesRndTrialReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndDocumentsByIdReview: build.mutation<
      PostApiV1RndDocumentsByIdReviewApiResponse,
      PostApiV1RndDocumentsByIdReviewApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/document", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/document", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/documents/${queryArg.id}/review`,
        method: "POST",
        body: queryArg.domainEntitiesRndDocumentsSignRndRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndDocumentsByIdApprove: build.mutation<
      PostApiV1RndDocumentsByIdApproveApiResponse,
      PostApiV1RndDocumentsByIdApproveApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/document", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/document", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/documents/${queryArg.id}/approve`,
        method: "POST",
        body: queryArg.domainEntitiesRndDocumentsSignRndRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndDocumentsByIdVersions: build.mutation<
      PostApiV1RndDocumentsByIdVersionsApiResponse,
      PostApiV1RndDocumentsByIdVersionsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/document", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/document", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/documents/${queryArg.id}/versions`,
        method: "POST",
        body: queryArg.domainEntitiesRndTrialBatchesRndTrialReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndDocumentsByIdWithdraw: build.mutation<
      PostApiV1RndDocumentsByIdWithdrawApiResponse,
      PostApiV1RndDocumentsByIdWithdrawApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/document", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/document", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/documents/${queryArg.id}/withdraw`,
        method: "POST",
        body: queryArg.domainEntitiesRndTrialBatchesRndTrialReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndMaterialLotsByLotIdWeighings: build.mutation<
      PostApiV1RndMaterialLotsByLotIdWeighingsApiResponse,
      PostApiV1RndMaterialLotsByLotIdWeighingsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/material-lot", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/material-lot", id: queryArg.lotId }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/material-lots/${queryArg.lotId}/weighings`,
        method: "POST",
        body: queryArg.domainEntitiesRndMaterialsWeighRndMaterialRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndMaterialLotsByLotIdWeighingsAndWeighingIdCheck: build.mutation<
      PostApiV1RndMaterialLotsByLotIdWeighingsAndWeighingIdCheckApiResponse,
      PostApiV1RndMaterialLotsByLotIdWeighingsAndWeighingIdCheckApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/material-lot", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/material-lot", id: queryArg.lotId }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/material-lots/${queryArg.lotId}/weighings/${queryArg.weighingId}/check`,
        method: "POST",
        body: queryArg.domainEntitiesRndDocumentsSignRndRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndMaterialLotsByLotIdReconcile: build.mutation<
      PostApiV1RndMaterialLotsByLotIdReconcileApiResponse,
      PostApiV1RndMaterialLotsByLotIdReconcileApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/material-lot", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/material-lot", id: queryArg.lotId }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/material-lots/${queryArg.lotId}/reconcile`,
        method: "POST",
        body: queryArg.domainEntitiesRndMaterialsReconcileRndMaterialRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1RndProductionDrafts: build.query<
      GetApiV1RndProductionDraftsApiResponse,
      GetApiV1RndProductionDraftsApiArg
    >({
      providesTags: [{ type: "rnd/production-draft", id: "LIST" }, { type: "rnd", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/production-drafts`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
          status: queryArg.status,
          kind: queryArg.kind,
        },
      }),
    }),
    getApiV1RndProductionDraftsById: build.query<
      GetApiV1RndProductionDraftsByIdApiResponse,
      GetApiV1RndProductionDraftsByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "rnd/production-draft", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/production-drafts/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndProductionDraftsByIdApprove: build.mutation<
      PostApiV1RndProductionDraftsByIdApproveApiResponse,
      PostApiV1RndProductionDraftsByIdApproveApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/production-draft", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/production-draft", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/production-drafts/${queryArg.id}/approve`,
        method: "POST",
        body: queryArg.domainEntitiesRndDocumentsSignRndRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndProductionDraftsByIdRelease: build.mutation<
      PostApiV1RndProductionDraftsByIdReleaseApiResponse,
      PostApiV1RndProductionDraftsByIdReleaseApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/production-draft", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/production-draft", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/production-drafts/${queryArg.id}/release`,
        method: "POST",
        body: queryArg.domainEntitiesRndDocumentsSignRndRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndProductionDraftsByIdReject: build.mutation<
      PostApiV1RndProductionDraftsByIdRejectApiResponse,
      PostApiV1RndProductionDraftsByIdRejectApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/production-draft", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/production-draft", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/production-drafts/${queryArg.id}/reject`,
        method: "POST",
        body: queryArg.domainEntitiesRndTechnologyTransfersRejectRndProductionDraftRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndProductionDraftsByIdRejectRelease: build.mutation<
      PostApiV1RndProductionDraftsByIdRejectReleaseApiResponse,
      PostApiV1RndProductionDraftsByIdRejectReleaseApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/production-draft", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/production-draft", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/production-drafts/${queryArg.id}/reject-release`,
        method: "POST",
        body: queryArg.domainEntitiesRndTechnologyTransfersRejectRndProductionDraftRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1RndProjectsByIdProduct: build.mutation<
      PutApiV1RndProjectsByIdProductApiResponse,
      PutApiV1RndProjectsByIdProductApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/project", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/project", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/projects/${queryArg.id}/product`,
        method: "PUT",
        body: queryArg.domainEntitiesRndProjectsLinkRndProjectProductRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1RndProjectsByIdDossier: build.query<
      GetApiV1RndProjectsByIdDossierApiResponse,
      GetApiV1RndProjectsByIdDossierApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "rnd/project", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/projects/${queryArg.id}/dossier`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1RndStabilityChambers: build.query<
      GetApiV1RndStabilityChambersApiResponse,
      GetApiV1RndStabilityChambersApiArg
    >({
      providesTags: [{ type: "rnd/stability", id: "LIST" }, { type: "rnd", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/stability/chambers`,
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
    postApiV1RndStabilityChambers: build.mutation<
      PostApiV1RndStabilityChambersApiResponse,
      PostApiV1RndStabilityChambersApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "rnd/stability", id: "LIST" }, { type: "rnd", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/stability/chambers`,
        method: "POST",
        body: queryArg.domainEntitiesRndStabilityStudiesCreateRndStabilityChamberRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1RndStabilityChambersById: build.mutation<
      PutApiV1RndStabilityChambersByIdApiResponse,
      PutApiV1RndStabilityChambersByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/stability", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/stability", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/stability/chambers/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesRndStabilityStudiesCreateRndStabilityChamberRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1RndStabilityStudies: build.query<
      GetApiV1RndStabilityStudiesApiResponse,
      GetApiV1RndStabilityStudiesApiArg
    >({
      providesTags: [{ type: "rnd/stability", id: "LIST" }, { type: "rnd", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/stability/studies`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
          projectId: queryArg.projectId,
          status: queryArg.status,
        },
      }),
    }),
    postApiV1RndStabilityStudies: build.mutation<
      PostApiV1RndStabilityStudiesApiResponse,
      PostApiV1RndStabilityStudiesApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "rnd/stability", id: "LIST" }, { type: "rnd", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/stability/studies`,
        method: "POST",
        body: queryArg.domainEntitiesRndStabilityStudiesCreateRndStabilityStudyRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1RndStabilityStudiesById: build.query<
      GetApiV1RndStabilityStudiesByIdApiResponse,
      GetApiV1RndStabilityStudiesByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "rnd/stability", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/stability/studies/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndStabilityStudiesByIdClose: build.mutation<
      PostApiV1RndStabilityStudiesByIdCloseApiResponse,
      PostApiV1RndStabilityStudiesByIdCloseApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/stability", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/stability", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/stability/studies/${queryArg.id}/close`,
        method: "POST",
        body: queryArg.domainEntitiesRndStabilityStudiesCloseRndStabilityStudyRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1RndStabilityPulls: build.query<
      GetApiV1RndStabilityPullsApiResponse,
      GetApiV1RndStabilityPullsApiArg
    >({
      providesTags: [{ type: "rnd/stability", id: "LIST" }, { type: "rnd", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/stability/pulls`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          withinDays: queryArg.withinDays,
        },
      }),
    }),
    postApiV1RndStabilityPullsByIdPull: build.mutation<
      PostApiV1RndStabilityPullsByIdPullApiResponse,
      PostApiV1RndStabilityPullsByIdPullApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/stability", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/stability", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/stability/pulls/${queryArg.id}/pull`,
        method: "POST",
        body: queryArg.domainEntitiesRndStabilityStudiesPullRndStabilitySampleRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndStabilityPullsByIdMiss: build.mutation<
      PostApiV1RndStabilityPullsByIdMissApiResponse,
      PostApiV1RndStabilityPullsByIdMissApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/stability", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/stability", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/stability/pulls/${queryArg.id}/miss`,
        method: "POST",
        body: queryArg.domainEntitiesRndTrialBatchesRndTrialReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1RndTestRequests: build.query<
      GetApiV1RndTestRequestsApiResponse,
      GetApiV1RndTestRequestsApiArg
    >({
      providesTags: [{ type: "rnd/test-request", id: "LIST" }, { type: "rnd", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/test-requests`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
          status: queryArg.status,
          openOnly: queryArg.openOnly,
          projectId: queryArg.projectId,
        },
      }),
    }),
    getApiV1RndTestRequestsById: build.query<
      GetApiV1RndTestRequestsByIdApiResponse,
      GetApiV1RndTestRequestsByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "rnd/test-request", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/test-requests/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndTestRequestsByIdCancel: build.mutation<
      PostApiV1RndTestRequestsByIdCancelApiResponse,
      PostApiV1RndTestRequestsByIdCancelApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/test-request", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/test-request", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/test-requests/${queryArg.id}/cancel`,
        method: "POST",
        body: queryArg.domainEntitiesRndTrialBatchesRndTrialReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndTestRequestsByIdSample: build.mutation<
      PostApiV1RndTestRequestsByIdSampleApiResponse,
      PostApiV1RndTestRequestsByIdSampleApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/test-request", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/test-request", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/test-requests/${queryArg.id}/sample`,
        method: "POST",
        body: queryArg.domainEntitiesRndTestRequestsCollectRndTestSampleRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndTestRequestsByIdReceive: build.mutation<
      PostApiV1RndTestRequestsByIdReceiveApiResponse,
      PostApiV1RndTestRequestsByIdReceiveApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/test-request", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/test-request", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/test-requests/${queryArg.id}/receive`,
        method: "POST",
        body: queryArg.domainEntitiesRndTestRequestsReceiveRndTestSampleRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndTestRequestsByIdResults: build.mutation<
      PostApiV1RndTestRequestsByIdResultsApiResponse,
      PostApiV1RndTestRequestsByIdResultsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/test-request", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/test-request", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/test-requests/${queryArg.id}/results`,
        method: "POST",
        body: queryArg.domainEntitiesRndTestRequestsRecordRndTestResultRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndTestRequestsByIdSubmit: build.mutation<
      PostApiV1RndTestRequestsByIdSubmitApiResponse,
      PostApiV1RndTestRequestsByIdSubmitApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/test-request", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/test-request", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/test-requests/${queryArg.id}/submit`,
        method: "POST",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndTestRequestsByIdSendBack: build.mutation<
      PostApiV1RndTestRequestsByIdSendBackApiResponse,
      PostApiV1RndTestRequestsByIdSendBackApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/test-request", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/test-request", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/test-requests/${queryArg.id}/send-back`,
        method: "POST",
        body: queryArg.domainEntitiesRndTrialBatchesRndTrialReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndTestRequestsByIdDecide: build.mutation<
      PostApiV1RndTestRequestsByIdDecideApiResponse,
      PostApiV1RndTestRequestsByIdDecideApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/test-request", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/test-request", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/test-requests/${queryArg.id}/decide`,
        method: "POST",
        body: queryArg.domainEntitiesRndTestRequestsDecideRndTestRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1RndTransfers: build.query<
      GetApiV1RndTransfersApiResponse,
      GetApiV1RndTransfersApiArg
    >({
      providesTags: [{ type: "rnd/transfer", id: "LIST" }, { type: "rnd", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/transfers`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          projectId: queryArg.projectId,
          status: queryArg.status,
        },
      }),
    }),
    postApiV1RndTransfers: build.mutation<
      PostApiV1RndTransfersApiResponse,
      PostApiV1RndTransfersApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "rnd/transfer", id: "LIST" }, { type: "rnd", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/transfers`,
        method: "POST",
        body: queryArg.domainEntitiesRndTechnologyTransfersCreateRndTechnologyTransferRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1RndTransfersById: build.query<
      GetApiV1RndTransfersByIdApiResponse,
      GetApiV1RndTransfersByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "rnd/transfer", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/transfers/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndTransfersByIdStart: build.mutation<
      PostApiV1RndTransfersByIdStartApiResponse,
      PostApiV1RndTransfersByIdStartApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/transfer", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/transfer", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/transfers/${queryArg.id}/start`,
        method: "POST",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndTransfersByIdComplete: build.mutation<
      PostApiV1RndTransfersByIdCompleteApiResponse,
      PostApiV1RndTransfersByIdCompleteApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/transfer", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/transfer", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/transfers/${queryArg.id}/complete`,
        method: "POST",
        body: queryArg.domainEntitiesRndDocumentsSignRndRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndTransfersByIdCancel: build.mutation<
      PostApiV1RndTransfersByIdCancelApiResponse,
      PostApiV1RndTransfersByIdCancelApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/transfer", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/transfer", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/transfers/${queryArg.id}/cancel`,
        method: "POST",
        body: queryArg.domainEntitiesRndTrialBatchesRndTrialReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1RndTrialsByTrialId: build.query<
      GetApiV1RndTrialsByTrialIdApiResponse,
      GetApiV1RndTrialsByTrialIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "rnd/trial", id: queryArg.trialId }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/trials/${queryArg.trialId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1RndTrialsByTrialIdDepartment: build.mutation<
      PutApiV1RndTrialsByTrialIdDepartmentApiResponse,
      PutApiV1RndTrialsByTrialIdDepartmentApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/trial", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/trial", id: queryArg.trialId }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/trials/${queryArg.trialId}/department`,
        method: "PUT",
        body: queryArg.domainEntitiesRndTrialBatchesChangeRndTrialDepartmentRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1RndTrialsByTrialIdPlan: build.mutation<
      PutApiV1RndTrialsByTrialIdPlanApiResponse,
      PutApiV1RndTrialsByTrialIdPlanApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/trial", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/trial", id: queryArg.trialId }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/trials/${queryArg.trialId}/plan`,
        method: "PUT",
        body: queryArg.domainEntitiesRndTrialBatchesPlanRndTrialRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndTrialsByTrialIdStart: build.mutation<
      PostApiV1RndTrialsByTrialIdStartApiResponse,
      PostApiV1RndTrialsByTrialIdStartApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/trial", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/trial", id: queryArg.trialId }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/trials/${queryArg.trialId}/start`,
        method: "POST",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndTrialsByTrialIdStages: build.mutation<
      PostApiV1RndTrialsByTrialIdStagesApiResponse,
      PostApiV1RndTrialsByTrialIdStagesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/trial", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/trial", id: queryArg.trialId }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/trials/${queryArg.trialId}/stages`,
        method: "POST",
        body: queryArg.domainEntitiesRndTrialBatchesAddRndTrialStageRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndTrialsByTrialIdStagesAndStageIdStart: build.mutation<
      PostApiV1RndTrialsByTrialIdStagesAndStageIdStartApiResponse,
      PostApiV1RndTrialsByTrialIdStagesAndStageIdStartApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/trial", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/trial", id: queryArg.trialId }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/trials/${queryArg.trialId}/stages/${queryArg.stageId}/start`,
        method: "POST",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndTrialsByTrialIdStagesAndStageIdComplete: build.mutation<
      PostApiV1RndTrialsByTrialIdStagesAndStageIdCompleteApiResponse,
      PostApiV1RndTrialsByTrialIdStagesAndStageIdCompleteApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/trial", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/trial", id: queryArg.trialId }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/trials/${queryArg.trialId}/stages/${queryArg.stageId}/complete`,
        method: "POST",
        body: queryArg.domainEntitiesRndTrialBatchesCompleteRndTrialStageRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndTrialsByTrialIdStagesAndStageIdSkip: build.mutation<
      PostApiV1RndTrialsByTrialIdStagesAndStageIdSkipApiResponse,
      PostApiV1RndTrialsByTrialIdStagesAndStageIdSkipApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/trial", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/trial", id: queryArg.trialId }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/trials/${queryArg.trialId}/stages/${queryArg.stageId}/skip`,
        method: "POST",
        body: queryArg.domainEntitiesRndTrialBatchesRndTrialReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndTrialsByTrialIdHold: build.mutation<
      PostApiV1RndTrialsByTrialIdHoldApiResponse,
      PostApiV1RndTrialsByTrialIdHoldApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/trial", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/trial", id: queryArg.trialId }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/trials/${queryArg.trialId}/hold`,
        method: "POST",
        body: queryArg.domainEntitiesRndTrialBatchesRndTrialReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndTrialsByTrialIdResume: build.mutation<
      PostApiV1RndTrialsByTrialIdResumeApiResponse,
      PostApiV1RndTrialsByTrialIdResumeApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/trial", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/trial", id: queryArg.trialId }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/trials/${queryArg.trialId}/resume`,
        method: "POST",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndTrialsByTrialIdEnd: build.mutation<
      PostApiV1RndTrialsByTrialIdEndApiResponse,
      PostApiV1RndTrialsByTrialIdEndApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/trial", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/trial", id: queryArg.trialId }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/trials/${queryArg.trialId}/end`,
        method: "POST",
        body: queryArg.domainEntitiesRndTrialBatchesEndRndTrialRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndTrialsByTrialIdAbort: build.mutation<
      PostApiV1RndTrialsByTrialIdAbortApiResponse,
      PostApiV1RndTrialsByTrialIdAbortApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/trial", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/trial", id: queryArg.trialId }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/trials/${queryArg.trialId}/abort`,
        method: "POST",
        body: queryArg.domainEntitiesRndTrialBatchesAbortRndTrialRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndTrialsByTrialIdReview: build.mutation<
      PostApiV1RndTrialsByTrialIdReviewApiResponse,
      PostApiV1RndTrialsByTrialIdReviewApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/trial", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/trial", id: queryArg.trialId }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/trials/${queryArg.trialId}/review`,
        method: "POST",
        body: queryArg.domainEntitiesRndTrialBatchesReviewRndTrialRecordRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndTrialsByTrialIdTestRequests: build.mutation<
      PostApiV1RndTrialsByTrialIdTestRequestsApiResponse,
      PostApiV1RndTrialsByTrialIdTestRequestsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/trial", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/trial", id: queryArg.trialId }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/trials/${queryArg.trialId}/test-requests`,
        method: "POST",
        body: queryArg.domainEntitiesRndTestRequestsCreateRndTestRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1RndTrialsByTrialIdProcedure: build.mutation<
      PutApiV1RndTrialsByTrialIdProcedureApiResponse,
      PutApiV1RndTrialsByTrialIdProcedureApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/trial", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/trial", id: queryArg.trialId }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/trials/${queryArg.trialId}/procedure`,
        method: "PUT",
        body: queryArg.domainEntitiesRndTrialBatchesChooseRndTrialProcedureRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndTrialsByTrialIdStagesAndStageIdEntries: build.mutation<
      PostApiV1RndTrialsByTrialIdStagesAndStageIdEntriesApiResponse,
      PostApiV1RndTrialsByTrialIdStagesAndStageIdEntriesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/trial", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/trial", id: queryArg.trialId }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/trials/${queryArg.trialId}/stages/${queryArg.stageId}/entries`,
        method: "POST",
        body: queryArg.domainEntitiesRndTrialBatchesRecordRndStageEntryRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndTrialsByTrialIdStagesAndStageIdCheck: build.mutation<
      PostApiV1RndTrialsByTrialIdStagesAndStageIdCheckApiResponse,
      PostApiV1RndTrialsByTrialIdStagesAndStageIdCheckApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/trial", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/trial", id: queryArg.trialId }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/trials/${queryArg.trialId}/stages/${queryArg.stageId}/check`,
        method: "POST",
        body: queryArg.domainEntitiesRndDocumentsSignRndRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1RndTrialsByTrialIdStock: build.query<
      GetApiV1RndTrialsByTrialIdStockApiResponse,
      GetApiV1RndTrialsByTrialIdStockApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "rnd/trial", id: queryArg.trialId }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/trials/${queryArg.trialId}/stock`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndTrialsByTrialIdRequisitions: build.mutation<
      PostApiV1RndTrialsByTrialIdRequisitionsApiResponse,
      PostApiV1RndTrialsByTrialIdRequisitionsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "rnd/trial", id: "LIST" }, { type: "rnd", id: "LIST" }, { type: "rnd/trial", id: queryArg.trialId }]),
      query: (queryArg) => ({
        url: `/api/v1/rnd/trials/${queryArg.trialId}/requisitions`,
        method: "POST",
        body: queryArg.domainEntitiesRndMaterialsRequestRndMaterialsRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1RndTrialsByTrialIdRequisitionsAndRequisitionIdCancel:
      build.mutation<
        PostApiV1RndTrialsByTrialIdRequisitionsAndRequisitionIdCancelApiResponse,
        PostApiV1RndTrialsByTrialIdRequisitionsAndRequisitionIdCancelApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/rnd/trials/${queryArg.trialId}/requisitions/${queryArg.requisitionId}/cancel`,
          method: "POST",
          body: queryArg.domainEntitiesRndTrialBatchesRndTrialReasonRequest,
          headers: {
            Module: queryArg["module"],
            SubModule: queryArg.subModule,
          },
        }),
      }),
    getApiV1RndProjectsByRndProjectIdTrialBatchesDepartments: build.query<
      GetApiV1RndProjectsByRndProjectIdTrialBatchesDepartmentsApiResponse,
      GetApiV1RndProjectsByRndProjectIdTrialBatchesDepartmentsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "rnd/project", id: queryArg.rndProjectId }],
      query: (queryArg) => ({
        url: `/api/v1/rnd/projects/${queryArg.rndProjectId}/trial-batches/departments`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
  }),
  overrideExisting: false,
});
export { injectedRtkApi as rndApi };
export type PostApiV1RndProjectsByRndProjectIdAnalyticalMethodsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1RndProjectsByRndProjectIdAnalyticalMethodsApiArg = {
  rndProjectId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndAnalyticalMethodsCreateRndAnalyticalMethodRequest: DomainEntitiesRndAnalyticalMethodsCreateRndAnalyticalMethodRequest;
};
export type GetApiV1RndProjectsByRndProjectIdAnalyticalMethodsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesRndAnalyticalMethodsRndAnalyticalMethodDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1RndProjectsByRndProjectIdAnalyticalMethodsApiArg = {
  rndProjectId: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdApiResponse = void;
export type PutApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdApiArg =
  {
    methodId: string;
    rndProjectId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesRndAnalyticalMethodsCreateRndAnalyticalMethodRequest: DomainEntitiesRndAnalyticalMethodsCreateRndAnalyticalMethodRequest;
  };
export type GetApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdApiResponse =
  /** status 200 OK */ DomainEntitiesRndAnalyticalMethodsRndAnalyticalMethodDto;
export type GetApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdApiArg =
  {
    methodId: string;
    rndProjectId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PutApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdStatusApiResponse = void;
export type PutApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdStatusApiArg =
  {
    methodId: string;
    rndProjectId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesRndAnalyticalMethodsUpdateRndAnalyticalMethodStatusRequest: DomainEntitiesRndAnalyticalMethodsUpdateRndAnalyticalMethodStatusRequest;
  };
export type PostApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdTransferApiResponse =
  /** status 200 OK */ string;
export type PostApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdTransferApiArg =
  {
    methodId: string;
    rndProjectId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesRndAnalyticalMethodsTransferRndAnalyticalMethodRequest: DomainEntitiesRndAnalyticalMethodsTransferRndAnalyticalMethodRequest;
  };
export type PostApiV1RndProjectsByRndProjectIdFormulationsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1RndProjectsByRndProjectIdFormulationsApiArg = {
  rndProjectId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndFormulationsCreateRndFormulationRequest: DomainEntitiesRndFormulationsCreateRndFormulationRequest;
};
export type GetApiV1RndProjectsByRndProjectIdFormulationsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesRndFormulationsRndFormulationDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1RndProjectsByRndProjectIdFormulationsApiArg = {
  rndProjectId: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1RndProjectsByRndProjectIdFormulationsAndFormulationIdNewVersionApiResponse =
  /** status 200 OK */ string;
export type PostApiV1RndProjectsByRndProjectIdFormulationsAndFormulationIdNewVersionApiArg =
  {
    formulationId: string;
    rndProjectId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesRndFormulationsCreateRndFormulationRequest: DomainEntitiesRndFormulationsCreateRndFormulationRequest;
  };
export type PutApiV1RndProjectsByRndProjectIdFormulationsAndFormulationIdApiResponse = void;
export type PutApiV1RndProjectsByRndProjectIdFormulationsAndFormulationIdApiArg =
  {
    formulationId: string;
    rndProjectId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesRndFormulationsCreateRndFormulationRequest: DomainEntitiesRndFormulationsCreateRndFormulationRequest;
  };
export type GetApiV1RndProjectsByRndProjectIdFormulationsAndFormulationIdApiResponse =
  /** status 200 OK */ DomainEntitiesRndFormulationsRndFormulationDto;
export type GetApiV1RndProjectsByRndProjectIdFormulationsAndFormulationIdApiArg =
  {
    formulationId: string;
    rndProjectId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PutApiV1RndProjectsByRndProjectIdFormulationsAndFormulationIdStatusApiResponse = void;
export type PutApiV1RndProjectsByRndProjectIdFormulationsAndFormulationIdStatusApiArg =
  {
    formulationId: string;
    rndProjectId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesRndFormulationsUpdateRndFormulationStatusRequest: DomainEntitiesRndFormulationsUpdateRndFormulationStatusRequest;
  };
export type GetApiV1RndFormulationReviewsByFormulationIdApiResponse =
  /** status 200 OK */ DomainEntitiesRndFormulationsRndFormulationReviewDto;
export type GetApiV1RndFormulationReviewsByFormulationIdApiArg = {
  formulationId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1RndFormulationReviewsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesRndFormulationsRndFormulationReviewDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1RndFormulationReviewsApiArg = {
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1RndProjectsApiResponse = /** status 200 OK */ string;
export type PostApiV1RndProjectsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndProjectsCreateRndProjectRequest: DomainEntitiesRndProjectsCreateRndProjectRequest;
};
export type GetApiV1RndProjectsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesRndProjectsRndProjectDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1RndProjectsApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  status?: DomainEntitiesRndProjectsRndProjectStatus;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1RndProjectsByIdApiResponse = void;
export type PutApiV1RndProjectsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndProjectsUpdateRndProjectRequest: DomainEntitiesRndProjectsUpdateRndProjectRequest;
};
export type DeleteApiV1RndProjectsByIdApiResponse = void;
export type DeleteApiV1RndProjectsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1RndProjectsByIdApiResponse =
  /** status 200 OK */ DomainEntitiesRndProjectsRndProjectDto;
export type GetApiV1RndProjectsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1RndProjectsByIdStatusApiResponse = void;
export type PutApiV1RndProjectsByIdStatusApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndProjectsUpdateRndProjectStatusRequest: DomainEntitiesRndProjectsUpdateRndProjectStatusRequest;
};
export type PostApiV1RndProjectsByRndProjectIdTrialBatchesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1RndProjectsByRndProjectIdTrialBatchesApiArg = {
  rndProjectId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndTrialBatchesCreateRndTrialBatchRequest: DomainEntitiesRndTrialBatchesCreateRndTrialBatchRequest;
};
export type GetApiV1RndProjectsByRndProjectIdTrialBatchesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesRndTrialBatchesRndTrialBatchDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1RndProjectsByRndProjectIdTrialBatchesApiArg = {
  rndProjectId: string;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1RndProjectsByRndProjectIdTrialBatchesAndTrialBatchIdApiResponse =
  /** status 200 OK */ DomainEntitiesRndTrialBatchesRndTrialBatchDto;
export type GetApiV1RndProjectsByRndProjectIdTrialBatchesAndTrialBatchIdApiArg =
  {
    trialBatchId: string;
    rndProjectId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
  };
export type PostApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdRequirementsRequirementIdResultsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdRequirementsRequirementIdResultsApiArg =
  {
    methodId: string;
    requirementId: string;
    rndProjectId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesRndAnalyticalMethodsRecordRndMethodResultRequest: DomainEntitiesRndAnalyticalMethodsRecordRndMethodResultRequest;
  };
export type PostApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdValidateApiResponse = void;
export type PostApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdValidateApiArg =
  {
    methodId: string;
    rndProjectId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesRndAnalyticalMethodsValidateRndAnalyticalMethodRequest: DomainEntitiesRndAnalyticalMethodsValidateRndAnalyticalMethodRequest;
  };
export type GetApiV1RndDeviationsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesRndDeviationsRndDeviationDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1RndDeviationsApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  status?: DomainEntitiesRndDeviationsRndDeviationStatus;
  projectId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1RndDeviationsApiResponse = /** status 200 OK */ string;
export type PostApiV1RndDeviationsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndDeviationsRaiseRndDeviationRequest: DomainEntitiesRndDeviationsRaiseRndDeviationRequest;
};
export type GetApiV1RndDeviationsByIdApiResponse =
  /** status 200 OK */ DomainEntitiesRndDeviationsRndDeviationDto;
export type GetApiV1RndDeviationsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1RndDeviationsByIdAssessApiResponse = void;
export type PostApiV1RndDeviationsByIdAssessApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndDeviationsAssessRndDeviationRequest: DomainEntitiesRndDeviationsAssessRndDeviationRequest;
};
export type PostApiV1RndDeviationsByIdCloseApiResponse = void;
export type PostApiV1RndDeviationsByIdCloseApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndDeviationsCloseRndDeviationRequest: DomainEntitiesRndDeviationsCloseRndDeviationRequest;
};
export type GetApiV1RndDocumentsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesRndDocumentsRndDocumentSummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1RndDocumentsApiArg = {
  kind?: DomainEntitiesRndDocumentsRndDocumentKind;
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  status?: DomainEntitiesRndDocumentsRndDocumentStatus;
  projectId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1RndDocumentsApiResponse = /** status 200 OK */ string;
export type PostApiV1RndDocumentsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndDocumentsCreateRndDocumentRequest: DomainEntitiesRndDocumentsCreateRndDocumentRequest;
};
export type GetApiV1RndDocumentsByIdApiResponse =
  /** status 200 OK */ DomainEntitiesRndDocumentsRndDocumentDto;
export type GetApiV1RndDocumentsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1RndDocumentsByIdApiResponse = void;
export type PutApiV1RndDocumentsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndDocumentsSaveRndDocumentRequest: DomainEntitiesRndDocumentsSaveRndDocumentRequest;
};
export type PostApiV1RndDocumentsByIdSubmitApiResponse = void;
export type PostApiV1RndDocumentsByIdSubmitApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1RndDocumentsByIdSendBackApiResponse = void;
export type PostApiV1RndDocumentsByIdSendBackApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndTrialBatchesRndTrialReasonRequest: DomainEntitiesRndTrialBatchesRndTrialReasonRequest;
};
export type PostApiV1RndDocumentsByIdReviewApiResponse = void;
export type PostApiV1RndDocumentsByIdReviewApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndDocumentsSignRndRequest: DomainEntitiesRndDocumentsSignRndRequest;
};
export type PostApiV1RndDocumentsByIdApproveApiResponse = void;
export type PostApiV1RndDocumentsByIdApproveApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndDocumentsSignRndRequest: DomainEntitiesRndDocumentsSignRndRequest;
};
export type PostApiV1RndDocumentsByIdVersionsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1RndDocumentsByIdVersionsApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndTrialBatchesRndTrialReasonRequest: DomainEntitiesRndTrialBatchesRndTrialReasonRequest;
};
export type PostApiV1RndDocumentsByIdWithdrawApiResponse = void;
export type PostApiV1RndDocumentsByIdWithdrawApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndTrialBatchesRndTrialReasonRequest: DomainEntitiesRndTrialBatchesRndTrialReasonRequest;
};
export type PostApiV1RndMaterialLotsByLotIdWeighingsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1RndMaterialLotsByLotIdWeighingsApiArg = {
  lotId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndMaterialsWeighRndMaterialRequest: DomainEntitiesRndMaterialsWeighRndMaterialRequest;
};
export type PostApiV1RndMaterialLotsByLotIdWeighingsAndWeighingIdCheckApiResponse = void;
export type PostApiV1RndMaterialLotsByLotIdWeighingsAndWeighingIdCheckApiArg = {
  lotId: string;
  weighingId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndDocumentsSignRndRequest: DomainEntitiesRndDocumentsSignRndRequest;
};
export type PostApiV1RndMaterialLotsByLotIdReconcileApiResponse = void;
export type PostApiV1RndMaterialLotsByLotIdReconcileApiArg = {
  lotId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndMaterialsReconcileRndMaterialRequest: DomainEntitiesRndMaterialsReconcileRndMaterialRequest;
};
export type GetApiV1RndProductionDraftsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesRndTechnologyTransfersRndProductionDraftSummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1RndProductionDraftsApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  status?: DomainEntitiesRndTechnologyTransfersRndProductionDraftStatus;
  kind?: DomainEntitiesRndTechnologyTransfersRndProductionDraftKind;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1RndProductionDraftsByIdApiResponse =
  /** status 200 OK */ DomainEntitiesRndTechnologyTransfersRndProductionDraftDto;
export type GetApiV1RndProductionDraftsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1RndProductionDraftsByIdApproveApiResponse = void;
export type PostApiV1RndProductionDraftsByIdApproveApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndDocumentsSignRndRequest: DomainEntitiesRndDocumentsSignRndRequest;
};
export type PostApiV1RndProductionDraftsByIdReleaseApiResponse = void;
export type PostApiV1RndProductionDraftsByIdReleaseApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndDocumentsSignRndRequest: DomainEntitiesRndDocumentsSignRndRequest;
};
export type PostApiV1RndProductionDraftsByIdRejectApiResponse = void;
export type PostApiV1RndProductionDraftsByIdRejectApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndTechnologyTransfersRejectRndProductionDraftRequest: DomainEntitiesRndTechnologyTransfersRejectRndProductionDraftRequest;
};
export type PostApiV1RndProductionDraftsByIdRejectReleaseApiResponse = void;
export type PostApiV1RndProductionDraftsByIdRejectReleaseApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndTechnologyTransfersRejectRndProductionDraftRequest: DomainEntitiesRndTechnologyTransfersRejectRndProductionDraftRequest;
};
export type PutApiV1RndProjectsByIdProductApiResponse = void;
export type PutApiV1RndProjectsByIdProductApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndProjectsLinkRndProjectProductRequest: DomainEntitiesRndProjectsLinkRndProjectProductRequest;
};
export type GetApiV1RndProjectsByIdDossierApiResponse =
  /** status 200 OK */ DomainEntitiesRndDocumentsRndDossierDto;
export type GetApiV1RndProjectsByIdDossierApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1RndStabilityChambersApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesRndStabilityStudiesRndStabilityChamberDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1RndStabilityChambersApiArg = {
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1RndStabilityChambersApiResponse =
  /** status 200 OK */ string;
export type PostApiV1RndStabilityChambersApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndStabilityStudiesCreateRndStabilityChamberRequest: DomainEntitiesRndStabilityStudiesCreateRndStabilityChamberRequest;
};
export type PutApiV1RndStabilityChambersByIdApiResponse = void;
export type PutApiV1RndStabilityChambersByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndStabilityStudiesCreateRndStabilityChamberRequest: DomainEntitiesRndStabilityStudiesCreateRndStabilityChamberRequest;
};
export type GetApiV1RndStabilityStudiesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesRndStabilityStudiesRndStabilityStudySummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1RndStabilityStudiesApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  projectId?: string;
  status?: DomainEntitiesRndStabilityStudiesRndStabilityStudyStatus;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1RndStabilityStudiesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1RndStabilityStudiesApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndStabilityStudiesCreateRndStabilityStudyRequest: DomainEntitiesRndStabilityStudiesCreateRndStabilityStudyRequest;
};
export type GetApiV1RndStabilityStudiesByIdApiResponse =
  /** status 200 OK */ DomainEntitiesRndStabilityStudiesRndStabilityStudyDto;
export type GetApiV1RndStabilityStudiesByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1RndStabilityStudiesByIdCloseApiResponse = void;
export type PostApiV1RndStabilityStudiesByIdCloseApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndStabilityStudiesCloseRndStabilityStudyRequest: DomainEntitiesRndStabilityStudiesCloseRndStabilityStudyRequest;
};
export type GetApiV1RndStabilityPullsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesRndStabilityStudiesRndStabilityPullPointDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1RndStabilityPullsApiArg = {
  page?: number;
  pageSize?: number;
  withinDays?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1RndStabilityPullsByIdPullApiResponse =
  /** status 200 OK */ string;
export type PostApiV1RndStabilityPullsByIdPullApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndStabilityStudiesPullRndStabilitySampleRequest: DomainEntitiesRndStabilityStudiesPullRndStabilitySampleRequest;
};
export type PostApiV1RndStabilityPullsByIdMissApiResponse = void;
export type PostApiV1RndStabilityPullsByIdMissApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndTrialBatchesRndTrialReasonRequest: DomainEntitiesRndTrialBatchesRndTrialReasonRequest;
};
export type GetApiV1RndTestRequestsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesRndTestRequestsRndTestRequestSummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1RndTestRequestsApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  status?: DomainEntitiesRndTestRequestsRndTestRequestStatus;
  openOnly?: boolean;
  projectId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1RndTestRequestsByIdApiResponse =
  /** status 200 OK */ DomainEntitiesRndTestRequestsRndTestRequestDto;
export type GetApiV1RndTestRequestsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1RndTestRequestsByIdCancelApiResponse = void;
export type PostApiV1RndTestRequestsByIdCancelApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndTrialBatchesRndTrialReasonRequest: DomainEntitiesRndTrialBatchesRndTrialReasonRequest;
};
export type PostApiV1RndTestRequestsByIdSampleApiResponse = void;
export type PostApiV1RndTestRequestsByIdSampleApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndTestRequestsCollectRndTestSampleRequest: DomainEntitiesRndTestRequestsCollectRndTestSampleRequest;
};
export type PostApiV1RndTestRequestsByIdReceiveApiResponse = void;
export type PostApiV1RndTestRequestsByIdReceiveApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndTestRequestsReceiveRndTestSampleRequest: DomainEntitiesRndTestRequestsReceiveRndTestSampleRequest;
};
export type PostApiV1RndTestRequestsByIdResultsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1RndTestRequestsByIdResultsApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndTestRequestsRecordRndTestResultRequest: DomainEntitiesRndTestRequestsRecordRndTestResultRequest;
};
export type PostApiV1RndTestRequestsByIdSubmitApiResponse = void;
export type PostApiV1RndTestRequestsByIdSubmitApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1RndTestRequestsByIdSendBackApiResponse = void;
export type PostApiV1RndTestRequestsByIdSendBackApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndTrialBatchesRndTrialReasonRequest: DomainEntitiesRndTrialBatchesRndTrialReasonRequest;
};
export type PostApiV1RndTestRequestsByIdDecideApiResponse = void;
export type PostApiV1RndTestRequestsByIdDecideApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndTestRequestsDecideRndTestRequest: DomainEntitiesRndTestRequestsDecideRndTestRequest;
};
export type GetApiV1RndTransfersApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesRndTechnologyTransfersRndTechnologyTransferSummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1RndTransfersApiArg = {
  page?: number;
  pageSize?: number;
  projectId?: string;
  status?: DomainEntitiesRndTechnologyTransfersRndTechnologyTransferStatus;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1RndTransfersApiResponse = /** status 200 OK */ string;
export type PostApiV1RndTransfersApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndTechnologyTransfersCreateRndTechnologyTransferRequest: DomainEntitiesRndTechnologyTransfersCreateRndTechnologyTransferRequest;
};
export type GetApiV1RndTransfersByIdApiResponse =
  /** status 200 OK */ DomainEntitiesRndTechnologyTransfersRndTechnologyTransferDto;
export type GetApiV1RndTransfersByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1RndTransfersByIdStartApiResponse = void;
export type PostApiV1RndTransfersByIdStartApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1RndTransfersByIdCompleteApiResponse = void;
export type PostApiV1RndTransfersByIdCompleteApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndDocumentsSignRndRequest: DomainEntitiesRndDocumentsSignRndRequest;
};
export type PostApiV1RndTransfersByIdCancelApiResponse = void;
export type PostApiV1RndTransfersByIdCancelApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndTrialBatchesRndTrialReasonRequest: DomainEntitiesRndTrialBatchesRndTrialReasonRequest;
};
export type GetApiV1RndTrialsByTrialIdApiResponse =
  /** status 200 OK */ DomainEntitiesRndTrialBatchesRndTrialRecordDto;
export type GetApiV1RndTrialsByTrialIdApiArg = {
  trialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1RndTrialsByTrialIdDepartmentApiResponse = void;
export type PutApiV1RndTrialsByTrialIdDepartmentApiArg = {
  trialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndTrialBatchesChangeRndTrialDepartmentRequest: DomainEntitiesRndTrialBatchesChangeRndTrialDepartmentRequest;
};
export type PutApiV1RndTrialsByTrialIdPlanApiResponse = void;
export type PutApiV1RndTrialsByTrialIdPlanApiArg = {
  trialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndTrialBatchesPlanRndTrialRequest: DomainEntitiesRndTrialBatchesPlanRndTrialRequest;
};
export type PostApiV1RndTrialsByTrialIdStartApiResponse = void;
export type PostApiV1RndTrialsByTrialIdStartApiArg = {
  trialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1RndTrialsByTrialIdStagesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1RndTrialsByTrialIdStagesApiArg = {
  trialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndTrialBatchesAddRndTrialStageRequest: DomainEntitiesRndTrialBatchesAddRndTrialStageRequest;
};
export type PostApiV1RndTrialsByTrialIdStagesAndStageIdStartApiResponse = void;
export type PostApiV1RndTrialsByTrialIdStagesAndStageIdStartApiArg = {
  trialId: string;
  stageId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1RndTrialsByTrialIdStagesAndStageIdCompleteApiResponse = void;
export type PostApiV1RndTrialsByTrialIdStagesAndStageIdCompleteApiArg = {
  trialId: string;
  stageId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndTrialBatchesCompleteRndTrialStageRequest: DomainEntitiesRndTrialBatchesCompleteRndTrialStageRequest;
};
export type PostApiV1RndTrialsByTrialIdStagesAndStageIdSkipApiResponse = void;
export type PostApiV1RndTrialsByTrialIdStagesAndStageIdSkipApiArg = {
  trialId: string;
  stageId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndTrialBatchesRndTrialReasonRequest: DomainEntitiesRndTrialBatchesRndTrialReasonRequest;
};
export type PostApiV1RndTrialsByTrialIdHoldApiResponse = void;
export type PostApiV1RndTrialsByTrialIdHoldApiArg = {
  trialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndTrialBatchesRndTrialReasonRequest: DomainEntitiesRndTrialBatchesRndTrialReasonRequest;
};
export type PostApiV1RndTrialsByTrialIdResumeApiResponse = void;
export type PostApiV1RndTrialsByTrialIdResumeApiArg = {
  trialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1RndTrialsByTrialIdEndApiResponse = void;
export type PostApiV1RndTrialsByTrialIdEndApiArg = {
  trialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndTrialBatchesEndRndTrialRequest: DomainEntitiesRndTrialBatchesEndRndTrialRequest;
};
export type PostApiV1RndTrialsByTrialIdAbortApiResponse = void;
export type PostApiV1RndTrialsByTrialIdAbortApiArg = {
  trialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndTrialBatchesAbortRndTrialRequest: DomainEntitiesRndTrialBatchesAbortRndTrialRequest;
};
export type PostApiV1RndTrialsByTrialIdReviewApiResponse = void;
export type PostApiV1RndTrialsByTrialIdReviewApiArg = {
  trialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndTrialBatchesReviewRndTrialRecordRequest: DomainEntitiesRndTrialBatchesReviewRndTrialRecordRequest;
};
export type PostApiV1RndTrialsByTrialIdTestRequestsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1RndTrialsByTrialIdTestRequestsApiArg = {
  trialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndTestRequestsCreateRndTestRequest: DomainEntitiesRndTestRequestsCreateRndTestRequest;
};
export type PutApiV1RndTrialsByTrialIdProcedureApiResponse = void;
export type PutApiV1RndTrialsByTrialIdProcedureApiArg = {
  trialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndTrialBatchesChooseRndTrialProcedureRequest: DomainEntitiesRndTrialBatchesChooseRndTrialProcedureRequest;
};
export type PostApiV1RndTrialsByTrialIdStagesAndStageIdEntriesApiResponse =
  /** status 200 OK */ string;
export type PostApiV1RndTrialsByTrialIdStagesAndStageIdEntriesApiArg = {
  trialId: string;
  stageId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndTrialBatchesRecordRndStageEntryRequest: DomainEntitiesRndTrialBatchesRecordRndStageEntryRequest;
};
export type PostApiV1RndTrialsByTrialIdStagesAndStageIdCheckApiResponse = void;
export type PostApiV1RndTrialsByTrialIdStagesAndStageIdCheckApiArg = {
  trialId: string;
  stageId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndDocumentsSignRndRequest: DomainEntitiesRndDocumentsSignRndRequest;
};
export type GetApiV1RndTrialsByTrialIdStockApiResponse =
  /** status 200 OK */ DomainEntitiesRndMaterialsRndTrialStockDto[];
export type GetApiV1RndTrialsByTrialIdStockApiArg = {
  trialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1RndTrialsByTrialIdRequisitionsApiResponse = void;
export type PostApiV1RndTrialsByTrialIdRequisitionsApiArg = {
  trialId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesRndMaterialsRequestRndMaterialsRequest: DomainEntitiesRndMaterialsRequestRndMaterialsRequest;
};
export type PostApiV1RndTrialsByTrialIdRequisitionsAndRequisitionIdCancelApiResponse = void;
export type PostApiV1RndTrialsByTrialIdRequisitionsAndRequisitionIdCancelApiArg =
  {
    trialId: string;
    requisitionId: string;
    /** The module this request falls under */
    module?: string;
    /** The sub module this request falls under */
    subModule?: string;
    domainEntitiesRndTrialBatchesRndTrialReasonRequest: DomainEntitiesRndTrialBatchesRndTrialReasonRequest;
  };
export type GetApiV1RndProjectsByRndProjectIdTrialBatchesDepartmentsApiResponse =
  /** status 200 OK */ DomainEntitiesRndTrialBatchesRndTrialDepartmentDto[];
export type GetApiV1RndProjectsByRndProjectIdTrialBatchesDepartmentsApiArg = {
  rndProjectId: string;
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
export type DomainEntitiesRndAnalyticalMethodsRndMethodRequirementRequest = {
  name: string;
  criterion: string;
  lower?: number | null;
  upper?: number | null;
  unit?: string | null;
};
export type DomainEntitiesRndAnalyticalMethodsCreateRndAnalyticalMethodRequest =
  {
    materialId?: string | null;
    productId?: string | null;
    methodName?: string | null;
    description?: string | null;
    validationProtocolFormId?: string | null;
    purpose?: string | null;
    technique?: string | null;
    requirements?:
      DomainEntitiesRndAnalyticalMethodsRndMethodRequirementRequest[] | null;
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
export type DomainEntitiesRndAnalyticalMethodsRndAnalyticalMethodStatus =
  0 | 1 | 2 | 3;
export type DomainEntitiesRndAnalyticalMethodsRndMethodResultDto = {
  id?: string;
  entryNumber?: number;
  value?: number | null;
  observation?: string | null;
  passed?: boolean;
  rawDataReference?: string | null;
  correctionReason?: string | null;
  recordedByName?: string | null;
  recordedAt?: string;
};
export type DomainEntitiesRndAnalyticalMethodsRndMethodRequirementDto = {
  id?: string;
  number?: number;
  name?: string | null;
  criterion?: string | null;
  lower?: number | null;
  upper?: number | null;
  unit?: string | null;
  results?: DomainEntitiesRndAnalyticalMethodsRndMethodResultDto[] | null;
};
export type DomainEntitiesRndAnalyticalMethodsRndAnalyticalMethodDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  rndProjectId?: string;
  material?: SharedCollectionItemDto;
  product?: SharedCollectionItemDto;
  methodName?: string | null;
  description?: string | null;
  status?: DomainEntitiesRndAnalyticalMethodsRndAnalyticalMethodStatus;
  validationProtocolFormId?: string | null;
  validatedAt?: string | null;
  validatedBy?: DomainEntitiesUsersUserDto;
  transferredStpId?: string | null;
  transferredAt?: string | null;
  transferredBy?: DomainEntitiesUsersUserDto;
  purpose?: string | null;
  technique?: string | null;
  requirements?:
    DomainEntitiesRndAnalyticalMethodsRndMethodRequirementDto[] | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesRndAnalyticalMethodsRndAnalyticalMethodDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesRndAnalyticalMethodsRndAnalyticalMethodDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesRndAnalyticalMethodsUpdateRndAnalyticalMethodStatusRequest =
  {
    status?: DomainEntitiesRndAnalyticalMethodsRndAnalyticalMethodStatus;
  };
export type DomainEntitiesRndAnalyticalMethodsTransferRndAnalyticalMethodRequest =
  {
    stpNumber: string;
    description?: string | null;
  };
export type DomainEntitiesRndFormulationsCreateRndFormulationItemRequest = {
  materialId?: string;
  materialTypeId?: string | null;
  grade?: string | null;
  casNumber?: string | null;
  order?: number;
  isSubstitutable?: boolean;
  baseQuantity?: number;
  baseUoMId?: string | null;
  percentage?: number | null;
  function?: string | null;
  overagePercent?: number | null;
  overageReason?: string | null;
  substituteMaterialIds?: string[] | null;
};
export type DomainEntitiesRndFormulationsCreateRndFormulationRequest = {
  changeReason?: string | null;
  items?: DomainEntitiesRndFormulationsCreateRndFormulationItemRequest[] | null;
};
export type DomainEntitiesRndFormulationsRndFormulationStatus = 0 | 1 | 2 | 3;
export type DomainEntitiesRndFormulationsRndFormulationItemDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  material?: SharedCollectionItemDto;
  materialType?: SharedCollectionItemDto;
  grade?: string | null;
  casNumber?: string | null;
  order?: number;
  isSubstitutable?: boolean;
  baseQuantity?: number;
  baseUoM?: SharedCollectionItemDto;
  percentage?: number | null;
  function?: string | null;
  overagePercent?: number | null;
  overageReason?: string | null;
  substituteMaterialIds?: string[] | null;
};
export type DomainEntitiesRndFormulationsRndFormulationDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  rndProjectId?: string;
  version?: number;
  status?: DomainEntitiesRndFormulationsRndFormulationStatus;
  supersedesId?: string | null;
  changeReason?: string | null;
  lockedAt?: string | null;
  items?: DomainEntitiesRndFormulationsRndFormulationItemDto[] | null;
  approved?: boolean;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesRndFormulationsRndFormulationDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesRndFormulationsRndFormulationDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesRndFormulationsUpdateRndFormulationStatusRequest = {
  status?: DomainEntitiesRndFormulationsRndFormulationStatus;
};
export type DomainEntitiesRndProjectsRndProjectStatus =
  0 | 1 | 2 | 3 | 4 | 5 | 6;
export type DomainEntitiesRndProjectsRndProjectPurpose = 0 | 1;
export type DomainEntitiesRndTechnologyTransfersRndDraftBomLineDto = {
  order?: number;
  materialId?: string;
  materialCode?: string | null;
  materialName?: string | null;
  grade?: string | null;
  baseQuantity?: number;
  prescribedQuantity?: number;
  unit?: string | null;
  isPackaging?: boolean;
};
export type DomainEntitiesRndProjectsRndProjectBaseline = {
  productCode?: string | null;
  productName?: string | null;
  genericName?: string | null;
  masterFormulaNumber?: string | null;
  billOfMaterialsVersion?: number | null;
  lines?: DomainEntitiesRndTechnologyTransfersRndDraftBomLineDto[] | null;
};
export type DomainEntitiesRndProjectsRndProjectDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  approvalRejectedAt?: string | null;
  code?: string | null;
  product?: SharedCollectionItemDto;
  title?: string | null;
  objective?: string | null;
  department?: SharedCollectionItemDto;
  requestedBy?: DomainEntitiesUsersUserDto;
  status?: DomainEntitiesRndProjectsRndProjectStatus;
  targetLaunchDate?: string | null;
  qtppFormId?: string | null;
  attachmentId?: string | null;
  approved?: boolean;
  purpose?: DomainEntitiesRndProjectsRndProjectPurpose;
  requestingDepartment?: SharedCollectionItemDto;
  baseline?: DomainEntitiesRndProjectsRndProjectBaseline;
  baselineAt?: string | null;
  statusBeforeHold?: DomainEntitiesRndProjectsRndProjectStatus;
  statusReason?: string | null;
};
export type DomainEntitiesRndFormulationsRndFormulationReviewDto = {
  formulation?: DomainEntitiesRndFormulationsRndFormulationDto;
  project?: DomainEntitiesRndProjectsRndProjectDto;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesRndFormulationsRndFormulationReviewDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesRndFormulationsRndFormulationReviewDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesRndProjectsCreateRndProjectRequest = {
  productId?: string | null;
  title?: string | null;
  objective?: string | null;
  targetLaunchDate?: string | null;
  qtppFormId?: string | null;
  attachmentId?: string | null;
  purpose?: DomainEntitiesRndProjectsRndProjectPurpose;
  requestingDepartmentId?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesRndProjectsRndProjectDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesRndProjectsRndProjectDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesRndProjectsUpdateRndProjectRequest = {
  productId?: string | null;
  title?: string | null;
  objective?: string | null;
  targetLaunchDate?: string | null;
  qtppFormId?: string | null;
  attachmentId?: string | null;
  purpose?: DomainEntitiesRndProjectsRndProjectPurpose;
  requestingDepartmentId?: string | null;
};
export type DomainEntitiesRndProjectsUpdateRndProjectStatusRequest = {
  status?: DomainEntitiesRndProjectsRndProjectStatus;
  comments?: string | null;
};
export type DomainEntitiesRndTrialBatchesRndTrialBatchScaleType = 0 | 1 | 2;
export type DomainEntitiesRndTrialBatchesRndTrialPurpose = 0 | 1 | 2;
export type DomainEntitiesRndTrialBatchesCreateRndTrialBatchRequest = {
  rndFormulationId?: string;
  scaleType?: DomainEntitiesRndTrialBatchesRndTrialBatchScaleType;
  batchSize?: number;
  batchSizeUoMId?: string | null;
  manufacturingDate?: string | null;
  performedById?: string | null;
  protocolFormId?: string | null;
  observations?: string | null;
  purpose?: DomainEntitiesRndTrialBatchesRndTrialPurpose;
  rndTechnologyTransferId?: string | null;
  departmentId?: string | null;
};
export type DomainEntitiesRndTrialBatchesRndTrialBatchStatus =
  0 | 1 | 2 | 3 | 4 | 5;
export type DomainEntitiesRndTrialBatchesRndTrialOutcome = 0 | 1 | 2 | 3;
export type DomainEntitiesRndTrialBatchesRndTrialBatchDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  rndProjectId?: string;
  rndFormulationId?: string;
  batchCode?: string | null;
  scaleType?: DomainEntitiesRndTrialBatchesRndTrialBatchScaleType;
  batchSize?: number;
  batchSizeUoM?: SharedCollectionItemDto;
  department?: SharedCollectionItemDto;
  manufacturingDate?: string | null;
  performedBy?: DomainEntitiesUsersUserDto;
  protocolFormId?: string | null;
  status?: DomainEntitiesRndTrialBatchesRndTrialBatchStatus;
  observations?: string | null;
  purpose?: DomainEntitiesRndTrialBatchesRndTrialPurpose;
  procedureId?: string | null;
  rndTechnologyTransferId?: string | null;
  developmentUseOnly?: boolean;
  outcome?: DomainEntitiesRndTrialBatchesRndTrialOutcome;
  startedAt?: string | null;
  endedAt?: string | null;
  recordReviewedAt?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesRndTrialBatchesRndTrialBatchDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesRndTrialBatchesRndTrialBatchDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesRndAnalyticalMethodsRecordRndMethodResultRequest = {
  value?: number | null;
  observation?: string | null;
  passed?: boolean | null;
  rawDataReference: string;
  correctionReason?: string | null;
};
export type DomainEntitiesRndAnalyticalMethodsValidateRndAnalyticalMethodRequest =
  {
    comment?: string | null;
    password: string;
  };
export type DomainEntitiesRndDeviationsRndDeviationSource =
  0 | 1 | 2 | 3 | 4 | 5;
export type DomainEntitiesRndDeviationsRndDeviationStatus = 0 | 1 | 2;
export type DomainEntitiesRndDeviationsRndDeviationSeverity = 0 | 1 | 2;
export type DomainEntitiesRndTrialBatchesRndPersonDto = {
  id?: string;
  name?: string | null;
};
export type DomainEntitiesRndDeviationsRndDeviationDto = {
  id?: string;
  rndProjectId?: string;
  projectCode?: string | null;
  rndTrialBatchId?: string | null;
  batchCode?: string | null;
  rndTrialStageId?: string | null;
  stageName?: string | null;
  rndStabilityStudyId?: string | null;
  rndTechnologyTransferId?: string | null;
  code?: string | null;
  source?: DomainEntitiesRndDeviationsRndDeviationSource;
  description?: string | null;
  status?: DomainEntitiesRndDeviationsRndDeviationStatus;
  severity?: DomainEntitiesRndDeviationsRndDeviationSeverity;
  raisedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  raisedAt?: string;
  rootCause?: string | null;
  impact?: string | null;
  correctiveAction?: string | null;
  limitsToDevelopment?: boolean;
  assessedAt?: string | null;
  assessedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  closedAt?: string | null;
  closedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  closureNote?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesRndDeviationsRndDeviationDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesRndDeviationsRndDeviationDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesRndDeviationsRaiseRndDeviationRequest = {
  rndProjectId: string;
  rndTrialBatchId?: string | null;
  rndTrialStageId?: string | null;
  rndStabilityStudyId?: string | null;
  rndTechnologyTransferId?: string | null;
  description: string;
};
export type DomainEntitiesRndDeviationsAssessRndDeviationRequest = {
  severity: DomainEntitiesRndDeviationsRndDeviationSeverity;
  rootCause: string;
  impact: string;
  correctiveAction: string;
  limitsToDevelopment?: boolean;
};
export type DomainEntitiesRndDeviationsCloseRndDeviationRequest = {
  closureNote: string;
  password: string;
};
export type DomainEntitiesRndDocumentsRndDocumentKind = 0 | 1 | 2 | 3 | 4 | 5;
export type DomainEntitiesRndDocumentsRndDocumentStatus = 0 | 1 | 2 | 3 | 4 | 5;
export type DomainEntitiesRndDocumentsRndDocumentSummaryDto = {
  id?: string;
  rndProjectId?: string;
  projectCode?: string | null;
  projectTitle?: string | null;
  kind?: DomainEntitiesRndDocumentsRndDocumentKind;
  code?: string | null;
  version?: number;
  title?: string | null;
  status?: DomainEntitiesRndDocumentsRndDocumentStatus;
  changeReason?: string | null;
  supersedesId?: string | null;
  rndFormulationId?: string | null;
  formulaVersion?: number | null;
  rndTechnologyTransferId?: string | null;
  lockedAt?: string | null;
  createdAt?: string;
  author?: DomainEntitiesRndTrialBatchesRndPersonDto;
  submittedAt?: string | null;
  submittedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  reviewedAt?: string | null;
  reviewedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  approvedAt?: string | null;
  approvedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesRndDocumentsRndDocumentSummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesRndDocumentsRndDocumentSummaryDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesRndDocumentsRndProfileElement =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export type DomainEntitiesRndDocumentsRndProfileItem = {
  element?: DomainEntitiesRndDocumentsRndProfileElement;
  target?: string | null;
  justification?: string | null;
};
export type DomainEntitiesRndDocumentsRndQualityAttribute = {
  key?: string | null;
  name?: string | null;
  target?: string | null;
  isCritical?: boolean;
  justification?: string | null;
};
export type DomainEntitiesRndDocumentsRndRiskSource = 0 | 1 | 2 | 3 | 4 | 5;
export type DomainEntitiesRndDocumentsRndRisk = {
  key?: string | null;
  source?: DomainEntitiesRndDocumentsRndRiskSource;
  materialId?: string | null;
  cause?: string | null;
  processStep?: string | null;
  attributeKeys?: string[] | null;
  effect?: string | null;
  severity?: number;
  probability?: number;
  detectability?: number;
  mitigation?: string | null;
  residualProbability?: number | null;
  residualDetectability?: number | null;
};
export type DomainEntitiesRndDocumentsRndControlType =
  0 | 1 | 2 | 3 | 4 | 5 | 6;
export type DomainEntitiesRndDocumentsRndControl = {
  type?: DomainEntitiesRndDocumentsRndControlType;
  name?: string | null;
  limit?: string | null;
  method?: string | null;
  attributeKeys?: string[] | null;
  justification?: string | null;
};
export type DomainEntitiesRndDocumentsRndProductDesignContent = {
  profile?: DomainEntitiesRndDocumentsRndProfileItem[] | null;
  attributes?: DomainEntitiesRndDocumentsRndQualityAttribute[] | null;
  risks?: DomainEntitiesRndDocumentsRndRisk[] | null;
  controls?: DomainEntitiesRndDocumentsRndControl[] | null;
};
export type DomainEntitiesRndDocumentsRndStageScope = 0 | 1 | 2;
export type DomainEntitiesRndDocumentsRndStageEquipment = {
  key?: string | null;
  name?: string | null;
  needsCalibration?: boolean;
};
export type DomainEntitiesRndDocumentsRndStageParameter = {
  key?: string | null;
  name?: string | null;
  unit?: string | null;
  lower?: number | null;
  target?: number | null;
  upper?: number | null;
  isCritical?: boolean;
  isText?: boolean;
};
export type DomainEntitiesRndDocumentsRndStageCalculation = {
  key?: string | null;
  name?: string | null;
  expression?: string | null;
  unit?: string | null;
  lower?: number | null;
  upper?: number | null;
};
export type DomainEntitiesRndDocumentsRndStageYield = {
  theoretical?: number;
  unit?: string | null;
  lowerPercent?: number;
  upperPercent?: number;
};
export type DomainEntitiesRndTestRequestsRndTestLimitType = 0 | 1 | 2 | 3 | 4;
export type DomainEntitiesRndTestRequestsCreateRndTestRequestTest = {
  name: string;
  rndAnalyticalMethodId?: string | null;
  method?: string | null;
  limitType?: DomainEntitiesRndTestRequestsRndTestLimitType;
  lowerLimit?: number | null;
  upperLimit?: number | null;
  requirement?: string | null;
  unit?: string | null;
};
export type DomainEntitiesRndDocumentsRndProcedureStage = {
  name?: string | null;
  scope?: DomainEntitiesRndDocumentsRndStageScope;
  area?: string | null;
  instructions?: string | null;
  needsLineClearance?: boolean;
  needsSecondCheck?: boolean;
  needsRelease?: boolean;
  maxWaitHours?: number | null;
  samplingInstructions?: string | null;
  equipment?: DomainEntitiesRndDocumentsRndStageEquipment[] | null;
  parameters?: DomainEntitiesRndDocumentsRndStageParameter[] | null;
  calculations?: DomainEntitiesRndDocumentsRndStageCalculation[] | null;
  yield?: DomainEntitiesRndDocumentsRndStageYield;
  tests?: DomainEntitiesRndTestRequestsCreateRndTestRequestTest[] | null;
};
export type DomainEntitiesRndDocumentsRndProcedureContent = {
  scope?: string | null;
  safety?: string | null;
  batchSize?: number | null;
  batchSizeUnit?: string | null;
  stages?: DomainEntitiesRndDocumentsRndProcedureStage[] | null;
};
export type DomainEntitiesRndDocumentsRndStabilityPurpose = 0 | 1 | 2;
export type DomainEntitiesRndDocumentsRndStabilityConditionType =
  0 | 1 | 2 | 3 | 4 | 5;
export type DomainEntitiesRndDocumentsRndStabilityConditionPlan = {
  key?: string | null;
  type?: DomainEntitiesRndDocumentsRndStabilityConditionType;
  temperature?: number;
  humidity?: number | null;
  months?: number[] | null;
  windowDays?: number;
};
export type DomainEntitiesRndDocumentsRndStabilityTestPlan = {
  key?: string | null;
  test?: DomainEntitiesRndTestRequestsCreateRndTestRequestTest;
  significantChangePercent?: number | null;
};
export type DomainEntitiesRndDocumentsRndStabilityProtocolContent = {
  purpose?: DomainEntitiesRndDocumentsRndStabilityPurpose;
  objective?: string | null;
  containerClosure?: string | null;
  productionBatchSize?: number | null;
  proposedShelfLifeMonths?: number | null;
  storageStatement?: string | null;
  conditions?: DomainEntitiesRndDocumentsRndStabilityConditionPlan[] | null;
  tests?: DomainEntitiesRndDocumentsRndStabilityTestPlan[] | null;
  justification?: string | null;
};
export type DomainEntitiesRndDocumentsRndTransferArea =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type DomainEntitiesRndDocumentsRndRiskLevel = 0 | 1 | 2;
export type DomainEntitiesRndDocumentsRndUnitRole = 0 | 1 | 2 | 3 | 4 | 5;
export type DomainEntitiesRndDocumentsRndTransferGap = {
  area?: DomainEntitiesRndDocumentsRndTransferArea;
  finding?: string | null;
  risk?: DomainEntitiesRndDocumentsRndRiskLevel;
  action?: string | null;
  owner?: DomainEntitiesRndDocumentsRndUnitRole;
  evidence?: string | null;
};
export type DomainEntitiesRndDocumentsRndTransferComparison = {
  item?: string | null;
  sending?: string | null;
  receiving?: string | null;
  isEquivalent?: boolean;
  justification?: string | null;
};
export type DomainEntitiesRndDocumentsRndTransferResponsibility = {
  unit?: DomainEntitiesRndDocumentsRndUnitRole;
  responsibility?: string | null;
};
export type DomainEntitiesRndDocumentsRndTransferCriterion = {
  key?: string | null;
  name?: string | null;
  requirement?: string | null;
};
export type DomainEntitiesRndDocumentsRndTransferProtocolContent = {
  objective?: string | null;
  scope?: string | null;
  sendingUnit?: string | null;
  receivingUnit?: string | null;
  gaps?: DomainEntitiesRndDocumentsRndTransferGap[] | null;
  comparisons?: DomainEntitiesRndDocumentsRndTransferComparison[] | null;
  responsibilities?:
    DomainEntitiesRndDocumentsRndTransferResponsibility[] | null;
  criteria?: DomainEntitiesRndDocumentsRndTransferCriterion[] | null;
  batchesRequired?: number;
  analyticalTransfer?: string | null;
  training?: string | null;
};
export type DomainEntitiesRndDocumentsRndTransferCriterionResult = {
  key?: string | null;
  result?: string | null;
  met?: boolean;
  evidence?: string | null;
};
export type DomainEntitiesRndDocumentsRndTransferReportContent = {
  summary?: string | null;
  results?: DomainEntitiesRndDocumentsRndTransferCriterionResult[] | null;
  deviationSummary?: string | null;
  isComplete?: boolean;
  conclusion?: string | null;
};
export type DomainEntitiesRndDocumentsRndDevelopmentReportContent = {
  activeIngredient?: string | null;
  excipients?: string | null;
  formulationDevelopment?: string | null;
  overages?: string | null;
  physicochemicalAndBiological?: string | null;
  processDevelopment?: string | null;
  containerClosure?: string | null;
  microbiological?: string | null;
  compatibility?: string | null;
  recordJson?: string | null;
};
export type DomainEntitiesRndDocumentsRndDocumentContent = {
  productDesign?: DomainEntitiesRndDocumentsRndProductDesignContent;
  procedure?: DomainEntitiesRndDocumentsRndProcedureContent;
  stabilityProtocol?: DomainEntitiesRndDocumentsRndStabilityProtocolContent;
  transferProtocol?: DomainEntitiesRndDocumentsRndTransferProtocolContent;
  transferReport?: DomainEntitiesRndDocumentsRndTransferReportContent;
  developmentReport?: DomainEntitiesRndDocumentsRndDevelopmentReportContent;
};
export type DomainEntitiesRndDocumentsCreateRndDocumentRequest = {
  rndProjectId: string;
  kind?: DomainEntitiesRndDocumentsRndDocumentKind;
  title: string;
  rndFormulationId?: string | null;
  rndTechnologyTransferId?: string | null;
  content: DomainEntitiesRndDocumentsRndDocumentContent;
};
export type DomainEntitiesRndTrialBatchesRndSignatureMeaning =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16;
export type DomainEntitiesRndTrialBatchesRndSignatureDto = {
  id?: string;
  rndTestRequestId?: string | null;
  meaning?: DomainEntitiesRndTrialBatchesRndSignatureMeaning;
  signerName?: string | null;
  signature?: string | null;
  signedAt?: string;
};
export type DomainEntitiesRndTrialBatchesRndAction =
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
  | 24
  | 25
  | 26
  | 27
  | 28
  | 29
  | 30
  | 31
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
  | 43
  | 44
  | 45
  | 46
  | 47
  | 48
  | 49
  | 50
  | 51
  | 52
  | 53
  | 54
  | 55
  | 56
  | 57
  | 58
  | 59
  | 60;
export type DomainEntitiesRndTrialBatchesRndEventDto = {
  id?: string;
  rndTrialStageId?: string | null;
  rndTestRequestId?: string | null;
  action?: DomainEntitiesRndTrialBatchesRndAction;
  detail?: string | null;
  reason?: string | null;
  actorName?: string | null;
  occurredAt?: string;
};
export type DomainEntitiesReviewsDocumentSignerRole = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type DomainEntitiesReviewsDocumentSignerDto = {
  role?: DomainEntitiesReviewsDocumentSignerRole;
  name?: string | null;
  signature?: string | null;
  signedAt?: string | null;
};
export type DomainEntitiesRndDocumentsRndDocumentDto = {
  id?: string;
  rndProjectId?: string;
  projectCode?: string | null;
  projectTitle?: string | null;
  kind?: DomainEntitiesRndDocumentsRndDocumentKind;
  code?: string | null;
  version?: number;
  title?: string | null;
  status?: DomainEntitiesRndDocumentsRndDocumentStatus;
  changeReason?: string | null;
  supersedesId?: string | null;
  rndFormulationId?: string | null;
  formulaVersion?: number | null;
  rndTechnologyTransferId?: string | null;
  lockedAt?: string | null;
  createdAt?: string;
  author?: DomainEntitiesRndTrialBatchesRndPersonDto;
  submittedAt?: string | null;
  submittedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  reviewedAt?: string | null;
  reviewedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  approvedAt?: string | null;
  approvedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  content?: DomainEntitiesRndDocumentsRndDocumentContent;
  contentHash?: string | null;
  versions?: DomainEntitiesRndDocumentsRndDocumentSummaryDto[] | null;
  signatures?: DomainEntitiesRndTrialBatchesRndSignatureDto[] | null;
  events?: DomainEntitiesRndTrialBatchesRndEventDto[] | null;
  signers?: DomainEntitiesReviewsDocumentSignerDto[] | null;
};
export type DomainEntitiesRndDocumentsSaveRndDocumentRequest = {
  title: string;
  rndFormulationId?: string | null;
  content: DomainEntitiesRndDocumentsRndDocumentContent;
  loadedHash: string;
};
export type DomainEntitiesRndTrialBatchesRndTrialReasonRequest = {
  reason: string;
};
export type DomainEntitiesRndDocumentsSignRndRequest = {
  comment?: string | null;
  password: string;
};
export type DomainEntitiesRndMaterialsWeighRndMaterialRequest = {
  gross?: number;
  tare?: number;
  balance?: string | null;
  calibrationValidUntil?: string | null;
  correctsId?: string | null;
  correctionReason?: string | null;
};
export type DomainEntitiesRndMaterialsReconcileRndMaterialRequest = {
  returnedQuantity?: number;
  destroyedQuantity?: number;
  note?: string | null;
};
export type DomainEntitiesRndTechnologyTransfersRndProductionDraftKind = 0 | 1;
export type DomainEntitiesRndTechnologyTransfersRndProductionDraftStatus =
  0 | 1 | 2 | 3 | 4;
export type DomainEntitiesRndTechnologyTransfersRndProductionDraftSummaryDto = {
  id?: string;
  rndTechnologyTransferId?: string;
  transferCode?: string | null;
  projectTitle?: string | null;
  productId?: string;
  productName?: string | null;
  productCode?: string | null;
  kind?: DomainEntitiesRndTechnologyTransfersRndProductionDraftKind;
  status?: DomainEntitiesRndTechnologyTransfersRndProductionDraftStatus;
  createdAt?: string;
  productionApprovedAt?: string | null;
  productionApprovedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  qualityApprovedAt?: string | null;
  qualityApprovedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  rejectedAt?: string | null;
  rejectedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  rejectReason?: string | null;
  billOfMaterialId?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesRndTechnologyTransfersRndProductionDraftSummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?:
      DomainEntitiesRndTechnologyTransfersRndProductionDraftSummaryDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesRndTechnologyTransfersRndProductionDraftDto = {
  id?: string;
  rndTechnologyTransferId?: string;
  transferCode?: string | null;
  projectTitle?: string | null;
  productId?: string;
  productName?: string | null;
  productCode?: string | null;
  kind?: DomainEntitiesRndTechnologyTransfersRndProductionDraftKind;
  status?: DomainEntitiesRndTechnologyTransfersRndProductionDraftStatus;
  createdAt?: string;
  productionApprovedAt?: string | null;
  productionApprovedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  qualityApprovedAt?: string | null;
  qualityApprovedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  rejectedAt?: string | null;
  rejectedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  rejectReason?: string | null;
  billOfMaterialId?: string | null;
  billOfMaterials?:
    DomainEntitiesRndTechnologyTransfersRndDraftBomLineDto[] | null;
  currentBillOfMaterials?:
    DomainEntitiesRndTechnologyTransfersRndDraftBomLineDto[] | null;
  procedure?: DomainEntitiesRndDocumentsRndProcedureContent;
  signatures?: DomainEntitiesRndTrialBatchesRndSignatureDto[] | null;
};
export type DomainEntitiesRndTechnologyTransfersRejectRndProductionDraftRequest =
  {
    reason: string;
    password: string;
  };
export type DomainEntitiesRndProjectsLinkRndProjectProductRequest = {
  productId: string;
};
export type DomainEntitiesRndTrialBatchesRndTrialFormulaLineDto = {
  id?: string;
  order?: number;
  materialId?: string;
  materialCode?: string | null;
  materialName?: string | null;
  materialType?: string | null;
  grade?: string | null;
  baseQuantity?: number;
  prescribedQuantity?: number | null;
  prescribedUnit?: string | null;
  unit?: string | null;
  percentage?: number | null;
  function?: string | null;
  overagePercent?: number | null;
  overageReason?: string | null;
};
export type DomainEntitiesRndDocumentsRndDossierFormulaDto = {
  id?: string;
  version?: number;
  status?: DomainEntitiesRndFormulationsRndFormulationStatus;
  changeReason?: string | null;
  lines?: DomainEntitiesRndTrialBatchesRndTrialFormulaLineDto[] | null;
};
export type DomainEntitiesRndTestRequestsRndTestRequestStatus =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export type DomainEntitiesRndDocumentsRndDossierResultDto = {
  testRequestCode?: string | null;
  arNumber?: string | null;
  stage?: string | null;
  decision?: DomainEntitiesRndTestRequestsRndTestRequestStatus;
  test?: string | null;
  requirement?: string | null;
  result?: string | null;
  passed?: boolean | null;
};
export type DomainEntitiesRndDocumentsRndDossierTrialDto = {
  id?: string;
  batchCode?: string | null;
  scaleType?: DomainEntitiesRndTrialBatchesRndTrialBatchScaleType;
  purpose?: DomainEntitiesRndTrialBatchesRndTrialPurpose;
  status?: DomainEntitiesRndTrialBatchesRndTrialBatchStatus;
  outcome?: DomainEntitiesRndTrialBatchesRndTrialOutcome;
  developmentUseOnly?: boolean;
  recordReviewedAt?: string | null;
  formulaVersion?: number;
  procedure?: string | null;
  batchSize?: number;
  batchSizeUnit?: string | null;
  yieldPercent?: number | null;
  conclusion?: string | null;
  startedAt?: string | null;
  endedAt?: string | null;
  results?: DomainEntitiesRndDocumentsRndDossierResultDto[] | null;
};
export type DomainEntitiesRndDocumentsRndDossierRangeDto = {
  stage?: string | null;
  parameter?: string | null;
  unit?: string | null;
  lowest?: number;
  highest?: number;
  batches?: number;
};
export type DomainEntitiesRndDocumentsRndDossierMethodDto = {
  name?: string | null;
  purpose?: string | null;
  technique?: string | null;
  status?: DomainEntitiesRndAnalyticalMethodsRndAnalyticalMethodStatus;
  validatedAt?: string | null;
  validatedBy?: string | null;
};
export type DomainEntitiesRndStabilityStudiesRndStabilityStudyStatus =
  0 | 1 | 2;
export type DomainEntitiesRndStabilityStudiesRndStabilityPointDto = {
  months?: number;
  value?: number | null;
  observation?: string | null;
  passed?: boolean | null;
  changePercent?: number | null;
};
export type DomainEntitiesRndStabilityStudiesRndStabilityTrendDto = {
  slopePerMonth?: number;
  intercept?: number;
  supportedMonths?: number | null;
};
export type DomainEntitiesRndStabilityStudiesRndStabilitySeriesDto = {
  conditionKey?: string | null;
  testKey?: string | null;
  testName?: string | null;
  unit?: string | null;
  lowerLimit?: number | null;
  upperLimit?: number | null;
  points?: DomainEntitiesRndStabilityStudiesRndStabilityPointDto[] | null;
  significantChange?: boolean;
  significantChangeReason?: string | null;
  trend?: DomainEntitiesRndStabilityStudiesRndStabilityTrendDto;
};
export type DomainEntitiesRndDocumentsRndDossierStudyDto = {
  id?: string;
  rndProjectId?: string;
  rndTrialBatchId?: string;
  batchCode?: string | null;
  code?: string | null;
  protocolId?: string;
  protocolTitle?: string | null;
  protocolVersion?: number;
  purpose?: DomainEntitiesRndDocumentsRndStabilityPurpose;
  startDate?: string;
  status?: DomainEntitiesRndStabilityStudiesRndStabilityStudyStatus;
  pullsPlanned?: number;
  pullsTaken?: number;
  nextPullDue?: string | null;
  conclusion?: string | null;
  concludedShelfLifeMonths?: number | null;
  series?: DomainEntitiesRndStabilityStudiesRndStabilitySeriesDto[] | null;
};
export type DomainEntitiesRndTechnologyTransfersRndTechnologyTransferStatus =
  0 | 1 | 2 | 3;
export type DomainEntitiesRndTechnologyTransfersRndTechnologyTransferSummaryDto =
  {
    id?: string;
    rndProjectId?: string;
    code?: string | null;
    status?: DomainEntitiesRndTechnologyTransfersRndTechnologyTransferStatus;
    rndFormulationId?: string;
    formulaVersion?: number;
    procedureId?: string;
    procedureTitle?: string | null;
    procedureVersion?: number;
    createdAt?: string;
    executionStartedAt?: string | null;
    executionStartedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
    completedAt?: string | null;
    completedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
    cancelReason?: string | null;
  };
export type DomainEntitiesRndDocumentsRndDossierDto = {
  rndProjectId?: string;
  projectCode?: string | null;
  projectTitle?: string | null;
  objective?: string | null;
  productName?: string | null;
  productCode?: string | null;
  purpose?: DomainEntitiesRndProjectsRndProjectPurpose;
  status?: DomainEntitiesRndProjectsRndProjectStatus;
  compiledAt?: string;
  missing?: string[] | null;
  baseline?: DomainEntitiesRndProjectsRndProjectBaseline;
  designDocument?: DomainEntitiesRndDocumentsRndDocumentSummaryDto;
  design?: DomainEntitiesRndDocumentsRndProductDesignContent;
  reportDocument?: DomainEntitiesRndDocumentsRndDocumentSummaryDto;
  report?: DomainEntitiesRndDocumentsRndDevelopmentReportContent;
  formulas?: DomainEntitiesRndDocumentsRndDossierFormulaDto[] | null;
  procedures?: DomainEntitiesRndDocumentsRndDocumentSummaryDto[] | null;
  trials?: DomainEntitiesRndDocumentsRndDossierTrialDto[] | null;
  parameterRanges?: DomainEntitiesRndDocumentsRndDossierRangeDto[] | null;
  methods?: DomainEntitiesRndDocumentsRndDossierMethodDto[] | null;
  studies?: DomainEntitiesRndDocumentsRndDossierStudyDto[] | null;
  transfers?:
    | DomainEntitiesRndTechnologyTransfersRndTechnologyTransferSummaryDto[]
    | null;
  deviations?: DomainEntitiesRndDeviationsRndDeviationDto[] | null;
};
export type DomainEntitiesRndStabilityStudiesRndStabilityChamberDto = {
  id?: string;
  createdBy?: DomainEntitiesUsersUserDto;
  createdAt?: string;
  code?: string | null;
  name?: string | null;
  conditionType?: string | null;
  targetTemperature?: number;
  targetHumidity?: number | null;
  calibrationDueDate?: string | null;
  lastCalibratedAt?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesRndStabilityStudiesRndStabilityChamberDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesRndStabilityStudiesRndStabilityChamberDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesRndStabilityStudiesCreateRndStabilityChamberRequest =
  {
    code?: string | null;
    name?: string | null;
    conditionType?: string | null;
    targetTemperature?: number;
    targetHumidity?: number | null;
    calibrationDueDate?: string | null;
    lastCalibratedAt?: string | null;
  };
export type DomainEntitiesRndStabilityStudiesRndStabilityStudySummaryDto = {
  id?: string;
  rndProjectId?: string;
  rndTrialBatchId?: string;
  batchCode?: string | null;
  code?: string | null;
  protocolId?: string;
  protocolTitle?: string | null;
  protocolVersion?: number;
  purpose?: DomainEntitiesRndDocumentsRndStabilityPurpose;
  startDate?: string;
  status?: DomainEntitiesRndStabilityStudiesRndStabilityStudyStatus;
  pullsPlanned?: number;
  pullsTaken?: number;
  nextPullDue?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesRndStabilityStudiesRndStabilityStudySummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?:
      DomainEntitiesRndStabilityStudiesRndStabilityStudySummaryDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesRndStabilityStudiesRndStabilityChamberChoice = {
  conditionKey: string;
  rndStabilityChamberId?: string;
};
export type DomainEntitiesRndStabilityStudiesCreateRndStabilityStudyRequest = {
  rndTrialBatchId: string;
  protocolId: string;
  startDate?: string;
  chambers: DomainEntitiesRndStabilityStudiesRndStabilityChamberChoice[];
};
export type DomainEntitiesRndStabilityStudiesRndStabilityPullPointDto = {
  id?: string;
  rndStabilityStudyId?: string;
  studyCode?: string | null;
  batchCode?: string | null;
  conditionKey?: string | null;
  chamberId?: string;
  chamberName?: string | null;
  timePointMonths?: number;
  dueDate?: string;
  windowDays?: number;
  pulledAt?: string | null;
  pulledBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  rndTestRequestId?: string | null;
  testRequestCode?: string | null;
  testRequestStatus?: DomainEntitiesRndTestRequestsRndTestRequestStatus;
  missedReason?: string | null;
};
export type DomainEntitiesRndStabilityStudiesRndStabilityStudyDto = {
  id?: string;
  rndProjectId?: string;
  rndTrialBatchId?: string;
  batchCode?: string | null;
  code?: string | null;
  protocolId?: string;
  protocolTitle?: string | null;
  protocolVersion?: number;
  purpose?: DomainEntitiesRndDocumentsRndStabilityPurpose;
  startDate?: string;
  status?: DomainEntitiesRndStabilityStudiesRndStabilityStudyStatus;
  pullsPlanned?: number;
  pullsTaken?: number;
  nextPullDue?: string | null;
  protocol?: DomainEntitiesRndDocumentsRndStabilityProtocolContent;
  conclusion?: string | null;
  concludedShelfLifeMonths?: number | null;
  closedAt?: string | null;
  closedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  pullPoints?:
    DomainEntitiesRndStabilityStudiesRndStabilityPullPointDto[] | null;
  series?: DomainEntitiesRndStabilityStudiesRndStabilitySeriesDto[] | null;
  warnings?: string[] | null;
  signatures?: DomainEntitiesRndTrialBatchesRndSignatureDto[] | null;
  events?: DomainEntitiesRndTrialBatchesRndEventDto[] | null;
};
export type DomainEntitiesRndStabilityStudiesCloseRndStabilityStudyRequest = {
  isComplete?: boolean;
  conclusion: string;
  shelfLifeMonths?: number | null;
  password: string;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesRndStabilityStudiesRndStabilityPullPointDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesRndStabilityStudiesRndStabilityPullPointDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesRndStabilityStudiesPullRndStabilitySampleRequest = {
  quantity?: number;
  uoMId?: string;
  containers?: number;
  note?: string | null;
};
export type DomainEntitiesRndTestRequestsRndSampleType = 0 | 1 | 2 | 3 | 4;
export type DomainEntitiesRndTestRequestsRndTestRequestSummaryDto = {
  id?: string;
  code?: string | null;
  arNumber?: string | null;
  rndProjectId?: string;
  projectTitle?: string | null;
  rndTrialBatchId?: string;
  batchCode?: string | null;
  scaleType?: DomainEntitiesRndTrialBatchesRndTrialBatchScaleType;
  rndTrialStageId?: string | null;
  rndStabilityStudyId?: string | null;
  studyCode?: string | null;
  stageName?: string | null;
  sampleType?: DomainEntitiesRndTestRequestsRndSampleType;
  holdsTrial?: boolean;
  status?: DomainEntitiesRndTestRequestsRndTestRequestStatus;
  testCount?: number;
  requestedAt?: string;
  requestedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  decidedAt?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesRndTestRequestsRndTestRequestSummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesRndTestRequestsRndTestRequestSummaryDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesRndTestRequestsRndTestResultDto = {
  id?: string;
  entryNumber?: number;
  value?: number | null;
  observation?: string | null;
  passed?: boolean | null;
  instrument?: string | null;
  rawDataReference?: string | null;
  analysedAt?: string;
  correctsResultId?: string | null;
  correctionReason?: string | null;
  recordedByName?: string | null;
  recordedAt?: string;
};
export type DomainEntitiesRndTestRequestsRndTestRequestTestDto = {
  id?: string;
  number?: number;
  name?: string | null;
  rndAnalyticalMethodId?: string | null;
  method?: string | null;
  limitType?: DomainEntitiesRndTestRequestsRndTestLimitType;
  lowerLimit?: number | null;
  upperLimit?: number | null;
  requirement?: string | null;
  unit?: string | null;
  results?: DomainEntitiesRndTestRequestsRndTestResultDto[] | null;
};
export type DomainEntitiesRndTestRequestsRndTestRequestDto = {
  id?: string;
  code?: string | null;
  arNumber?: string | null;
  rndProjectId?: string;
  projectTitle?: string | null;
  rndTrialBatchId?: string;
  batchCode?: string | null;
  scaleType?: DomainEntitiesRndTrialBatchesRndTrialBatchScaleType;
  rndTrialStageId?: string | null;
  rndStabilityStudyId?: string | null;
  studyCode?: string | null;
  stageName?: string | null;
  sampleType?: DomainEntitiesRndTestRequestsRndSampleType;
  holdsTrial?: boolean;
  status?: DomainEntitiesRndTestRequestsRndTestRequestStatus;
  testCount?: number;
  requestedAt?: string;
  requestedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  decidedAt?: string | null;
  purpose?: string | null;
  sampleQuantity?: number | null;
  sampleUnit?: string | null;
  containersSampled?: number | null;
  samplingNote?: string | null;
  sampledAt?: string | null;
  sampledBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  receivedAt?: string | null;
  receivedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  submittedAt?: string | null;
  submittedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  decidedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  decisionNote?: string | null;
  tests?: DomainEntitiesRndTestRequestsRndTestRequestTestDto[] | null;
  signatures?: DomainEntitiesRndTrialBatchesRndSignatureDto[] | null;
  events?: DomainEntitiesRndTrialBatchesRndEventDto[] | null;
};
export type DomainEntitiesRndTestRequestsCollectRndTestSampleRequest = {
  sampleQuantity?: number;
  sampleUoMId?: string;
  containersSampled?: number;
  samplingNote?: string | null;
};
export type DomainEntitiesRndTestRequestsReceiveRndTestSampleRequest = {
  arNumber: string;
};
export type DomainEntitiesRndTestRequestsRecordRndTestResultRequest = {
  testId?: string;
  value?: number | null;
  observation?: string | null;
  meetsRequirement?: boolean | null;
  instrument?: string | null;
  rawDataReference: string;
  analysedAt?: string;
  correctsResultId?: string | null;
  correctionReason?: string | null;
};
export type DomainEntitiesRndTestRequestsRndTestDecision = 0 | 1 | 2;
export type DomainEntitiesRndTestRequestsDecideRndTestRequest = {
  decision: DomainEntitiesRndTestRequestsRndTestDecision;
  note?: string | null;
  password: string;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesRndTechnologyTransfersRndTechnologyTransferSummaryDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?:
      | DomainEntitiesRndTechnologyTransfersRndTechnologyTransferSummaryDto[]
      | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesRndTechnologyTransfersCreateRndTechnologyTransferRequest =
  {
    rndFormulationId: string;
    procedureId: string;
  };
export type DomainEntitiesRndTrialBatchesRndTrialSummaryDto = {
  id?: string;
  batchCode?: string | null;
  scaleType?: DomainEntitiesRndTrialBatchesRndTrialBatchScaleType;
  purpose?: DomainEntitiesRndTrialBatchesRndTrialPurpose;
  status?: DomainEntitiesRndTrialBatchesRndTrialBatchStatus;
  outcome?: DomainEntitiesRndTrialBatchesRndTrialOutcome;
  developmentUseOnly?: boolean;
  recordReviewedAt?: string | null;
};
export type DomainEntitiesRndTechnologyTransfersRndTechnologyTransferDto = {
  id?: string;
  rndProjectId?: string;
  code?: string | null;
  status?: DomainEntitiesRndTechnologyTransfersRndTechnologyTransferStatus;
  rndFormulationId?: string;
  formulaVersion?: number;
  procedureId?: string;
  procedureTitle?: string | null;
  procedureVersion?: number;
  createdAt?: string;
  executionStartedAt?: string | null;
  executionStartedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  completedAt?: string | null;
  completedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  cancelReason?: string | null;
  documents?: DomainEntitiesRndDocumentsRndDocumentSummaryDto[] | null;
  trials?: DomainEntitiesRndTrialBatchesRndTrialSummaryDto[] | null;
  drafts?:
    DomainEntitiesRndTechnologyTransfersRndProductionDraftSummaryDto[] | null;
  outstanding?: string[] | null;
  signatures?: DomainEntitiesRndTrialBatchesRndSignatureDto[] | null;
  events?: DomainEntitiesRndTrialBatchesRndEventDto[] | null;
};
export type DomainEntitiesRndTrialBatchesRndProductDisposition =
  0 | 1 | 2 | 3 | 4 | 5;
export type DomainEntitiesMaterialsMaterialKind = 0 | 1;
export type DomainEntitiesRndMaterialsRndMaterialLotStatus = 0 | 1 | 2 | 3 | 4;
export type DomainEntitiesRndMaterialsRndWeighingDto = {
  id?: string;
  gross?: number;
  tare?: number;
  net?: number;
  balance?: string | null;
  calibrationValidUntil?: string | null;
  correctsId?: string | null;
  correctionReason?: string | null;
  isCorrected?: boolean;
  weighedByName?: string | null;
  weighedAt?: string;
  checkedByName?: string | null;
  checkedAt?: string | null;
};
export type DomainEntitiesRndMaterialsRndMaterialLotDto = {
  id?: string;
  rndTrialBatchId?: string;
  batchCode?: string | null;
  requisitionId?: string;
  requisitionCode?: string | null;
  requisitionApproved?: boolean;
  materialId?: string;
  kind?: DomainEntitiesMaterialsMaterialKind;
  materialName?: string | null;
  materialCode?: string | null;
  lotNumber?: string | null;
  warehouseName?: string | null;
  unit?: string | null;
  usableUntil?: string | null;
  quantity?: number;
  status?: DomainEntitiesRndMaterialsRndMaterialLotStatus;
  requestedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  requestedAt?: string;
  issuedAt?: string | null;
  issuedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  refusalReason?: string | null;
  weighed?: number;
  returnedQuantity?: number | null;
  destroyedQuantity?: number | null;
  variance?: number | null;
  reconciliationNote?: string | null;
  reconciledAt?: string | null;
  reconciledBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  weighings?: DomainEntitiesRndMaterialsRndWeighingDto[] | null;
};
export type DomainEntitiesRndTrialBatchesRndTrialStageStatus =
  0 | 1 | 2 | 3 | 4 | 5;
export type DomainEntitiesRndTrialBatchesRndStageEntryKind =
  0 | 1 | 2 | 3 | 4 | 5 | 6;
export type DomainEntitiesRndTrialBatchesRndStageEntryDto = {
  id?: string;
  number?: number;
  kind?: DomainEntitiesRndTrialBatchesRndStageEntryKind;
  key?: string | null;
  name?: string | null;
  value?: number | null;
  unit?: string | null;
  text?: string | null;
  validUntil?: string | null;
  withinLimits?: boolean | null;
  correctsId?: string | null;
  isCorrected?: boolean;
  correctionReason?: string | null;
  recordedByName?: string | null;
  recordedAt?: string;
};
export type DomainEntitiesRndTrialBatchesRndTrialStageDto = {
  id?: string;
  number?: number;
  name?: string | null;
  instructions?: string | null;
  needsRelease?: boolean;
  status?: DomainEntitiesRndTrialBatchesRndTrialStageStatus;
  addedReason?: string | null;
  repeatsStageId?: string | null;
  startedAt?: string | null;
  startedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  finishedAt?: string | null;
  finishedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  notes?: string | null;
  skipReason?: string | null;
  definition?: DomainEntitiesRndDocumentsRndProcedureStage;
  entries?: DomainEntitiesRndTrialBatchesRndStageEntryDto[] | null;
  outstanding?: string[] | null;
};
export type DomainEntitiesRndTrialBatchesRndTrialRecordDto = {
  id?: string;
  rndProjectId?: string;
  projectCode?: string | null;
  projectTitle?: string | null;
  batchCode?: string | null;
  scaleType?: DomainEntitiesRndTrialBatchesRndTrialBatchScaleType;
  status?: DomainEntitiesRndTrialBatchesRndTrialBatchStatus;
  batchSize?: number;
  batchSizeUoM?: SharedCollectionItemDto;
  department?: SharedCollectionItemDto;
  manufacturingDate?: string | null;
  rndFormulationId?: string;
  formulaVersion?: number;
  formulaStatus?: DomainEntitiesRndFormulationsRndFormulationStatus;
  observations?: string | null;
  startedAt?: string | null;
  startedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  holdReason?: string | null;
  developmentUseOnly?: boolean;
  developmentUseReason?: string | null;
  outcome?: DomainEntitiesRndTrialBatchesRndTrialOutcome;
  conclusion?: string | null;
  actualYield?: number | null;
  yieldPercent?: number | null;
  productDisposition?: DomainEntitiesRndTrialBatchesRndProductDisposition;
  productDispositionNote?: string | null;
  endedAt?: string | null;
  endedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  abortReason?: string | null;
  recordReviewedAt?: string | null;
  recordReviewedBy?: DomainEntitiesRndTrialBatchesRndPersonDto;
  recordReviewComment?: string | null;
  purpose?: DomainEntitiesRndTrialBatchesRndTrialPurpose;
  procedureId?: string | null;
  procedureCode?: string | null;
  procedureTitle?: string | null;
  procedureVersion?: number | null;
  rndTechnologyTransferId?: string | null;
  transferCode?: string | null;
  isStrict?: boolean;
  materials?: DomainEntitiesRndMaterialsRndMaterialLotDto[] | null;
  deviations?: DomainEntitiesRndDeviationsRndDeviationDto[] | null;
  formula?: DomainEntitiesRndTrialBatchesRndTrialFormulaLineDto[] | null;
  stages?: DomainEntitiesRndTrialBatchesRndTrialStageDto[] | null;
  testRequests?: DomainEntitiesRndTestRequestsRndTestRequestSummaryDto[] | null;
  signatures?: DomainEntitiesRndTrialBatchesRndSignatureDto[] | null;
  events?: DomainEntitiesRndTrialBatchesRndEventDto[] | null;
};
export type DomainEntitiesRndTrialBatchesChangeRndTrialDepartmentRequest = {
  departmentId: string;
  reason?: string | null;
};
export type DomainEntitiesRndTrialBatchesRndTrialStageRequest = {
  name: string;
  instructions?: string | null;
  needsRelease?: boolean;
};
export type DomainEntitiesRndTrialBatchesPlanRndTrialRequest = {
  stages: DomainEntitiesRndTrialBatchesRndTrialStageRequest[];
};
export type DomainEntitiesRndTrialBatchesAddRndTrialStageRequest = {
  name: string;
  instructions?: string | null;
  needsRelease?: boolean;
  reason: string;
  repeatsStageId?: string | null;
  beforeStageId?: string | null;
};
export type DomainEntitiesRndTrialBatchesCompleteRndTrialStageRequest = {
  notes: string;
};
export type DomainEntitiesRndTrialBatchesEndRndTrialRequest = {
  outcome: DomainEntitiesRndTrialBatchesRndTrialOutcome;
  conclusion: string;
  actualYield?: number | null;
  productDisposition: DomainEntitiesRndTrialBatchesRndProductDisposition;
  productDispositionNote?: string | null;
  remainingStagesReason?: string | null;
  password: string;
};
export type DomainEntitiesRndTrialBatchesAbortRndTrialRequest = {
  reason: string;
  productDisposition?: DomainEntitiesRndTrialBatchesRndProductDisposition;
  productDispositionNote?: string | null;
  password: string;
};
export type DomainEntitiesRndTrialBatchesReviewRndTrialRecordRequest = {
  comment?: string | null;
  password: string;
};
export type DomainEntitiesRndTestRequestsCreateRndTestRequest = {
  rndTrialStageId?: string;
  sampleType?: DomainEntitiesRndTestRequestsRndSampleType;
  holdsTrial?: boolean;
  purpose: string;
  tests: DomainEntitiesRndTestRequestsCreateRndTestRequestTest[];
};
export type DomainEntitiesRndTrialBatchesChooseRndTrialProcedureRequest = {
  procedureId: string;
};
export type DomainEntitiesRndTrialBatchesRecordRndStageEntryRequest = {
  kind?: DomainEntitiesRndTrialBatchesRndStageEntryKind;
  key?: string | null;
  value?: number | null;
  text?: string | null;
  validUntil?: string | null;
  correctsId?: string | null;
  correctionReason?: string | null;
};
export type DomainEntitiesRndMaterialsRndTrialStockDto = {
  materialId?: string;
  materialCode?: string | null;
  materialName?: string | null;
  kind?: DomainEntitiesMaterialsMaterialKind;
  uoMId?: string | null;
  unit?: string | null;
  inFormula?: boolean;
  needed?: number | null;
  asked?: number;
  available?: number;
};
export type DomainEntitiesRndMaterialsRequestRndMaterial = {
  materialId?: string;
  uoMId?: string;
  quantity?: number;
};
export type DomainEntitiesRndMaterialsRequestRndMaterialsRequest = {
  items: DomainEntitiesRndMaterialsRequestRndMaterial[];
};
export type DomainEntitiesRndTrialBatchesRndTrialDepartmentDto = {
  id?: string;
  name?: string | null;
  hasRawStore?: boolean;
  hasPackagingStore?: boolean;
  makesProduct?: boolean;
};
export const {
  usePostApiV1RndProjectsByRndProjectIdAnalyticalMethodsMutation,
  useGetApiV1RndProjectsByRndProjectIdAnalyticalMethodsQuery,
  useLazyGetApiV1RndProjectsByRndProjectIdAnalyticalMethodsQuery,
  usePutApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdMutation,
  useGetApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdQuery,
  useLazyGetApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdQuery,
  usePutApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdStatusMutation,
  usePostApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdTransferMutation,
  usePostApiV1RndProjectsByRndProjectIdFormulationsMutation,
  useGetApiV1RndProjectsByRndProjectIdFormulationsQuery,
  useLazyGetApiV1RndProjectsByRndProjectIdFormulationsQuery,
  usePostApiV1RndProjectsByRndProjectIdFormulationsAndFormulationIdNewVersionMutation,
  usePutApiV1RndProjectsByRndProjectIdFormulationsAndFormulationIdMutation,
  useGetApiV1RndProjectsByRndProjectIdFormulationsAndFormulationIdQuery,
  useLazyGetApiV1RndProjectsByRndProjectIdFormulationsAndFormulationIdQuery,
  usePutApiV1RndProjectsByRndProjectIdFormulationsAndFormulationIdStatusMutation,
  useGetApiV1RndFormulationReviewsByFormulationIdQuery,
  useLazyGetApiV1RndFormulationReviewsByFormulationIdQuery,
  useGetApiV1RndFormulationReviewsQuery,
  useLazyGetApiV1RndFormulationReviewsQuery,
  usePostApiV1RndProjectsMutation,
  useGetApiV1RndProjectsQuery,
  useLazyGetApiV1RndProjectsQuery,
  usePutApiV1RndProjectsByIdMutation,
  useDeleteApiV1RndProjectsByIdMutation,
  useGetApiV1RndProjectsByIdQuery,
  useLazyGetApiV1RndProjectsByIdQuery,
  usePutApiV1RndProjectsByIdStatusMutation,
  usePostApiV1RndProjectsByRndProjectIdTrialBatchesMutation,
  useGetApiV1RndProjectsByRndProjectIdTrialBatchesQuery,
  useLazyGetApiV1RndProjectsByRndProjectIdTrialBatchesQuery,
  useGetApiV1RndProjectsByRndProjectIdTrialBatchesAndTrialBatchIdQuery,
  useLazyGetApiV1RndProjectsByRndProjectIdTrialBatchesAndTrialBatchIdQuery,
  usePostApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdRequirementsRequirementIdResultsMutation,
  usePostApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdValidateMutation,
  useGetApiV1RndDeviationsQuery,
  useLazyGetApiV1RndDeviationsQuery,
  usePostApiV1RndDeviationsMutation,
  useGetApiV1RndDeviationsByIdQuery,
  useLazyGetApiV1RndDeviationsByIdQuery,
  usePostApiV1RndDeviationsByIdAssessMutation,
  usePostApiV1RndDeviationsByIdCloseMutation,
  useGetApiV1RndDocumentsQuery,
  useLazyGetApiV1RndDocumentsQuery,
  usePostApiV1RndDocumentsMutation,
  useGetApiV1RndDocumentsByIdQuery,
  useLazyGetApiV1RndDocumentsByIdQuery,
  usePutApiV1RndDocumentsByIdMutation,
  usePostApiV1RndDocumentsByIdSubmitMutation,
  usePostApiV1RndDocumentsByIdSendBackMutation,
  usePostApiV1RndDocumentsByIdReviewMutation,
  usePostApiV1RndDocumentsByIdApproveMutation,
  usePostApiV1RndDocumentsByIdVersionsMutation,
  usePostApiV1RndDocumentsByIdWithdrawMutation,
  usePostApiV1RndMaterialLotsByLotIdWeighingsMutation,
  usePostApiV1RndMaterialLotsByLotIdWeighingsAndWeighingIdCheckMutation,
  usePostApiV1RndMaterialLotsByLotIdReconcileMutation,
  useGetApiV1RndProductionDraftsQuery,
  useLazyGetApiV1RndProductionDraftsQuery,
  useGetApiV1RndProductionDraftsByIdQuery,
  useLazyGetApiV1RndProductionDraftsByIdQuery,
  usePostApiV1RndProductionDraftsByIdApproveMutation,
  usePostApiV1RndProductionDraftsByIdReleaseMutation,
  usePostApiV1RndProductionDraftsByIdRejectMutation,
  usePostApiV1RndProductionDraftsByIdRejectReleaseMutation,
  usePutApiV1RndProjectsByIdProductMutation,
  useGetApiV1RndProjectsByIdDossierQuery,
  useLazyGetApiV1RndProjectsByIdDossierQuery,
  useGetApiV1RndStabilityChambersQuery,
  useLazyGetApiV1RndStabilityChambersQuery,
  usePostApiV1RndStabilityChambersMutation,
  usePutApiV1RndStabilityChambersByIdMutation,
  useGetApiV1RndStabilityStudiesQuery,
  useLazyGetApiV1RndStabilityStudiesQuery,
  usePostApiV1RndStabilityStudiesMutation,
  useGetApiV1RndStabilityStudiesByIdQuery,
  useLazyGetApiV1RndStabilityStudiesByIdQuery,
  usePostApiV1RndStabilityStudiesByIdCloseMutation,
  useGetApiV1RndStabilityPullsQuery,
  useLazyGetApiV1RndStabilityPullsQuery,
  usePostApiV1RndStabilityPullsByIdPullMutation,
  usePostApiV1RndStabilityPullsByIdMissMutation,
  useGetApiV1RndTestRequestsQuery,
  useLazyGetApiV1RndTestRequestsQuery,
  useGetApiV1RndTestRequestsByIdQuery,
  useLazyGetApiV1RndTestRequestsByIdQuery,
  usePostApiV1RndTestRequestsByIdCancelMutation,
  usePostApiV1RndTestRequestsByIdSampleMutation,
  usePostApiV1RndTestRequestsByIdReceiveMutation,
  usePostApiV1RndTestRequestsByIdResultsMutation,
  usePostApiV1RndTestRequestsByIdSubmitMutation,
  usePostApiV1RndTestRequestsByIdSendBackMutation,
  usePostApiV1RndTestRequestsByIdDecideMutation,
  useGetApiV1RndTransfersQuery,
  useLazyGetApiV1RndTransfersQuery,
  usePostApiV1RndTransfersMutation,
  useGetApiV1RndTransfersByIdQuery,
  useLazyGetApiV1RndTransfersByIdQuery,
  usePostApiV1RndTransfersByIdStartMutation,
  usePostApiV1RndTransfersByIdCompleteMutation,
  usePostApiV1RndTransfersByIdCancelMutation,
  useGetApiV1RndTrialsByTrialIdQuery,
  useLazyGetApiV1RndTrialsByTrialIdQuery,
  usePutApiV1RndTrialsByTrialIdDepartmentMutation,
  usePutApiV1RndTrialsByTrialIdPlanMutation,
  usePostApiV1RndTrialsByTrialIdStartMutation,
  usePostApiV1RndTrialsByTrialIdStagesMutation,
  usePostApiV1RndTrialsByTrialIdStagesAndStageIdStartMutation,
  usePostApiV1RndTrialsByTrialIdStagesAndStageIdCompleteMutation,
  usePostApiV1RndTrialsByTrialIdStagesAndStageIdSkipMutation,
  usePostApiV1RndTrialsByTrialIdHoldMutation,
  usePostApiV1RndTrialsByTrialIdResumeMutation,
  usePostApiV1RndTrialsByTrialIdEndMutation,
  usePostApiV1RndTrialsByTrialIdAbortMutation,
  usePostApiV1RndTrialsByTrialIdReviewMutation,
  usePostApiV1RndTrialsByTrialIdTestRequestsMutation,
  usePutApiV1RndTrialsByTrialIdProcedureMutation,
  usePostApiV1RndTrialsByTrialIdStagesAndStageIdEntriesMutation,
  usePostApiV1RndTrialsByTrialIdStagesAndStageIdCheckMutation,
  useGetApiV1RndTrialsByTrialIdStockQuery,
  useLazyGetApiV1RndTrialsByTrialIdStockQuery,
  usePostApiV1RndTrialsByTrialIdRequisitionsMutation,
  usePostApiV1RndTrialsByTrialIdRequisitionsAndRequisitionIdCancelMutation,
  useGetApiV1RndProjectsByRndProjectIdTrialBatchesDepartmentsQuery,
  useLazyGetApiV1RndProjectsByRndProjectIdTrialBatchesDepartmentsQuery,
} = injectedRtkApi;
