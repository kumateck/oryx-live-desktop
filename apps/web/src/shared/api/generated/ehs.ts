import { api } from "../base-api";
const injectedRtkApi = api.injectEndpoints({
  endpoints: (build) => ({
    getApiV1EhsActions: build.query<
      GetApiV1EhsActionsApiResponse,
      GetApiV1EhsActionsApiArg
    >({
      providesTags: [{ type: "ehs/action", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/actions`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          search: queryArg.search,
          status: queryArg.status,
          overdue: queryArg.overdue,
          responsibleId: queryArg.responsibleId,
          siteId: queryArg.siteId,
          from: queryArg["from"],
          to: queryArg.to,
        },
      }),
    }),
    postApiV1EhsActions: build.mutation<
      PostApiV1EhsActionsApiResponse,
      PostApiV1EhsActionsApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "ehs/action", id: "LIST" }, { type: "ehs", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/actions`,
        method: "POST",
        body: queryArg.domainEntitiesEhsCreateEhsActionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsActionsOfReportByReportId: build.query<
      GetApiV1EhsActionsOfReportByReportIdApiResponse,
      GetApiV1EhsActionsOfReportByReportIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/action", id: queryArg.reportId }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/actions/of-report/${queryArg.reportId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsActionsOfInspectionByInspectionId: build.query<
      GetApiV1EhsActionsOfInspectionByInspectionIdApiResponse,
      GetApiV1EhsActionsOfInspectionByInspectionIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/action", id: queryArg.inspectionId }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/actions/of-inspection/${queryArg.inspectionId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsActionsOfAuditByAuditId: build.query<
      GetApiV1EhsActionsOfAuditByAuditIdApiResponse,
      GetApiV1EhsActionsOfAuditByAuditIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/action", id: queryArg.auditId }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/actions/of-audit/${queryArg.auditId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsActionsOfRegulationByRegulationId: build.query<
      GetApiV1EhsActionsOfRegulationByRegulationIdApiResponse,
      GetApiV1EhsActionsOfRegulationByRegulationIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/action", id: queryArg.regulationId }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/actions/of-regulation/${queryArg.regulationId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsActionsOfLicenceByLicenceId: build.query<
      GetApiV1EhsActionsOfLicenceByLicenceIdApiResponse,
      GetApiV1EhsActionsOfLicenceByLicenceIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/action", id: queryArg.licenceId }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/actions/of-licence/${queryArg.licenceId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsActionsById: build.query<
      GetApiV1EhsActionsByIdApiResponse,
      GetApiV1EhsActionsByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/action", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/actions/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsActionsById: build.mutation<
      PutApiV1EhsActionsByIdApiResponse,
      PutApiV1EhsActionsByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/action", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/action", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/actions/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsUpdateEhsActionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsActionsPeople: build.query<
      GetApiV1EhsActionsPeopleApiResponse,
      GetApiV1EhsActionsPeopleApiArg
    >({
      providesTags: [{ type: "ehs/action", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/actions/people`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsActionsByIdClose: build.mutation<
      PutApiV1EhsActionsByIdCloseApiResponse,
      PutApiV1EhsActionsByIdCloseApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/action", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/action", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/actions/${queryArg.id}/close`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsVersionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsActionsByIdReturn: build.mutation<
      PutApiV1EhsActionsByIdReturnApiResponse,
      PutApiV1EhsActionsByIdReturnApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/action", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/action", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/actions/${queryArg.id}/return`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsActionsByIdCancel: build.mutation<
      PutApiV1EhsActionsByIdCancelApiResponse,
      PutApiV1EhsActionsByIdCancelApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/action", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/action", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/actions/${queryArg.id}/cancel`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1EhsActionsByIdComments: build.mutation<
      PostApiV1EhsActionsByIdCommentsApiResponse,
      PostApiV1EhsActionsByIdCommentsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/action", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/action", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/actions/${queryArg.id}/comments`,
        method: "POST",
        body: queryArg.domainEntitiesEhsAddEhsCommentRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsAudits: build.query<
      GetApiV1EhsAuditsApiResponse,
      GetApiV1EhsAuditsApiArg
    >({
      providesTags: [{ type: "ehs/audit", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/audits`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          type: queryArg["type"],
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          search: queryArg.search,
          status: queryArg.status,
          overdue: queryArg.overdue,
          inspectorId: queryArg.inspectorId,
          siteId: queryArg.siteId,
          from: queryArg["from"],
          to: queryArg.to,
        },
      }),
    }),
    postApiV1EhsAudits: build.mutation<
      PostApiV1EhsAuditsApiResponse,
      PostApiV1EhsAuditsApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "ehs/audit", id: "LIST" }, { type: "ehs", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/audits`,
        method: "POST",
        body: queryArg.domainEntitiesEhsCreateEhsAuditRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsAuditsById: build.query<
      GetApiV1EhsAuditsByIdApiResponse,
      GetApiV1EhsAuditsByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/audit", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/audits/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsAuditsById: build.mutation<
      PutApiV1EhsAuditsByIdApiResponse,
      PutApiV1EhsAuditsByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/audit", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/audit", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/audits/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsUpdateEhsAuditRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsAuditsByIdHistory: build.query<
      GetApiV1EhsAuditsByIdHistoryApiResponse,
      GetApiV1EhsAuditsByIdHistoryApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/audit", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/audits/${queryArg.id}/history`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsAuditsChecklists: build.query<
      GetApiV1EhsAuditsChecklistsApiResponse,
      GetApiV1EhsAuditsChecklistsApiArg
    >({
      providesTags: [{ type: "ehs/audit", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/audits/checklists`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsAuditsPeople: build.query<
      GetApiV1EhsAuditsPeopleApiResponse,
      GetApiV1EhsAuditsPeopleApiArg
    >({
      providesTags: [{ type: "ehs/audit", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/audits/people`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsAuditsByIdReturn: build.mutation<
      PutApiV1EhsAuditsByIdReturnApiResponse,
      PutApiV1EhsAuditsByIdReturnApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/audit", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/audit", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/audits/${queryArg.id}/return`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsAuditsByIdCancel: build.mutation<
      PutApiV1EhsAuditsByIdCancelApiResponse,
      PutApiV1EhsAuditsByIdCancelApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/audit", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/audit", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/audits/${queryArg.id}/cancel`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsAuditsByIdRequestClosure: build.mutation<
      PutApiV1EhsAuditsByIdRequestClosureApiResponse,
      PutApiV1EhsAuditsByIdRequestClosureApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/audit", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/audit", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/audits/${queryArg.id}/request-closure`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsVersionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsAuditsByIdClose: build.mutation<
      PutApiV1EhsAuditsByIdCloseApiResponse,
      PutApiV1EhsAuditsByIdCloseApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/audit", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/audit", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/audits/${queryArg.id}/close`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsVersionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsAuditsByIdReturnClosure: build.mutation<
      PutApiV1EhsAuditsByIdReturnClosureApiResponse,
      PutApiV1EhsAuditsByIdReturnClosureApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/audit", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/audit", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/audits/${queryArg.id}/return-closure`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsAuditsByIdReopen: build.mutation<
      PutApiV1EhsAuditsByIdReopenApiResponse,
      PutApiV1EhsAuditsByIdReopenApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/audit", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/audit", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/audits/${queryArg.id}/reopen`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsMyWorkAudits: build.query<
      GetApiV1EhsMyWorkAuditsApiResponse,
      GetApiV1EhsMyWorkAuditsApiArg
    >({
      providesTags: [{ type: "ehs/my-work", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/my-work/audits`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          finished: queryArg.finished,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    getApiV1EhsMyWorkAuditsById: build.query<
      GetApiV1EhsMyWorkAuditsByIdApiResponse,
      GetApiV1EhsMyWorkAuditsByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/my-work", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/my-work/audits/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsMyWorkAuditsByIdAnswers: build.mutation<
      PutApiV1EhsMyWorkAuditsByIdAnswersApiResponse,
      PutApiV1EhsMyWorkAuditsByIdAnswersApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/my-work", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/my-work", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/my-work/audits/${queryArg.id}/answers`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsSaveEhsAuditAnswersRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsMyWorkAuditsByIdSubmit: build.mutation<
      PutApiV1EhsMyWorkAuditsByIdSubmitApiResponse,
      PutApiV1EhsMyWorkAuditsByIdSubmitApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/my-work", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/my-work", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/my-work/audits/${queryArg.id}/submit`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsSubmitEhsAuditRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsCertificates: build.query<
      GetApiV1EhsCertificatesApiResponse,
      GetApiV1EhsCertificatesApiArg
    >({
      providesTags: [{ type: "ehs/certificate", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/certificates`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          searchQuery: queryArg.searchQuery,
          skillId: queryArg.skillId,
          departmentId: queryArg.departmentId,
          state: queryArg.state,
        },
      }),
    }),
    postApiV1EhsCertificates: build.mutation<
      PostApiV1EhsCertificatesApiResponse,
      PostApiV1EhsCertificatesApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "ehs/certificate", id: "LIST" }, { type: "ehs", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/certificates`,
        method: "POST",
        body: queryArg.domainEntitiesStaffTrainingCreateTrainingRecordsRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsCertificatesOptions: build.query<
      GetApiV1EhsCertificatesOptionsApiResponse,
      GetApiV1EhsCertificatesOptionsApiArg
    >({
      providesTags: [{ type: "ehs/certificate", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/certificates/options`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsCertificatesPeople: build.query<
      GetApiV1EhsCertificatesPeopleApiResponse,
      GetApiV1EhsCertificatesPeopleApiArg
    >({
      providesTags: [{ type: "ehs/certificate", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/certificates/people`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsCertificatesByIdWithdraw: build.mutation<
      PutApiV1EhsCertificatesByIdWithdrawApiResponse,
      PutApiV1EhsCertificatesByIdWithdrawApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/certificate", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/certificate", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/certificates/${queryArg.id}/withdraw`,
        method: "PUT",
        body: queryArg.domainEntitiesStaffTrainingWithdrawTrainingRecordRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsMyWorkCertificates: build.query<
      GetApiV1EhsMyWorkCertificatesApiResponse,
      GetApiV1EhsMyWorkCertificatesApiArg
    >({
      providesTags: [{ type: "ehs/my-work", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/my-work/certificates`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsChecklists: build.query<
      GetApiV1EhsChecklistsApiResponse,
      GetApiV1EhsChecklistsApiArg
    >({
      providesTags: [{ type: "ehs/checklist", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/checklists`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1EhsChecklists: build.mutation<
      PostApiV1EhsChecklistsApiResponse,
      PostApiV1EhsChecklistsApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "ehs/checklist", id: "LIST" }, { type: "ehs", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/checklists`,
        method: "POST",
        body: queryArg.domainEntitiesEhsSaveEhsChecklistRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsChecklistsById: build.query<
      GetApiV1EhsChecklistsByIdApiResponse,
      GetApiV1EhsChecklistsByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/checklist", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/checklists/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsChecklistsById: build.mutation<
      PutApiV1EhsChecklistsByIdApiResponse,
      PutApiV1EhsChecklistsByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/checklist", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/checklist", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/checklists/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsSaveEhsChecklistRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    deleteApiV1EhsChecklistsById: build.mutation<
      DeleteApiV1EhsChecklistsByIdApiResponse,
      DeleteApiV1EhsChecklistsByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/checklist", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/checklist", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/checklists/${queryArg.id}`,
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
    getApiV1EhsChecklistsByIdHistory: build.query<
      GetApiV1EhsChecklistsByIdHistoryApiResponse,
      GetApiV1EhsChecklistsByIdHistoryApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/checklist", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/checklists/${queryArg.id}/history`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsListsByKind: build.query<
      GetApiV1EhsListsByKindApiResponse,
      GetApiV1EhsListsByKindApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/list", id: queryArg.kind }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/lists/${queryArg.kind}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1EhsLists: build.mutation<
      PostApiV1EhsListsApiResponse,
      PostApiV1EhsListsApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "ehs/list", id: "LIST" }, { type: "ehs", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/lists`,
        method: "POST",
        body: queryArg.domainEntitiesEhsCreateEhsListItemRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsListsItemsById: build.mutation<
      PutApiV1EhsListsItemsByIdApiResponse,
      PutApiV1EhsListsItemsByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/list", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/list", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/lists/items/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsUpdateEhsListItemRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    deleteApiV1EhsListsItemsById: build.mutation<
      DeleteApiV1EhsListsItemsByIdApiResponse,
      DeleteApiV1EhsListsItemsByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/list", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/list", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/lists/items/${queryArg.id}`,
        method: "DELETE",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsRules: build.query<
      GetApiV1EhsRulesApiResponse,
      GetApiV1EhsRulesApiArg
    >({
      providesTags: [{ type: "ehs/rule", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/rules`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsRules: build.mutation<
      PutApiV1EhsRulesApiResponse,
      PutApiV1EhsRulesApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "ehs/rule", id: "LIST" }, { type: "ehs", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/rules`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsRulesDto,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1EhsFilesByOwnerAndRecordId: build.mutation<
      PostApiV1EhsFilesByOwnerAndRecordIdApiResponse,
      PostApiV1EhsFilesByOwnerAndRecordIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/file", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/file", id: queryArg.owner }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/files/${queryArg.owner}/${queryArg.recordId}`,
        method: "POST",
        body: queryArg.body,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          showsInjury: queryArg.showsInjury,
          commentId: queryArg.commentId,
          questionId: queryArg.questionId,
        },
      }),
    }),
    getApiV1EhsFilesById: build.query<
      GetApiV1EhsFilesByIdApiResponse,
      GetApiV1EhsFilesByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/file", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/files/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    deleteApiV1EhsFilesById: build.mutation<
      DeleteApiV1EhsFilesByIdApiResponse,
      DeleteApiV1EhsFilesByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/file", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/file", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/files/${queryArg.id}`,
        method: "DELETE",
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsFindingsOfReportByReportId: build.query<
      GetApiV1EhsFindingsOfReportByReportIdApiResponse,
      GetApiV1EhsFindingsOfReportByReportIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/finding", id: queryArg.reportId }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/findings/of-report/${queryArg.reportId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsFindingsOfInspectionByInspectionId: build.query<
      GetApiV1EhsFindingsOfInspectionByInspectionIdApiResponse,
      GetApiV1EhsFindingsOfInspectionByInspectionIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/finding", id: queryArg.inspectionId }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/findings/of-inspection/${queryArg.inspectionId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsFindingsOfAuditByAuditId: build.query<
      GetApiV1EhsFindingsOfAuditByAuditIdApiResponse,
      GetApiV1EhsFindingsOfAuditByAuditIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/finding", id: queryArg.auditId }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/findings/of-audit/${queryArg.auditId}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1EhsFindings: build.mutation<
      PostApiV1EhsFindingsApiResponse,
      PostApiV1EhsFindingsApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "ehs/finding", id: "LIST" }, { type: "ehs", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/findings`,
        method: "POST",
        body: queryArg.domainEntitiesEhsCreateEhsFindingRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsFindingsById: build.mutation<
      PutApiV1EhsFindingsByIdApiResponse,
      PutApiV1EhsFindingsByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/finding", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/finding", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/findings/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsSaveEhsFindingRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    deleteApiV1EhsFindingsById: build.mutation<
      DeleteApiV1EhsFindingsByIdApiResponse,
      DeleteApiV1EhsFindingsByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/finding", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/finding", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/findings/${queryArg.id}`,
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
    getApiV1EhsHoursByYear: build.query<
      GetApiV1EhsHoursByYearApiResponse,
      GetApiV1EhsHoursByYearApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/hour", id: queryArg.year }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/hours/${queryArg.year}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsHoursByYearAndMonthClocked: build.query<
      GetApiV1EhsHoursByYearAndMonthClockedApiResponse,
      GetApiV1EhsHoursByYearAndMonthClockedApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/hour", id: queryArg.year }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/hours/${queryArg.year}/${queryArg.month}/clocked`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsHours: build.mutation<
      PutApiV1EhsHoursApiResponse,
      PutApiV1EhsHoursApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "ehs/hour", id: "LIST" }, { type: "ehs", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/hours`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsSaveEhsHoursRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1EhsIncidents: build.mutation<
      PostApiV1EhsIncidentsApiResponse,
      PostApiV1EhsIncidentsApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "ehs/incident", id: "LIST" }, { type: "ehs", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/incidents`,
        method: "POST",
        body: queryArg.domainEntitiesEhsReportEhsRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsIncidents: build.query<
      GetApiV1EhsIncidentsApiResponse,
      GetApiV1EhsIncidentsApiArg
    >({
      providesTags: [{ type: "ehs/incident", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/incidents`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          search: queryArg.search,
          status: queryArg.status,
          typeId: queryArg.typeId,
          severityId: queryArg.severityId,
          siteId: queryArg.siteId,
          from: queryArg["from"],
          before: queryArg.before,
        },
      }),
    }),
    postApiV1EhsIncidentsRecord: build.mutation<
      PostApiV1EhsIncidentsRecordApiResponse,
      PostApiV1EhsIncidentsRecordApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "ehs/incident", id: "LIST" }, { type: "ehs", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/incidents/record`,
        method: "POST",
        body: queryArg.domainEntitiesEhsRecordEhsReportRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsIncidentsByIdOwnReport: build.mutation<
      PutApiV1EhsIncidentsByIdOwnReportApiResponse,
      PutApiV1EhsIncidentsByIdOwnReportApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/incident", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/incident", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/incidents/${queryArg.id}/own-report`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsReportEhsRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsIncidentsById: build.query<
      GetApiV1EhsIncidentsByIdApiResponse,
      GetApiV1EhsIncidentsByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/incident", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/incidents/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsIncidentsById: build.mutation<
      PutApiV1EhsIncidentsByIdApiResponse,
      PutApiV1EhsIncidentsByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/incident", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/incident", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/incidents/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsSaveEhsReportRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsIncidentsByIdHistory: build.query<
      GetApiV1EhsIncidentsByIdHistoryApiResponse,
      GetApiV1EhsIncidentsByIdHistoryApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/incident", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/incidents/${queryArg.id}/history`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsIncidentsByIdStart: build.mutation<
      PutApiV1EhsIncidentsByIdStartApiResponse,
      PutApiV1EhsIncidentsByIdStartApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/incident", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/incident", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/incidents/${queryArg.id}/start`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsVersionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1EhsIncidentsByIdInvolved: build.mutation<
      PostApiV1EhsIncidentsByIdInvolvedApiResponse,
      PostApiV1EhsIncidentsByIdInvolvedApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/incident", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/incident", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/incidents/${queryArg.id}/involved`,
        method: "POST",
        body: queryArg.domainEntitiesEhsSaveEhsInvolvedRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsIncidentsByIdInvolvedAndPersonId: build.mutation<
      PutApiV1EhsIncidentsByIdInvolvedAndPersonIdApiResponse,
      PutApiV1EhsIncidentsByIdInvolvedAndPersonIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/incident", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/incident", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/incidents/${queryArg.id}/involved/${queryArg.personId}`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsSaveEhsInvolvedRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    deleteApiV1EhsIncidentsByIdInvolvedAndPersonId: build.mutation<
      DeleteApiV1EhsIncidentsByIdInvolvedAndPersonIdApiResponse,
      DeleteApiV1EhsIncidentsByIdInvolvedAndPersonIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/incident", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/incident", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/incidents/${queryArg.id}/involved/${queryArg.personId}`,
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
    getApiV1EhsIncidentsByIdCosts: build.query<
      GetApiV1EhsIncidentsByIdCostsApiResponse,
      GetApiV1EhsIncidentsByIdCostsApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/incident", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/incidents/${queryArg.id}/costs`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1EhsIncidentsByIdCosts: build.mutation<
      PostApiV1EhsIncidentsByIdCostsApiResponse,
      PostApiV1EhsIncidentsByIdCostsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/incident", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/incident", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/incidents/${queryArg.id}/costs`,
        method: "POST",
        body: queryArg.domainEntitiesEhsSaveEhsIncidentCostRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsIncidentsByIdCostsAndCostId: build.mutation<
      PutApiV1EhsIncidentsByIdCostsAndCostIdApiResponse,
      PutApiV1EhsIncidentsByIdCostsAndCostIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/incident", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/incident", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/incidents/${queryArg.id}/costs/${queryArg.costId}`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsSaveEhsIncidentCostRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    deleteApiV1EhsIncidentsByIdCostsAndCostId: build.mutation<
      DeleteApiV1EhsIncidentsByIdCostsAndCostIdApiResponse,
      DeleteApiV1EhsIncidentsByIdCostsAndCostIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/incident", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/incident", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/incidents/${queryArg.id}/costs/${queryArg.costId}`,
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
    postApiV1EhsIncidentsByIdWitnesses: build.mutation<
      PostApiV1EhsIncidentsByIdWitnessesApiResponse,
      PostApiV1EhsIncidentsByIdWitnessesApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/incident", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/incident", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/incidents/${queryArg.id}/witnesses`,
        method: "POST",
        body: queryArg.domainEntitiesEhsSaveEhsWitnessRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsIncidentsByIdWitnessesAndPersonId: build.mutation<
      PutApiV1EhsIncidentsByIdWitnessesAndPersonIdApiResponse,
      PutApiV1EhsIncidentsByIdWitnessesAndPersonIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/incident", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/incident", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/incidents/${queryArg.id}/witnesses/${queryArg.personId}`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsSaveEhsWitnessRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    deleteApiV1EhsIncidentsByIdWitnessesAndPersonId: build.mutation<
      DeleteApiV1EhsIncidentsByIdWitnessesAndPersonIdApiResponse,
      DeleteApiV1EhsIncidentsByIdWitnessesAndPersonIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/incident", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/incident", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/incidents/${queryArg.id}/witnesses/${queryArg.personId}`,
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
    putApiV1EhsIncidentsByIdRequestClosure: build.mutation<
      PutApiV1EhsIncidentsByIdRequestClosureApiResponse,
      PutApiV1EhsIncidentsByIdRequestClosureApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/incident", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/incident", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/incidents/${queryArg.id}/request-closure`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsVersionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsIncidentsByIdClose: build.mutation<
      PutApiV1EhsIncidentsByIdCloseApiResponse,
      PutApiV1EhsIncidentsByIdCloseApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/incident", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/incident", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/incidents/${queryArg.id}/close`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsVersionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsIncidentsByIdReturn: build.mutation<
      PutApiV1EhsIncidentsByIdReturnApiResponse,
      PutApiV1EhsIncidentsByIdReturnApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/incident", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/incident", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/incidents/${queryArg.id}/return`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsIncidentsByIdReopen: build.mutation<
      PutApiV1EhsIncidentsByIdReopenApiResponse,
      PutApiV1EhsIncidentsByIdReopenApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/incident", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/incident", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/incidents/${queryArg.id}/reopen`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsIncidentsByIdCancel: build.mutation<
      PutApiV1EhsIncidentsByIdCancelApiResponse,
      PutApiV1EhsIncidentsByIdCancelApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/incident", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/incident", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/incidents/${queryArg.id}/cancel`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsInspections: build.query<
      GetApiV1EhsInspectionsApiResponse,
      GetApiV1EhsInspectionsApiArg
    >({
      providesTags: [{ type: "ehs/inspection", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/inspections`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          search: queryArg.search,
          status: queryArg.status,
          overdue: queryArg.overdue,
          inspectorId: queryArg.inspectorId,
          siteId: queryArg.siteId,
          from: queryArg["from"],
          to: queryArg.to,
        },
      }),
    }),
    postApiV1EhsInspections: build.mutation<
      PostApiV1EhsInspectionsApiResponse,
      PostApiV1EhsInspectionsApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "ehs/inspection", id: "LIST" }, { type: "ehs", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/inspections`,
        method: "POST",
        body: queryArg.domainEntitiesEhsCreateEhsInspectionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsInspectionsById: build.query<
      GetApiV1EhsInspectionsByIdApiResponse,
      GetApiV1EhsInspectionsByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/inspection", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/inspections/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsInspectionsById: build.mutation<
      PutApiV1EhsInspectionsByIdApiResponse,
      PutApiV1EhsInspectionsByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/inspection", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/inspection", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/inspections/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsUpdateEhsInspectionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsInspectionsByIdHistory: build.query<
      GetApiV1EhsInspectionsByIdHistoryApiResponse,
      GetApiV1EhsInspectionsByIdHistoryApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/inspection", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/inspections/${queryArg.id}/history`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsInspectionsChecklists: build.query<
      GetApiV1EhsInspectionsChecklistsApiResponse,
      GetApiV1EhsInspectionsChecklistsApiArg
    >({
      providesTags: [{ type: "ehs/inspection", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/inspections/checklists`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsInspectionsPeople: build.query<
      GetApiV1EhsInspectionsPeopleApiResponse,
      GetApiV1EhsInspectionsPeopleApiArg
    >({
      providesTags: [{ type: "ehs/inspection", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/inspections/people`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsInspectionsByIdReturn: build.mutation<
      PutApiV1EhsInspectionsByIdReturnApiResponse,
      PutApiV1EhsInspectionsByIdReturnApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/inspection", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/inspection", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/inspections/${queryArg.id}/return`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsInspectionsByIdCancel: build.mutation<
      PutApiV1EhsInspectionsByIdCancelApiResponse,
      PutApiV1EhsInspectionsByIdCancelApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/inspection", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/inspection", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/inspections/${queryArg.id}/cancel`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsInspectionsByIdRequestClosure: build.mutation<
      PutApiV1EhsInspectionsByIdRequestClosureApiResponse,
      PutApiV1EhsInspectionsByIdRequestClosureApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/inspection", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/inspection", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/inspections/${queryArg.id}/request-closure`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsVersionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsInspectionsByIdClose: build.mutation<
      PutApiV1EhsInspectionsByIdCloseApiResponse,
      PutApiV1EhsInspectionsByIdCloseApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/inspection", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/inspection", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/inspections/${queryArg.id}/close`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsVersionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsInspectionsByIdReturnClosure: build.mutation<
      PutApiV1EhsInspectionsByIdReturnClosureApiResponse,
      PutApiV1EhsInspectionsByIdReturnClosureApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/inspection", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/inspection", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/inspections/${queryArg.id}/return-closure`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsInspectionsByIdReopen: build.mutation<
      PutApiV1EhsInspectionsByIdReopenApiResponse,
      PutApiV1EhsInspectionsByIdReopenApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/inspection", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/inspection", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/inspections/${queryArg.id}/reopen`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsMyWorkInspections: build.query<
      GetApiV1EhsMyWorkInspectionsApiResponse,
      GetApiV1EhsMyWorkInspectionsApiArg
    >({
      providesTags: [{ type: "ehs/my-work", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/my-work/inspections`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          finished: queryArg.finished,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    getApiV1EhsMyWorkInspectionsById: build.query<
      GetApiV1EhsMyWorkInspectionsByIdApiResponse,
      GetApiV1EhsMyWorkInspectionsByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/my-work", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/my-work/inspections/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsMyWorkInspectionsByIdAnswers: build.mutation<
      PutApiV1EhsMyWorkInspectionsByIdAnswersApiResponse,
      PutApiV1EhsMyWorkInspectionsByIdAnswersApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/my-work", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/my-work", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/my-work/inspections/${queryArg.id}/answers`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsSaveEhsAnswersRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsMyWorkInspectionsByIdSubmit: build.mutation<
      PutApiV1EhsMyWorkInspectionsByIdSubmitApiResponse,
      PutApiV1EhsMyWorkInspectionsByIdSubmitApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/my-work", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/my-work", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/my-work/inspections/${queryArg.id}/submit`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsSaveEhsAnswersRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsLicences: build.query<
      GetApiV1EhsLicencesApiResponse,
      GetApiV1EhsLicencesApiArg
    >({
      providesTags: [{ type: "ehs/licence", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/licences`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          search: queryArg.search,
          status: queryArg.status,
          regulationId: queryArg.regulationId,
          issuedById: queryArg.issuedById,
          siteId: queryArg.siteId,
          responsibleId: queryArg.responsibleId,
          ended: queryArg.ended,
        },
      }),
    }),
    postApiV1EhsLicences: build.mutation<
      PostApiV1EhsLicencesApiResponse,
      PostApiV1EhsLicencesApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "ehs/licence", id: "LIST" }, { type: "ehs", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/licences`,
        method: "POST",
        body: queryArg.domainEntitiesEhsSaveEhsLicenceRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsLicencesOptions: build.query<
      GetApiV1EhsLicencesOptionsApiResponse,
      GetApiV1EhsLicencesOptionsApiArg
    >({
      providesTags: [{ type: "ehs/licence", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/licences/options`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsLicencesById: build.query<
      GetApiV1EhsLicencesByIdApiResponse,
      GetApiV1EhsLicencesByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/licence", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/licences/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsLicencesById: build.mutation<
      PutApiV1EhsLicencesByIdApiResponse,
      PutApiV1EhsLicencesByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/licence", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/licence", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/licences/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsUpdateEhsLicenceRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    deleteApiV1EhsLicencesById: build.mutation<
      DeleteApiV1EhsLicencesByIdApiResponse,
      DeleteApiV1EhsLicencesByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/licence", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/licence", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/licences/${queryArg.id}`,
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
    getApiV1EhsLicencesByIdHistory: build.query<
      GetApiV1EhsLicencesByIdHistoryApiResponse,
      GetApiV1EhsLicencesByIdHistoryApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/licence", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/licences/${queryArg.id}/history`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsLicencesByIdEnd: build.mutation<
      PutApiV1EhsLicencesByIdEndApiResponse,
      PutApiV1EhsLicencesByIdEndApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/licence", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/licence", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/licences/${queryArg.id}/end`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsLicencesByIdResume: build.mutation<
      PutApiV1EhsLicencesByIdResumeApiResponse,
      PutApiV1EhsLicencesByIdResumeApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/licence", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/licence", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/licences/${queryArg.id}/resume`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1EhsLicencesByIdTerms: build.mutation<
      PostApiV1EhsLicencesByIdTermsApiResponse,
      PostApiV1EhsLicencesByIdTermsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/licence", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/licence", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/licences/${queryArg.id}/terms`,
        method: "POST",
        body: queryArg.domainEntitiesEhsCreateEhsLicenceTermRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsLicencesByIdRenewalApplied: build.mutation<
      PutApiV1EhsLicencesByIdRenewalAppliedApiResponse,
      PutApiV1EhsLicencesByIdRenewalAppliedApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/licence", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/licence", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/licences/${queryArg.id}/renewal-applied`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsRenewalAppliedRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsLicencesByIdTermsAndTermIdWithdraw: build.mutation<
      PutApiV1EhsLicencesByIdTermsAndTermIdWithdrawApiResponse,
      PutApiV1EhsLicencesByIdTermsAndTermIdWithdrawApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/licence", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/licence", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/licences/${queryArg.id}/terms/${queryArg.termId}/withdraw`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1EhsObservations: build.mutation<
      PostApiV1EhsObservationsApiResponse,
      PostApiV1EhsObservationsApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "ehs/observation", id: "LIST" }, { type: "ehs", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/observations`,
        method: "POST",
        body: queryArg.domainEntitiesEhsReportEhsRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsObservations: build.query<
      GetApiV1EhsObservationsApiResponse,
      GetApiV1EhsObservationsApiArg
    >({
      providesTags: [{ type: "ehs/observation", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/observations`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          search: queryArg.search,
          status: queryArg.status,
          typeId: queryArg.typeId,
          severityId: queryArg.severityId,
          siteId: queryArg.siteId,
          from: queryArg["from"],
          before: queryArg.before,
        },
      }),
    }),
    postApiV1EhsObservationsRecord: build.mutation<
      PostApiV1EhsObservationsRecordApiResponse,
      PostApiV1EhsObservationsRecordApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "ehs/observation", id: "LIST" }, { type: "ehs", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/observations/record`,
        method: "POST",
        body: queryArg.domainEntitiesEhsRecordEhsReportRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsObservationsByIdOwnReport: build.mutation<
      PutApiV1EhsObservationsByIdOwnReportApiResponse,
      PutApiV1EhsObservationsByIdOwnReportApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/observation", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/observation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/observations/${queryArg.id}/own-report`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsReportEhsRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsObservationsById: build.query<
      GetApiV1EhsObservationsByIdApiResponse,
      GetApiV1EhsObservationsByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/observation", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/observations/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsObservationsById: build.mutation<
      PutApiV1EhsObservationsByIdApiResponse,
      PutApiV1EhsObservationsByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/observation", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/observation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/observations/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsSaveEhsReportRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsObservationsByIdHistory: build.query<
      GetApiV1EhsObservationsByIdHistoryApiResponse,
      GetApiV1EhsObservationsByIdHistoryApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/observation", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/observations/${queryArg.id}/history`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsObservationsByIdStart: build.mutation<
      PutApiV1EhsObservationsByIdStartApiResponse,
      PutApiV1EhsObservationsByIdStartApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/observation", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/observation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/observations/${queryArg.id}/start`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsVersionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsObservationsByIdMakeIncident: build.mutation<
      PutApiV1EhsObservationsByIdMakeIncidentApiResponse,
      PutApiV1EhsObservationsByIdMakeIncidentApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/observation", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/observation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/observations/${queryArg.id}/make-incident`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsVersionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1EhsObservationsByIdPeople: build.mutation<
      PostApiV1EhsObservationsByIdPeopleApiResponse,
      PostApiV1EhsObservationsByIdPeopleApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/observation", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/observation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/observations/${queryArg.id}/people`,
        method: "POST",
        body: queryArg.domainEntitiesEhsSaveEhsObservationPersonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsObservationsByIdPeopleAndPersonId: build.mutation<
      PutApiV1EhsObservationsByIdPeopleAndPersonIdApiResponse,
      PutApiV1EhsObservationsByIdPeopleAndPersonIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/observation", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/observation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/observations/${queryArg.id}/people/${queryArg.personId}`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsSaveEhsObservationPersonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    deleteApiV1EhsObservationsByIdPeopleAndPersonId: build.mutation<
      DeleteApiV1EhsObservationsByIdPeopleAndPersonIdApiResponse,
      DeleteApiV1EhsObservationsByIdPeopleAndPersonIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/observation", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/observation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/observations/${queryArg.id}/people/${queryArg.personId}`,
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
    putApiV1EhsObservationsByIdRequestClosure: build.mutation<
      PutApiV1EhsObservationsByIdRequestClosureApiResponse,
      PutApiV1EhsObservationsByIdRequestClosureApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/observation", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/observation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/observations/${queryArg.id}/request-closure`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsVersionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsObservationsByIdClose: build.mutation<
      PutApiV1EhsObservationsByIdCloseApiResponse,
      PutApiV1EhsObservationsByIdCloseApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/observation", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/observation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/observations/${queryArg.id}/close`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsVersionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsObservationsByIdReturn: build.mutation<
      PutApiV1EhsObservationsByIdReturnApiResponse,
      PutApiV1EhsObservationsByIdReturnApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/observation", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/observation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/observations/${queryArg.id}/return`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsObservationsByIdReopen: build.mutation<
      PutApiV1EhsObservationsByIdReopenApiResponse,
      PutApiV1EhsObservationsByIdReopenApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/observation", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/observation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/observations/${queryArg.id}/reopen`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsObservationsByIdCancel: build.mutation<
      PutApiV1EhsObservationsByIdCancelApiResponse,
      PutApiV1EhsObservationsByIdCancelApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/observation", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/observation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/observations/${queryArg.id}/cancel`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1EhsIncidentsByIdPrint: build.mutation<
      PostApiV1EhsIncidentsByIdPrintApiResponse,
      PostApiV1EhsIncidentsByIdPrintApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/incident", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/incident", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/incidents/${queryArg.id}/print`,
        method: "POST",
        body: queryArg.domainEntitiesEhsPrintEhsRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1EhsObservationsByIdPrint: build.mutation<
      PostApiV1EhsObservationsByIdPrintApiResponse,
      PostApiV1EhsObservationsByIdPrintApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/observation", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/observation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/observations/${queryArg.id}/print`,
        method: "POST",
        body: queryArg.domainEntitiesEhsPrintEhsRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1EhsInspectionsByIdPrint: build.mutation<
      PostApiV1EhsInspectionsByIdPrintApiResponse,
      PostApiV1EhsInspectionsByIdPrintApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/inspection", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/inspection", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/inspections/${queryArg.id}/print`,
        method: "POST",
        body: queryArg.domainEntitiesEhsPrintEhsRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1EhsAuditsByIdPrint: build.mutation<
      PostApiV1EhsAuditsByIdPrintApiResponse,
      PostApiV1EhsAuditsByIdPrintApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/audit", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/audit", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/audits/${queryArg.id}/print`,
        method: "POST",
        body: queryArg.domainEntitiesEhsPrintEhsRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsRegulations: build.query<
      GetApiV1EhsRegulationsApiResponse,
      GetApiV1EhsRegulationsApiArg
    >({
      providesTags: [{ type: "ehs/regulation", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/regulations`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          search: queryArg.search,
          status: queryArg.status,
          checkDue: queryArg.checkDue,
          typeId: queryArg.typeId,
          governingBodyId: queryArg.governingBodyId,
          siteId: queryArg.siteId,
          responsibleId: queryArg.responsibleId,
          ended: queryArg.ended,
        },
      }),
    }),
    postApiV1EhsRegulations: build.mutation<
      PostApiV1EhsRegulationsApiResponse,
      PostApiV1EhsRegulationsApiArg
    >({
      invalidatesTags: (_result, error) => (error ? [] : [{ type: "ehs/regulation", id: "LIST" }, { type: "ehs", id: "LIST" }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/regulations`,
        method: "POST",
        body: queryArg.domainEntitiesEhsSaveEhsRegulationRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsRegulationsOptions: build.query<
      GetApiV1EhsRegulationsOptionsApiResponse,
      GetApiV1EhsRegulationsOptionsApiArg
    >({
      providesTags: [{ type: "ehs/regulation", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/regulations/options`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsRegulationsById: build.query<
      GetApiV1EhsRegulationsByIdApiResponse,
      GetApiV1EhsRegulationsByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/regulation", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/regulations/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsRegulationsById: build.mutation<
      PutApiV1EhsRegulationsByIdApiResponse,
      PutApiV1EhsRegulationsByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/regulation", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/regulation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/regulations/${queryArg.id}`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsUpdateEhsRegulationRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    deleteApiV1EhsRegulationsById: build.mutation<
      DeleteApiV1EhsRegulationsByIdApiResponse,
      DeleteApiV1EhsRegulationsByIdApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/regulation", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/regulation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/regulations/${queryArg.id}`,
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
    getApiV1EhsRegulationsByIdHistory: build.query<
      GetApiV1EhsRegulationsByIdHistoryApiResponse,
      GetApiV1EhsRegulationsByIdHistoryApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/regulation", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/regulations/${queryArg.id}/history`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsRegulationsByIdEnd: build.mutation<
      PutApiV1EhsRegulationsByIdEndApiResponse,
      PutApiV1EhsRegulationsByIdEndApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/regulation", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/regulation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/regulations/${queryArg.id}/end`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsRegulationsByIdResume: build.mutation<
      PutApiV1EhsRegulationsByIdResumeApiResponse,
      PutApiV1EhsRegulationsByIdResumeApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/regulation", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/regulation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/regulations/${queryArg.id}/resume`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsReasonRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1EhsRegulationsByIdAssessments: build.mutation<
      PostApiV1EhsRegulationsByIdAssessmentsApiResponse,
      PostApiV1EhsRegulationsByIdAssessmentsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/regulation", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/regulation", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/regulations/${queryArg.id}/assessments`,
        method: "POST",
        body: queryArg.domainEntitiesEhsCreateEhsAssessmentRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsMyWorkReports: build.query<
      GetApiV1EhsMyWorkReportsApiResponse,
      GetApiV1EhsMyWorkReportsApiArg
    >({
      providesTags: [{ type: "ehs/my-work", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/my-work/reports`,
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
    getApiV1EhsMyWorkReportsById: build.query<
      GetApiV1EhsMyWorkReportsByIdApiResponse,
      GetApiV1EhsMyWorkReportsByIdApiArg
    >({
      providesTags: (_result, _error, queryArg) => [{ type: "ehs/my-work", id: queryArg.id }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/my-work/reports/${queryArg.id}`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsMyWorkActions: build.query<
      GetApiV1EhsMyWorkActionsApiResponse,
      GetApiV1EhsMyWorkActionsApiArg
    >({
      providesTags: [{ type: "ehs/my-work", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/my-work/actions`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          finished: queryArg.finished,
          page: queryArg.page,
          pageSize: queryArg.pageSize,
        },
      }),
    }),
    putApiV1EhsMyWorkActionsByIdStart: build.mutation<
      PutApiV1EhsMyWorkActionsByIdStartApiResponse,
      PutApiV1EhsMyWorkActionsByIdStartApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/my-work", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/my-work", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/my-work/actions/${queryArg.id}/start`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsEhsVersionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    putApiV1EhsMyWorkActionsByIdDone: build.mutation<
      PutApiV1EhsMyWorkActionsByIdDoneApiResponse,
      PutApiV1EhsMyWorkActionsByIdDoneApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/my-work", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/my-work", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/my-work/actions/${queryArg.id}/done`,
        method: "PUT",
        body: queryArg.domainEntitiesEhsFinishEhsActionRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    postApiV1EhsMyWorkActionsByIdComments: build.mutation<
      PostApiV1EhsMyWorkActionsByIdCommentsApiResponse,
      PostApiV1EhsMyWorkActionsByIdCommentsApiArg
    >({
      invalidatesTags: (_result, error, queryArg) => (error ? [] : [{ type: "ehs/my-work", id: "LIST" }, { type: "ehs", id: "LIST" }, { type: "ehs/my-work", id: queryArg.id }]),
      query: (queryArg) => ({
        url: `/api/v1/ehs/my-work/actions/${queryArg.id}/comments`,
        method: "POST",
        body: queryArg.domainEntitiesEhsAddEhsCommentRequest,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsOverview: build.query<
      GetApiV1EhsOverviewApiResponse,
      GetApiV1EhsOverviewApiArg
    >({
      providesTags: [{ type: "ehs/overview", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/overview`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsOverviewRecords: build.query<
      GetApiV1EhsOverviewRecordsApiResponse,
      GetApiV1EhsOverviewRecordsApiArg
    >({
      providesTags: [{ type: "ehs/overview", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/overview/records`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
        params: {
          page: queryArg.page,
          pageSize: queryArg.pageSize,
          kind: queryArg.kind,
          status: queryArg.status,
          overdue: queryArg.overdue,
        },
      }),
    }),
    getApiV1EhsOptions: build.query<
      GetApiV1EhsOptionsApiResponse,
      GetApiV1EhsOptionsApiArg
    >({
      providesTags: [{ type: "ehs/option", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/options`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
    getApiV1EhsPeople: build.query<
      GetApiV1EhsPeopleApiResponse,
      GetApiV1EhsPeopleApiArg
    >({
      providesTags: [{ type: "ehs/people", id: "LIST" }, { type: "ehs", id: "LIST" }],
      query: (queryArg) => ({
        url: `/api/v1/ehs/people`,
        headers: {
          Module: queryArg["module"],
          SubModule: queryArg.subModule,
        },
      }),
    }),
  }),
  overrideExisting: false,
});
export { injectedRtkApi as ehsApi };
export type GetApiV1EhsActionsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesEhsEhsActionLineDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1EhsActionsApiArg = {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: DomainEntitiesEhsEhsActionStatus;
  overdue?: boolean;
  responsibleId?: string;
  siteId?: string;
  from?: string;
  to?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1EhsActionsApiResponse = /** status 200 OK */ string;
export type PostApiV1EhsActionsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsCreateEhsActionRequest: DomainEntitiesEhsCreateEhsActionRequest;
};
export type GetApiV1EhsActionsOfReportByReportIdApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsActionLineDto[];
export type GetApiV1EhsActionsOfReportByReportIdApiArg = {
  reportId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsActionsOfInspectionByInspectionIdApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsActionLineDto[];
export type GetApiV1EhsActionsOfInspectionByInspectionIdApiArg = {
  inspectionId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsActionsOfAuditByAuditIdApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsActionLineDto[];
export type GetApiV1EhsActionsOfAuditByAuditIdApiArg = {
  auditId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsActionsOfRegulationByRegulationIdApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsActionLineDto[];
export type GetApiV1EhsActionsOfRegulationByRegulationIdApiArg = {
  regulationId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsActionsOfLicenceByLicenceIdApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsActionLineDto[];
export type GetApiV1EhsActionsOfLicenceByLicenceIdApiArg = {
  licenceId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsActionsByIdApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsActionDto;
export type GetApiV1EhsActionsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1EhsActionsByIdApiResponse = void;
export type PutApiV1EhsActionsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsUpdateEhsActionRequest: DomainEntitiesEhsUpdateEhsActionRequest;
};
export type GetApiV1EhsActionsPeopleApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsPersonChoiceDto[];
export type GetApiV1EhsActionsPeopleApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1EhsActionsByIdCloseApiResponse = void;
export type PutApiV1EhsActionsByIdCloseApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsVersionRequest: DomainEntitiesEhsEhsVersionRequest;
};
export type PutApiV1EhsActionsByIdReturnApiResponse = void;
export type PutApiV1EhsActionsByIdReturnApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsReasonRequest: DomainEntitiesEhsEhsReasonRequest;
};
export type PutApiV1EhsActionsByIdCancelApiResponse = void;
export type PutApiV1EhsActionsByIdCancelApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsReasonRequest: DomainEntitiesEhsEhsReasonRequest;
};
export type PostApiV1EhsActionsByIdCommentsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1EhsActionsByIdCommentsApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsAddEhsCommentRequest: DomainEntitiesEhsAddEhsCommentRequest;
};
export type GetApiV1EhsAuditsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesEhsEhsAuditLineDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1EhsAuditsApiArg = {
  type?: DomainEntitiesEhsEhsAuditType;
  page?: number;
  pageSize?: number;
  search?: string;
  status?: DomainEntitiesEhsEhsInspectionStatus;
  overdue?: boolean;
  inspectorId?: string;
  siteId?: string;
  from?: string;
  to?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1EhsAuditsApiResponse = /** status 200 OK */ string;
export type PostApiV1EhsAuditsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsCreateEhsAuditRequest: DomainEntitiesEhsCreateEhsAuditRequest;
};
export type GetApiV1EhsAuditsByIdApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsAuditDto;
export type GetApiV1EhsAuditsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1EhsAuditsByIdApiResponse = void;
export type PutApiV1EhsAuditsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsUpdateEhsAuditRequest: DomainEntitiesEhsUpdateEhsAuditRequest;
};
export type GetApiV1EhsAuditsByIdHistoryApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsHistoryDto[];
export type GetApiV1EhsAuditsByIdHistoryApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsAuditsChecklistsApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsChoiceDto[];
export type GetApiV1EhsAuditsChecklistsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsAuditsPeopleApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsPersonChoiceDto[];
export type GetApiV1EhsAuditsPeopleApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1EhsAuditsByIdReturnApiResponse = void;
export type PutApiV1EhsAuditsByIdReturnApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsReasonRequest: DomainEntitiesEhsEhsReasonRequest;
};
export type PutApiV1EhsAuditsByIdCancelApiResponse = void;
export type PutApiV1EhsAuditsByIdCancelApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsReasonRequest: DomainEntitiesEhsEhsReasonRequest;
};
export type PutApiV1EhsAuditsByIdRequestClosureApiResponse = void;
export type PutApiV1EhsAuditsByIdRequestClosureApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsVersionRequest: DomainEntitiesEhsEhsVersionRequest;
};
export type PutApiV1EhsAuditsByIdCloseApiResponse = void;
export type PutApiV1EhsAuditsByIdCloseApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsVersionRequest: DomainEntitiesEhsEhsVersionRequest;
};
export type PutApiV1EhsAuditsByIdReturnClosureApiResponse = void;
export type PutApiV1EhsAuditsByIdReturnClosureApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsReasonRequest: DomainEntitiesEhsEhsReasonRequest;
};
export type PutApiV1EhsAuditsByIdReopenApiResponse = void;
export type PutApiV1EhsAuditsByIdReopenApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsReasonRequest: DomainEntitiesEhsEhsReasonRequest;
};
export type GetApiV1EhsMyWorkAuditsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesEhsEhsAuditLineDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1EhsMyWorkAuditsApiArg = {
  finished?: boolean;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsMyWorkAuditsByIdApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsAuditDto;
export type GetApiV1EhsMyWorkAuditsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1EhsMyWorkAuditsByIdAnswersApiResponse = void;
export type PutApiV1EhsMyWorkAuditsByIdAnswersApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsSaveEhsAuditAnswersRequest: DomainEntitiesEhsSaveEhsAuditAnswersRequest;
};
export type PutApiV1EhsMyWorkAuditsByIdSubmitApiResponse = void;
export type PutApiV1EhsMyWorkAuditsByIdSubmitApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsSubmitEhsAuditRequest: DomainEntitiesEhsSubmitEhsAuditRequest;
};
export type GetApiV1EhsCertificatesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesEhsEhsCertificateDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1EhsCertificatesApiArg = {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  skillId?: string;
  departmentId?: string;
  state?: DomainEntitiesStaffTrainingTrainingState;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1EhsCertificatesApiResponse = /** status 200 OK */ string[];
export type PostApiV1EhsCertificatesApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesStaffTrainingCreateTrainingRecordsRequest: DomainEntitiesStaffTrainingCreateTrainingRecordsRequest;
};
export type GetApiV1EhsCertificatesOptionsApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsCertificateOptionsDto;
export type GetApiV1EhsCertificatesOptionsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsCertificatesPeopleApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsPersonChoiceDto[];
export type GetApiV1EhsCertificatesPeopleApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1EhsCertificatesByIdWithdrawApiResponse = void;
export type PutApiV1EhsCertificatesByIdWithdrawApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesStaffTrainingWithdrawTrainingRecordRequest: DomainEntitiesStaffTrainingWithdrawTrainingRecordRequest;
};
export type GetApiV1EhsMyWorkCertificatesApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsOwnCertificateDto[];
export type GetApiV1EhsMyWorkCertificatesApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsChecklistsApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsChecklistLineDto[];
export type GetApiV1EhsChecklistsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1EhsChecklistsApiResponse = /** status 200 OK */ string;
export type PostApiV1EhsChecklistsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsSaveEhsChecklistRequest: DomainEntitiesEhsSaveEhsChecklistRequest;
};
export type GetApiV1EhsChecklistsByIdApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsChecklistDto;
export type GetApiV1EhsChecklistsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1EhsChecklistsByIdApiResponse = void;
export type PutApiV1EhsChecklistsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsSaveEhsChecklistRequest: DomainEntitiesEhsSaveEhsChecklistRequest;
};
export type DeleteApiV1EhsChecklistsByIdApiResponse = void;
export type DeleteApiV1EhsChecklistsByIdApiArg = {
  id: string;
  version?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsChecklistsByIdHistoryApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsHistoryDto[];
export type GetApiV1EhsChecklistsByIdHistoryApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsListsByKindApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsListItemDto[];
export type GetApiV1EhsListsByKindApiArg = {
  kind: DomainEntitiesEhsEhsListKind;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1EhsListsApiResponse = /** status 200 OK */ string;
export type PostApiV1EhsListsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsCreateEhsListItemRequest: DomainEntitiesEhsCreateEhsListItemRequest;
};
export type PutApiV1EhsListsItemsByIdApiResponse = void;
export type PutApiV1EhsListsItemsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsUpdateEhsListItemRequest: DomainEntitiesEhsUpdateEhsListItemRequest;
};
export type DeleteApiV1EhsListsItemsByIdApiResponse = void;
export type DeleteApiV1EhsListsItemsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsRulesApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsRulesDto;
export type GetApiV1EhsRulesApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1EhsRulesApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsRulesDto;
export type PutApiV1EhsRulesApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsRulesDto: DomainEntitiesEhsEhsRulesDto;
};
export type PostApiV1EhsFilesByOwnerAndRecordIdApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsFileDto;
export type PostApiV1EhsFilesByOwnerAndRecordIdApiArg = {
  owner: DomainEntitiesEhsEhsFileOwner;
  recordId: string;
  showsInjury?: boolean;
  commentId?: string;
  questionId?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  body: {
    file?: Blob;
  };
};
export type GetApiV1EhsFilesByIdApiResponse = /** status 200 OK */ Blob;
export type GetApiV1EhsFilesByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type DeleteApiV1EhsFilesByIdApiResponse = void;
export type DeleteApiV1EhsFilesByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsFindingsOfReportByReportIdApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsFindingDto[];
export type GetApiV1EhsFindingsOfReportByReportIdApiArg = {
  reportId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsFindingsOfInspectionByInspectionIdApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsFindingDto[];
export type GetApiV1EhsFindingsOfInspectionByInspectionIdApiArg = {
  inspectionId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsFindingsOfAuditByAuditIdApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsFindingDto[];
export type GetApiV1EhsFindingsOfAuditByAuditIdApiArg = {
  auditId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1EhsFindingsApiResponse = /** status 200 OK */ string;
export type PostApiV1EhsFindingsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsCreateEhsFindingRequest: DomainEntitiesEhsCreateEhsFindingRequest;
};
export type PutApiV1EhsFindingsByIdApiResponse = void;
export type PutApiV1EhsFindingsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsSaveEhsFindingRequest: DomainEntitiesEhsSaveEhsFindingRequest;
};
export type DeleteApiV1EhsFindingsByIdApiResponse = void;
export type DeleteApiV1EhsFindingsByIdApiArg = {
  id: string;
  version?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsHoursByYearApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsHoursYearDto;
export type GetApiV1EhsHoursByYearApiArg = {
  year: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsHoursByYearAndMonthClockedApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsClockedHoursDto;
export type GetApiV1EhsHoursByYearAndMonthClockedApiArg = {
  year: number;
  month: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1EhsHoursApiResponse = /** status 200 OK */ number;
export type PutApiV1EhsHoursApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsSaveEhsHoursRequest: DomainEntitiesEhsSaveEhsHoursRequest;
};
export type PostApiV1EhsIncidentsApiResponse = /** status 200 OK */ string;
export type PostApiV1EhsIncidentsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsReportEhsRequest: DomainEntitiesEhsReportEhsRequest;
};
export type GetApiV1EhsIncidentsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesEhsEhsReportLineDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1EhsIncidentsApiArg = {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: DomainEntitiesEhsEhsReportStatus;
  typeId?: string;
  severityId?: string;
  siteId?: string;
  from?: string;
  before?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1EhsIncidentsRecordApiResponse =
  /** status 200 OK */ string;
export type PostApiV1EhsIncidentsRecordApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsRecordEhsReportRequest: DomainEntitiesEhsRecordEhsReportRequest;
};
export type PutApiV1EhsIncidentsByIdOwnReportApiResponse = void;
export type PutApiV1EhsIncidentsByIdOwnReportApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsReportEhsRequest: DomainEntitiesEhsReportEhsRequest;
};
export type GetApiV1EhsIncidentsByIdApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsReportDto;
export type GetApiV1EhsIncidentsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1EhsIncidentsByIdApiResponse = void;
export type PutApiV1EhsIncidentsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsSaveEhsReportRequest: DomainEntitiesEhsSaveEhsReportRequest;
};
export type GetApiV1EhsIncidentsByIdHistoryApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsHistoryDto[];
export type GetApiV1EhsIncidentsByIdHistoryApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1EhsIncidentsByIdStartApiResponse = void;
export type PutApiV1EhsIncidentsByIdStartApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsVersionRequest: DomainEntitiesEhsEhsVersionRequest;
};
export type PostApiV1EhsIncidentsByIdInvolvedApiResponse = void;
export type PostApiV1EhsIncidentsByIdInvolvedApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsSaveEhsInvolvedRequest: DomainEntitiesEhsSaveEhsInvolvedRequest;
};
export type PutApiV1EhsIncidentsByIdInvolvedAndPersonIdApiResponse = void;
export type PutApiV1EhsIncidentsByIdInvolvedAndPersonIdApiArg = {
  id: string;
  personId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsSaveEhsInvolvedRequest: DomainEntitiesEhsSaveEhsInvolvedRequest;
};
export type DeleteApiV1EhsIncidentsByIdInvolvedAndPersonIdApiResponse = void;
export type DeleteApiV1EhsIncidentsByIdInvolvedAndPersonIdApiArg = {
  id: string;
  personId: string;
  version?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsIncidentsByIdCostsApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsIncidentCostsDto;
export type GetApiV1EhsIncidentsByIdCostsApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1EhsIncidentsByIdCostsApiResponse = void;
export type PostApiV1EhsIncidentsByIdCostsApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsSaveEhsIncidentCostRequest: DomainEntitiesEhsSaveEhsIncidentCostRequest;
};
export type PutApiV1EhsIncidentsByIdCostsAndCostIdApiResponse = void;
export type PutApiV1EhsIncidentsByIdCostsAndCostIdApiArg = {
  id: string;
  costId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsSaveEhsIncidentCostRequest: DomainEntitiesEhsSaveEhsIncidentCostRequest;
};
export type DeleteApiV1EhsIncidentsByIdCostsAndCostIdApiResponse = void;
export type DeleteApiV1EhsIncidentsByIdCostsAndCostIdApiArg = {
  id: string;
  costId: string;
  version?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1EhsIncidentsByIdWitnessesApiResponse = void;
export type PostApiV1EhsIncidentsByIdWitnessesApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsSaveEhsWitnessRequest: DomainEntitiesEhsSaveEhsWitnessRequest;
};
export type PutApiV1EhsIncidentsByIdWitnessesAndPersonIdApiResponse = void;
export type PutApiV1EhsIncidentsByIdWitnessesAndPersonIdApiArg = {
  id: string;
  personId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsSaveEhsWitnessRequest: DomainEntitiesEhsSaveEhsWitnessRequest;
};
export type DeleteApiV1EhsIncidentsByIdWitnessesAndPersonIdApiResponse = void;
export type DeleteApiV1EhsIncidentsByIdWitnessesAndPersonIdApiArg = {
  id: string;
  personId: string;
  version?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1EhsIncidentsByIdRequestClosureApiResponse = void;
export type PutApiV1EhsIncidentsByIdRequestClosureApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsVersionRequest: DomainEntitiesEhsEhsVersionRequest;
};
export type PutApiV1EhsIncidentsByIdCloseApiResponse = void;
export type PutApiV1EhsIncidentsByIdCloseApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsVersionRequest: DomainEntitiesEhsEhsVersionRequest;
};
export type PutApiV1EhsIncidentsByIdReturnApiResponse = void;
export type PutApiV1EhsIncidentsByIdReturnApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsReasonRequest: DomainEntitiesEhsEhsReasonRequest;
};
export type PutApiV1EhsIncidentsByIdReopenApiResponse = void;
export type PutApiV1EhsIncidentsByIdReopenApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsReasonRequest: DomainEntitiesEhsEhsReasonRequest;
};
export type PutApiV1EhsIncidentsByIdCancelApiResponse = void;
export type PutApiV1EhsIncidentsByIdCancelApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsReasonRequest: DomainEntitiesEhsEhsReasonRequest;
};
export type GetApiV1EhsInspectionsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesEhsEhsInspectionLineDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1EhsInspectionsApiArg = {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: DomainEntitiesEhsEhsInspectionStatus;
  overdue?: boolean;
  inspectorId?: string;
  siteId?: string;
  from?: string;
  to?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1EhsInspectionsApiResponse = /** status 200 OK */ string;
export type PostApiV1EhsInspectionsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsCreateEhsInspectionRequest: DomainEntitiesEhsCreateEhsInspectionRequest;
};
export type GetApiV1EhsInspectionsByIdApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsInspectionDto;
export type GetApiV1EhsInspectionsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1EhsInspectionsByIdApiResponse = void;
export type PutApiV1EhsInspectionsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsUpdateEhsInspectionRequest: DomainEntitiesEhsUpdateEhsInspectionRequest;
};
export type GetApiV1EhsInspectionsByIdHistoryApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsHistoryDto[];
export type GetApiV1EhsInspectionsByIdHistoryApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsInspectionsChecklistsApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsChoiceDto[];
export type GetApiV1EhsInspectionsChecklistsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsInspectionsPeopleApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsPersonChoiceDto[];
export type GetApiV1EhsInspectionsPeopleApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1EhsInspectionsByIdReturnApiResponse = void;
export type PutApiV1EhsInspectionsByIdReturnApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsReasonRequest: DomainEntitiesEhsEhsReasonRequest;
};
export type PutApiV1EhsInspectionsByIdCancelApiResponse = void;
export type PutApiV1EhsInspectionsByIdCancelApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsReasonRequest: DomainEntitiesEhsEhsReasonRequest;
};
export type PutApiV1EhsInspectionsByIdRequestClosureApiResponse = void;
export type PutApiV1EhsInspectionsByIdRequestClosureApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsVersionRequest: DomainEntitiesEhsEhsVersionRequest;
};
export type PutApiV1EhsInspectionsByIdCloseApiResponse = void;
export type PutApiV1EhsInspectionsByIdCloseApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsVersionRequest: DomainEntitiesEhsEhsVersionRequest;
};
export type PutApiV1EhsInspectionsByIdReturnClosureApiResponse = void;
export type PutApiV1EhsInspectionsByIdReturnClosureApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsReasonRequest: DomainEntitiesEhsEhsReasonRequest;
};
export type PutApiV1EhsInspectionsByIdReopenApiResponse = void;
export type PutApiV1EhsInspectionsByIdReopenApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsReasonRequest: DomainEntitiesEhsEhsReasonRequest;
};
export type GetApiV1EhsMyWorkInspectionsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesEhsEhsInspectionLineDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1EhsMyWorkInspectionsApiArg = {
  finished?: boolean;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsMyWorkInspectionsByIdApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsInspectionDto;
export type GetApiV1EhsMyWorkInspectionsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1EhsMyWorkInspectionsByIdAnswersApiResponse = void;
export type PutApiV1EhsMyWorkInspectionsByIdAnswersApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsSaveEhsAnswersRequest: DomainEntitiesEhsSaveEhsAnswersRequest;
};
export type PutApiV1EhsMyWorkInspectionsByIdSubmitApiResponse = void;
export type PutApiV1EhsMyWorkInspectionsByIdSubmitApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsSaveEhsAnswersRequest: DomainEntitiesEhsSaveEhsAnswersRequest;
};
export type GetApiV1EhsLicencesApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesEhsEhsLicenceLineDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1EhsLicencesApiArg = {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: DomainEntitiesEhsEhsLicenceStatus;
  regulationId?: string;
  issuedById?: string;
  siteId?: string;
  responsibleId?: string;
  ended?: boolean;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1EhsLicencesApiResponse = /** status 200 OK */ string;
export type PostApiV1EhsLicencesApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsSaveEhsLicenceRequest: DomainEntitiesEhsSaveEhsLicenceRequest;
};
export type GetApiV1EhsLicencesOptionsApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsLicenceOptionsDto;
export type GetApiV1EhsLicencesOptionsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsLicencesByIdApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsLicenceDto;
export type GetApiV1EhsLicencesByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1EhsLicencesByIdApiResponse = void;
export type PutApiV1EhsLicencesByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsUpdateEhsLicenceRequest: DomainEntitiesEhsUpdateEhsLicenceRequest;
};
export type DeleteApiV1EhsLicencesByIdApiResponse = void;
export type DeleteApiV1EhsLicencesByIdApiArg = {
  id: string;
  version?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsLicencesByIdHistoryApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsHistoryDto[];
export type GetApiV1EhsLicencesByIdHistoryApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1EhsLicencesByIdEndApiResponse = void;
export type PutApiV1EhsLicencesByIdEndApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsReasonRequest: DomainEntitiesEhsEhsReasonRequest;
};
export type PutApiV1EhsLicencesByIdResumeApiResponse = void;
export type PutApiV1EhsLicencesByIdResumeApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsReasonRequest: DomainEntitiesEhsEhsReasonRequest;
};
export type PostApiV1EhsLicencesByIdTermsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1EhsLicencesByIdTermsApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsCreateEhsLicenceTermRequest: DomainEntitiesEhsCreateEhsLicenceTermRequest;
};
export type PutApiV1EhsLicencesByIdRenewalAppliedApiResponse = void;
export type PutApiV1EhsLicencesByIdRenewalAppliedApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsRenewalAppliedRequest: DomainEntitiesEhsEhsRenewalAppliedRequest;
};
export type PutApiV1EhsLicencesByIdTermsAndTermIdWithdrawApiResponse = void;
export type PutApiV1EhsLicencesByIdTermsAndTermIdWithdrawApiArg = {
  id: string;
  termId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsReasonRequest: DomainEntitiesEhsEhsReasonRequest;
};
export type PostApiV1EhsObservationsApiResponse = /** status 200 OK */ string;
export type PostApiV1EhsObservationsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsReportEhsRequest: DomainEntitiesEhsReportEhsRequest;
};
export type GetApiV1EhsObservationsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesEhsEhsReportLineDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1EhsObservationsApiArg = {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: DomainEntitiesEhsEhsReportStatus;
  typeId?: string;
  severityId?: string;
  siteId?: string;
  from?: string;
  before?: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1EhsObservationsRecordApiResponse =
  /** status 200 OK */ string;
export type PostApiV1EhsObservationsRecordApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsRecordEhsReportRequest: DomainEntitiesEhsRecordEhsReportRequest;
};
export type PutApiV1EhsObservationsByIdOwnReportApiResponse = void;
export type PutApiV1EhsObservationsByIdOwnReportApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsReportEhsRequest: DomainEntitiesEhsReportEhsRequest;
};
export type GetApiV1EhsObservationsByIdApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsReportDto;
export type GetApiV1EhsObservationsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1EhsObservationsByIdApiResponse = void;
export type PutApiV1EhsObservationsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsSaveEhsReportRequest: DomainEntitiesEhsSaveEhsReportRequest;
};
export type GetApiV1EhsObservationsByIdHistoryApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsHistoryDto[];
export type GetApiV1EhsObservationsByIdHistoryApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1EhsObservationsByIdStartApiResponse = void;
export type PutApiV1EhsObservationsByIdStartApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsVersionRequest: DomainEntitiesEhsEhsVersionRequest;
};
export type PutApiV1EhsObservationsByIdMakeIncidentApiResponse = void;
export type PutApiV1EhsObservationsByIdMakeIncidentApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsVersionRequest: DomainEntitiesEhsEhsVersionRequest;
};
export type PostApiV1EhsObservationsByIdPeopleApiResponse = void;
export type PostApiV1EhsObservationsByIdPeopleApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsSaveEhsObservationPersonRequest: DomainEntitiesEhsSaveEhsObservationPersonRequest;
};
export type PutApiV1EhsObservationsByIdPeopleAndPersonIdApiResponse = void;
export type PutApiV1EhsObservationsByIdPeopleAndPersonIdApiArg = {
  id: string;
  personId: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsSaveEhsObservationPersonRequest: DomainEntitiesEhsSaveEhsObservationPersonRequest;
};
export type DeleteApiV1EhsObservationsByIdPeopleAndPersonIdApiResponse = void;
export type DeleteApiV1EhsObservationsByIdPeopleAndPersonIdApiArg = {
  id: string;
  personId: string;
  version?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1EhsObservationsByIdRequestClosureApiResponse = void;
export type PutApiV1EhsObservationsByIdRequestClosureApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsVersionRequest: DomainEntitiesEhsEhsVersionRequest;
};
export type PutApiV1EhsObservationsByIdCloseApiResponse = void;
export type PutApiV1EhsObservationsByIdCloseApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsVersionRequest: DomainEntitiesEhsEhsVersionRequest;
};
export type PutApiV1EhsObservationsByIdReturnApiResponse = void;
export type PutApiV1EhsObservationsByIdReturnApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsReasonRequest: DomainEntitiesEhsEhsReasonRequest;
};
export type PutApiV1EhsObservationsByIdReopenApiResponse = void;
export type PutApiV1EhsObservationsByIdReopenApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsReasonRequest: DomainEntitiesEhsEhsReasonRequest;
};
export type PutApiV1EhsObservationsByIdCancelApiResponse = void;
export type PutApiV1EhsObservationsByIdCancelApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsReasonRequest: DomainEntitiesEhsEhsReasonRequest;
};
export type PostApiV1EhsIncidentsByIdPrintApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsReportPrintDto;
export type PostApiV1EhsIncidentsByIdPrintApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsPrintEhsRequest: DomainEntitiesEhsPrintEhsRequest;
};
export type PostApiV1EhsObservationsByIdPrintApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsReportPrintDto;
export type PostApiV1EhsObservationsByIdPrintApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsPrintEhsRequest: DomainEntitiesEhsPrintEhsRequest;
};
export type PostApiV1EhsInspectionsByIdPrintApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsInspectionPrintDto;
export type PostApiV1EhsInspectionsByIdPrintApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsPrintEhsRequest: DomainEntitiesEhsPrintEhsRequest;
};
export type PostApiV1EhsAuditsByIdPrintApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsAuditPrintDto;
export type PostApiV1EhsAuditsByIdPrintApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsPrintEhsRequest: DomainEntitiesEhsPrintEhsRequest;
};
export type GetApiV1EhsRegulationsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesEhsEhsRegulationLineDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1EhsRegulationsApiArg = {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: DomainEntitiesEhsEhsRegulationStatus;
  checkDue?: boolean;
  typeId?: string;
  governingBodyId?: string;
  siteId?: string;
  responsibleId?: string;
  ended?: boolean;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PostApiV1EhsRegulationsApiResponse = /** status 200 OK */ string;
export type PostApiV1EhsRegulationsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsSaveEhsRegulationRequest: DomainEntitiesEhsSaveEhsRegulationRequest;
};
export type GetApiV1EhsRegulationsOptionsApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsRegulationOptionsDto;
export type GetApiV1EhsRegulationsOptionsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsRegulationsByIdApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsRegulationDto;
export type GetApiV1EhsRegulationsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1EhsRegulationsByIdApiResponse = void;
export type PutApiV1EhsRegulationsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsUpdateEhsRegulationRequest: DomainEntitiesEhsUpdateEhsRegulationRequest;
};
export type DeleteApiV1EhsRegulationsByIdApiResponse = void;
export type DeleteApiV1EhsRegulationsByIdApiArg = {
  id: string;
  version?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsRegulationsByIdHistoryApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsHistoryDto[];
export type GetApiV1EhsRegulationsByIdHistoryApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1EhsRegulationsByIdEndApiResponse = void;
export type PutApiV1EhsRegulationsByIdEndApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsReasonRequest: DomainEntitiesEhsEhsReasonRequest;
};
export type PutApiV1EhsRegulationsByIdResumeApiResponse = void;
export type PutApiV1EhsRegulationsByIdResumeApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsReasonRequest: DomainEntitiesEhsEhsReasonRequest;
};
export type PostApiV1EhsRegulationsByIdAssessmentsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1EhsRegulationsByIdAssessmentsApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsCreateEhsAssessmentRequest: DomainEntitiesEhsCreateEhsAssessmentRequest;
};
export type GetApiV1EhsMyWorkReportsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesEhsEhsReportLineDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1EhsMyWorkReportsApiArg = {
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsMyWorkReportsByIdApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsOwnReportDto;
export type GetApiV1EhsMyWorkReportsByIdApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsMyWorkActionsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesEhsEhsActionLineDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1EhsMyWorkActionsApiArg = {
  finished?: boolean;
  page?: number;
  pageSize?: number;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type PutApiV1EhsMyWorkActionsByIdStartApiResponse = void;
export type PutApiV1EhsMyWorkActionsByIdStartApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsEhsVersionRequest: DomainEntitiesEhsEhsVersionRequest;
};
export type PutApiV1EhsMyWorkActionsByIdDoneApiResponse = void;
export type PutApiV1EhsMyWorkActionsByIdDoneApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsFinishEhsActionRequest: DomainEntitiesEhsFinishEhsActionRequest;
};
export type PostApiV1EhsMyWorkActionsByIdCommentsApiResponse =
  /** status 200 OK */ string;
export type PostApiV1EhsMyWorkActionsByIdCommentsApiArg = {
  id: string;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
  domainEntitiesEhsAddEhsCommentRequest: DomainEntitiesEhsAddEhsCommentRequest;
};
export type GetApiV1EhsOverviewApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsOverviewDto;
export type GetApiV1EhsOverviewApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsOverviewRecordsApiResponse =
  /** status 200 OK */ AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesEhsEhsOverviewLineDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E;
export type GetApiV1EhsOverviewRecordsApiArg = {
  page?: number;
  pageSize?: number;
  kind?: DomainEntitiesEhsEhsReportKind;
  status?: DomainEntitiesEhsEhsReportStatus;
  overdue?: boolean;
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsOptionsApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsOptionsDto;
export type GetApiV1EhsOptionsApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type GetApiV1EhsPeopleApiResponse =
  /** status 200 OK */ DomainEntitiesEhsEhsPersonChoiceDto[];
export type GetApiV1EhsPeopleApiArg = {
  /** The module this request falls under */
  module?: string;
  /** The sub module this request falls under */
  subModule?: string;
};
export type DomainEntitiesEhsEhsActionStatus = 0 | 1 | 2 | 3 | 4;
export type DomainEntitiesEhsEhsReportKind = 0 | 1;
export type DomainEntitiesEhsEhsReportStatus = 0 | 1 | 2 | 3 | 4;
export type DomainEntitiesEhsEhsInspectionKind = 0 | 1;
export type DomainEntitiesEhsEhsInspectionStatus = 0 | 1 | 2 | 3 | 4 | 5;
export type DomainEntitiesEhsEhsActionLineDto = {
  id?: string;
  number?: string | null;
  title?: string | null;
  status?: DomainEntitiesEhsEhsActionStatus;
  dueDate?: string;
  overdue?: boolean;
  responsibleId?: string;
  responsible?: string | null;
  findingId?: string | null;
  reportId?: string | null;
  reportKind?: DomainEntitiesEhsEhsReportKind;
  reportNumber?: string | null;
  reportTitle?: string | null;
  reportStatus?: DomainEntitiesEhsEhsReportStatus;
  inspectionId?: string | null;
  inspectionKind?: DomainEntitiesEhsEhsInspectionKind;
  inspectionNumber?: string | null;
  inspectionTitle?: string | null;
  inspectionStatus?: DomainEntitiesEhsEhsInspectionStatus;
  regulationId?: string | null;
  regulationReference?: string | null;
  regulationTitle?: string | null;
  licenceId?: string | null;
  licenceName?: string | null;
  recordEnded?: boolean;
  site?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesEhsEhsActionLineDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesEhsEhsActionLineDto[] | null;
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
export type DomainEntitiesEhsCreateEhsActionRequest = {
  title?: string | null;
  description?: string | null;
  findingId?: string | null;
  responsibleId?: string;
  dueDate?: string;
  reportId?: string | null;
  inspectionId?: string | null;
  regulationId?: string | null;
  licenceId?: string | null;
};
export type DomainEntitiesEhsEhsReportFileDto = {
  id?: string;
  name?: string | null;
  contentType?: string | null;
  size?: number;
  showsInjury?: boolean;
  addedBy?: string | null;
  addedAt?: string;
};
export type DomainEntitiesEhsEhsCommentDto = {
  id?: string;
  text?: string | null;
  by?: string | null;
  at?: string;
  files?: DomainEntitiesEhsEhsReportFileDto[] | null;
};
export type DomainEntitiesEhsEhsHistoryDto = {
  id?: string;
  change?: string | null;
  part?: string | null;
  oldValue?: string | null;
  newValue?: string | null;
  reason?: string | null;
  by?: string | null;
  at?: string;
};
export type DomainEntitiesEhsEhsActionDto = {
  id?: string;
  number?: string | null;
  title?: string | null;
  status?: DomainEntitiesEhsEhsActionStatus;
  dueDate?: string;
  overdue?: boolean;
  responsibleId?: string;
  responsible?: string | null;
  findingId?: string | null;
  reportId?: string | null;
  reportKind?: DomainEntitiesEhsEhsReportKind;
  reportNumber?: string | null;
  reportTitle?: string | null;
  reportStatus?: DomainEntitiesEhsEhsReportStatus;
  inspectionId?: string | null;
  inspectionKind?: DomainEntitiesEhsEhsInspectionKind;
  inspectionNumber?: string | null;
  inspectionTitle?: string | null;
  inspectionStatus?: DomainEntitiesEhsEhsInspectionStatus;
  regulationId?: string | null;
  regulationReference?: string | null;
  regulationTitle?: string | null;
  licenceId?: string | null;
  licenceName?: string | null;
  recordEnded?: boolean;
  site?: string | null;
  description?: string | null;
  finding?: string | null;
  givenBy?: string | null;
  givenAt?: string;
  doneAt?: string | null;
  closedAt?: string | null;
  closedBy?: string | null;
  version?: number;
  isMine?: boolean;
  seesRecord?: boolean;
  mayCheck?: boolean;
  comments?: DomainEntitiesEhsEhsCommentDto[] | null;
  files?: DomainEntitiesEhsEhsReportFileDto[] | null;
  history?: DomainEntitiesEhsEhsHistoryDto[] | null;
};
export type DomainEntitiesEhsUpdateEhsActionRequest = {
  title?: string | null;
  description?: string | null;
  findingId?: string | null;
  responsibleId?: string;
  dueDate?: string;
  reason?: string | null;
  version?: number;
};
export type DomainEntitiesEhsEhsPersonChoiceDto = {
  id?: string;
  name?: string | null;
  department?: string | null;
};
export type DomainEntitiesEhsEhsVersionRequest = {
  version?: number;
};
export type DomainEntitiesEhsEhsReasonRequest = {
  reason?: string | null;
  version?: number;
};
export type DomainEntitiesEhsAddEhsCommentRequest = {
  text?: string | null;
};
export type DomainEntitiesEhsEhsChoiceDto = {
  id?: string;
  name?: string | null;
};
export type DomainEntitiesEhsEhsAuditType = 0 | 1 | 2;
export type DomainEntitiesEhsEhsAuditLineDto = {
  id?: string;
  number?: string | null;
  title?: string | null;
  checklistName?: string | null;
  inspectorId?: string;
  inspector?: string | null;
  sites?: DomainEntitiesEhsEhsChoiceDto[] | null;
  dueDate?: string;
  overdue?: boolean;
  status?: DomainEntitiesEhsEhsInspectionStatus;
  type?: DomainEntitiesEhsEhsAuditType;
  plannedFrom?: string;
  isLead?: boolean;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesEhsEhsAuditLineDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesEhsEhsAuditLineDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesEhsEhsOutsiderDto = {
  name?: string | null;
  organisation?: string | null;
};
export type DomainEntitiesEhsCreateEhsAuditRequest = {
  title?: string | null;
  siteIds?: string[] | null;
  inspectorId?: string;
  dueDate?: string;
  notes?: string | null;
  type?: DomainEntitiesEhsEhsAuditType;
  scope?: string | null;
  standard?: string | null;
  plannedFrom?: string;
  teamIds?: string[] | null;
  outsiders?: DomainEntitiesEhsEhsOutsiderDto[] | null;
  checklistId?: string | null;
};
export type DomainEntitiesEhsEhsQuestionType =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 100;
export type DomainEntitiesEhsEhsInspectionAnswerDto = {
  id?: string;
  section?: string | null;
  text?: string | null;
  type?: DomainEntitiesEhsEhsQuestionType;
  options?: string[] | null;
  required?: boolean;
  answer?: string | null;
  choices?: string[] | null;
  comment?: string | null;
  answeredBy?: string | null;
  answeredAt?: string | null;
  files?: DomainEntitiesEhsEhsReportFileDto[] | null;
  version?: number;
};
export type DomainEntitiesEhsEhsAuditDto = {
  id?: string;
  number?: string | null;
  title?: string | null;
  checklistName?: string | null;
  inspectorId?: string;
  inspector?: string | null;
  sites?: DomainEntitiesEhsEhsChoiceDto[] | null;
  dueDate?: string;
  overdue?: boolean;
  status?: DomainEntitiesEhsEhsInspectionStatus;
  notes?: string | null;
  createdBy?: string | null;
  createdAt?: string;
  submittedAt?: string | null;
  returnReason?: string | null;
  version?: number;
  isMine?: boolean;
  hasFollowUp?: boolean;
  questions?: DomainEntitiesEhsEhsInspectionAnswerDto[] | null;
  files?: DomainEntitiesEhsEhsReportFileDto[] | null;
  missingToClose?: string[] | null;
  closureRequestedAt?: string | null;
  closureRequestedBy?: string | null;
  mayDecideClosure?: boolean;
  closedAt?: string | null;
  closedBy?: string | null;
  statusReason?: string | null;
  type?: DomainEntitiesEhsEhsAuditType;
  plannedFrom?: string;
  isLead?: boolean;
  scope?: string | null;
  standard?: string | null;
  closingNotes?: string | null;
  team?: DomainEntitiesEhsEhsChoiceDto[] | null;
  outsiders?: DomainEntitiesEhsEhsOutsiderDto[] | null;
  notResponsible?: string[] | null;
};
export type DomainEntitiesEhsUpdateEhsAuditRequest = {
  title?: string | null;
  siteIds?: string[] | null;
  inspectorId?: string;
  dueDate?: string;
  notes?: string | null;
  type?: DomainEntitiesEhsEhsAuditType;
  scope?: string | null;
  standard?: string | null;
  plannedFrom?: string;
  teamIds?: string[] | null;
  outsiders?: DomainEntitiesEhsEhsOutsiderDto[] | null;
  reason?: string | null;
  version?: number;
};
export type DomainEntitiesEhsEhsAuditAnswerRequest = {
  questionId?: string;
  answer?: string | null;
  choices?: string[] | null;
  comment?: string | null;
  version?: number;
};
export type DomainEntitiesEhsSaveEhsAuditAnswersRequest = {
  answers?: DomainEntitiesEhsEhsAuditAnswerRequest[] | null;
};
export type DomainEntitiesEhsSubmitEhsAuditRequest = {
  answers?: DomainEntitiesEhsEhsAuditAnswerRequest[] | null;
  closingNotes?: string | null;
  version?: number;
};
export type DomainEntitiesStaffTrainingTrainingState = 0 | 1 | 2 | 3 | 4;
export type DomainEntitiesEhsEhsFileDto = {
  id?: string;
  name?: string | null;
  contentType?: string | null;
  size?: number;
  showsInjury?: boolean;
};
export type DomainEntitiesEhsEhsCertificateDto = {
  id?: string;
  skillId?: string;
  certificate?: string | null;
  completedOn?: string;
  expiresOn?: string | null;
  documentNumber?: string | null;
  issuedBy?: string | null;
  state?: DomainEntitiesStaffTrainingTrainingState;
  files?: DomainEntitiesEhsEhsFileDto[] | null;
  employeeId?: string;
  name?: string | null;
  department?: string | null;
  left?: boolean;
  trainer?: string | null;
  note?: string | null;
  recordedBy?: string | null;
  withdrawnReason?: string | null;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesEhsEhsCertificateDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesEhsEhsCertificateDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesStaffTrainingCreateTrainingRecordsRequest = {
  skillId?: string;
  employeeIds?: string[] | null;
  completedOn?: string;
  expiresOn?: string | null;
  trainer?: string | null;
  note?: string | null;
  documentNumber?: string | null;
  issuedBy?: string | null;
};
export type DomainEntitiesEhsEhsCertificateKindDto = {
  id?: string;
  name?: string | null;
  validMonths?: number | null;
  usuallyIssuedBy?: string | null;
};
export type DomainEntitiesEhsEhsCertificateOptionsDto = {
  certificates?: DomainEntitiesEhsEhsCertificateKindDto[] | null;
  departments?: DomainEntitiesEhsEhsChoiceDto[] | null;
};
export type DomainEntitiesStaffTrainingWithdrawTrainingRecordRequest = {
  reason?: string | null;
};
export type DomainEntitiesEhsEhsOwnCertificateDto = {
  id?: string;
  skillId?: string;
  certificate?: string | null;
  completedOn?: string;
  expiresOn?: string | null;
  documentNumber?: string | null;
  issuedBy?: string | null;
  state?: DomainEntitiesStaffTrainingTrainingState;
  files?: DomainEntitiesEhsEhsFileDto[] | null;
};
export type DomainEntitiesEhsEhsChecklistUse = 0 | 1 | 2;
export type DomainEntitiesEhsEhsChecklistLineDto = {
  id?: string;
  name?: string | null;
  active?: boolean;
  usedFor?: DomainEntitiesEhsEhsChecklistUse;
  questionCount?: number;
  used?: boolean;
  version?: number;
};
export type DomainEntitiesEhsSaveEhsQuestionRequest = {
  id?: string | null;
  section?: string | null;
  text?: string | null;
  type?: DomainEntitiesEhsEhsQuestionType;
  options?: string[] | null;
  required?: boolean;
};
export type DomainEntitiesEhsSaveEhsChecklistRequest = {
  name?: string | null;
  description?: string | null;
  active?: boolean;
  usedFor?: DomainEntitiesEhsEhsChecklistUse;
  questions?: DomainEntitiesEhsSaveEhsQuestionRequest[] | null;
  version?: number;
};
export type DomainEntitiesEhsEhsQuestionDto = {
  id?: string;
  section?: string | null;
  text?: string | null;
  type?: DomainEntitiesEhsEhsQuestionType;
  options?: string[] | null;
  required?: boolean;
};
export type DomainEntitiesEhsEhsChecklistDto = {
  id?: string;
  name?: string | null;
  active?: boolean;
  usedFor?: DomainEntitiesEhsEhsChecklistUse;
  questionCount?: number;
  used?: boolean;
  version?: number;
  description?: string | null;
  questions?: DomainEntitiesEhsEhsQuestionDto[] | null;
};
export type DomainEntitiesEhsEhsListKind =
  0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type DomainEntitiesEhsEhsListItemDto = {
  id?: string;
  kind?: DomainEntitiesEhsEhsListKind;
  name?: string | null;
  order?: number;
  active?: boolean;
  used?: boolean;
};
export type DomainEntitiesEhsCreateEhsListItemRequest = {
  kind?: DomainEntitiesEhsEhsListKind;
  name?: string | null;
};
export type DomainEntitiesEhsUpdateEhsListItemRequest = {
  name?: string | null;
  order?: number;
  active?: boolean;
};
export type DomainEntitiesEhsEhsRulesDto = {
  actionsAreChecked?: boolean;
  rootCauseNeeded?: boolean;
  remindDaysBefore?: number;
  repeatOverdueDays?: number;
  tellManagerWhenOverdue?: boolean;
  auditorsNotResponsible?: boolean | null;
  warnLicenceDaysBefore?: number | null;
  remindCheckDaysBefore?: number | null;
  injuryRateHours?: number | null;
  version?: number;
};
export type DomainEntitiesEhsEhsFileOwner = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type DomainEntitiesEhsEhsFindingDto = {
  id?: string;
  title?: string | null;
  description?: string | null;
  type?: DomainEntitiesEhsEhsChoiceDto;
  sites?: DomainEntitiesEhsEhsChoiceDto[] | null;
  cause?: string | null;
  causeTypes?: DomainEntitiesEhsEhsChoiceDto[] | null;
  effect?: string | null;
  effectTypes?: DomainEntitiesEhsEhsChoiceDto[] | null;
  criteria?: string | null;
  recommendation?: string | null;
  questionId?: string | null;
  question?: string | null;
  actionCount?: number;
  files?: DomainEntitiesEhsEhsReportFileDto[] | null;
};
export type DomainEntitiesEhsCreateEhsFindingRequest = {
  title?: string | null;
  description?: string | null;
  typeId?: string;
  siteIds?: string[] | null;
  cause?: string | null;
  causeTypeIds?: string[] | null;
  effect?: string | null;
  effectTypeIds?: string[] | null;
  criteria?: string | null;
  recommendation?: string | null;
  questionId?: string | null;
  version?: number;
  reportId?: string | null;
  inspectionId?: string | null;
};
export type DomainEntitiesEhsSaveEhsFindingRequest = {
  title?: string | null;
  description?: string | null;
  typeId?: string;
  siteIds?: string[] | null;
  cause?: string | null;
  causeTypeIds?: string[] | null;
  effect?: string | null;
  effectTypeIds?: string[] | null;
  criteria?: string | null;
  recommendation?: string | null;
  questionId?: string | null;
  version?: number;
};
export type DomainEntitiesEhsEhsWorkers = 0 | 1;
export type DomainEntitiesEhsEhsHoursDto = {
  year?: number;
  month?: number;
  siteId?: string;
  site?: string | null;
  workers?: DomainEntitiesEhsEhsWorkers;
  hours?: number;
  people?: number;
  note?: string | null;
  version?: number;
};
export type DomainEntitiesEhsEhsHoursYearDto = {
  year?: number;
  hours?: DomainEntitiesEhsEhsHoursDto[] | null;
  sites?: DomainEntitiesEhsEhsChoiceDto[] | null;
};
export type DomainEntitiesEhsEhsClockedHoursDto = {
  hours?: number;
  people?: number;
  daysWithMissingPunch?: number;
  daysNotUploaded?: number;
};
export type DomainEntitiesEhsSaveEhsHoursRequest = {
  year?: number;
  month?: number;
  siteId?: string;
  workers?: DomainEntitiesEhsEhsWorkers;
  hours?: number;
  people?: number;
  note?: string | null;
  version?: number;
};
export type DomainEntitiesEhsReportEhsRequest = {
  title?: string | null;
  details?: string | null;
  happenedAt?: string;
  siteId?: string;
  exactPlace?: string | null;
  somebodyHurt?: boolean;
  stillDangerous?: boolean;
  reportedForId?: string | null;
  reportedForName?: string | null;
  version?: number;
};
export type DomainEntitiesEhsEhsReportLineDto = {
  id?: string;
  kind?: DomainEntitiesEhsEhsReportKind;
  number?: string | null;
  title?: string | null;
  happenedAt?: string;
  reportedAt?: string;
  reportedBy?: string | null;
  site?: string | null;
  otherSites?: string[] | null;
  types?: string[] | null;
  severity?: string | null;
  somebodyHurt?: boolean;
  stillDangerous?: boolean;
  status?: DomainEntitiesEhsEhsReportStatus;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesEhsEhsReportLineDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesEhsEhsReportLineDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesEhsEhsWorkRelated = 0 | 1 | 2;
export type DomainEntitiesEhsRecordEhsReportRequest = {
  title?: string | null;
  details?: string | null;
  happenedAt?: string;
  siteId?: string;
  exactPlace?: string | null;
  departmentId?: string | null;
  somebodyHurt?: boolean;
  stillDangerous?: boolean;
  typeIds?: string[] | null;
  severityId?: string | null;
  workRelated?: DomainEntitiesEhsEhsWorkRelated;
  rootCause?: string | null;
  notes?: string | null;
  otherSiteIds?: string[] | null;
  version?: number;
  reportedForId?: string | null;
  reportedForName?: string | null;
};
export type DomainEntitiesEhsEhsPersonRole = 0 | 1;
export type DomainEntitiesEhsEhsInjuryOutcome = 0 | 1 | 2 | 3 | 4;
export type DomainEntitiesEhsEhsPersonDto = {
  id?: string;
  role?: DomainEntitiesEhsEhsPersonRole;
  employeeId?: string | null;
  name?: string | null;
  company?: string | null;
  fatal?: boolean;
  contractor?: boolean;
  outcome?: DomainEntitiesEhsEhsInjuryOutcome;
  daysAway?: number;
  daysRestricted?: number;
  injuries?: DomainEntitiesEhsEhsChoiceDto[] | null;
};
export type DomainEntitiesEhsEhsReportDto = {
  id?: string;
  kind?: DomainEntitiesEhsEhsReportKind;
  number?: string | null;
  title?: string | null;
  details?: string | null;
  happenedAt?: string;
  site?: DomainEntitiesEhsEhsChoiceDto;
  otherSites?: DomainEntitiesEhsEhsChoiceDto[] | null;
  exactPlace?: string | null;
  department?: DomainEntitiesEhsEhsChoiceDto;
  reportedBy?: string | null;
  reportedAt?: string;
  reportedFor?: string | null;
  somebodyHurt?: boolean;
  stillDangerous?: boolean;
  types?: DomainEntitiesEhsEhsChoiceDto[] | null;
  severity?: DomainEntitiesEhsEhsChoiceDto;
  workRelated?: DomainEntitiesEhsEhsWorkRelated;
  rootCause?: string | null;
  notes?: string | null;
  status?: DomainEntitiesEhsEhsReportStatus;
  version?: number;
  involvedCount?: number;
  people?: DomainEntitiesEhsEhsPersonDto[] | null;
  injuryDetailsHidden?: boolean;
  files?: DomainEntitiesEhsEhsReportFileDto[] | null;
  missingToClose?: string[] | null;
  closureRequestedAt?: string | null;
  closureRequestedBy?: string | null;
  mayDecideClosure?: boolean;
  closedAt?: string | null;
  closedBy?: string | null;
  statusReason?: string | null;
};
export type DomainEntitiesEhsSaveEhsReportRequest = {
  title?: string | null;
  details?: string | null;
  happenedAt?: string;
  siteId?: string;
  exactPlace?: string | null;
  departmentId?: string | null;
  somebodyHurt?: boolean;
  stillDangerous?: boolean;
  typeIds?: string[] | null;
  severityId?: string | null;
  workRelated?: DomainEntitiesEhsEhsWorkRelated;
  rootCause?: string | null;
  notes?: string | null;
  otherSiteIds?: string[] | null;
  version?: number;
};
export type DomainEntitiesEhsSaveEhsInvolvedRequest = {
  employeeId?: string | null;
  name?: string | null;
  company?: string | null;
  version?: number;
  injuryTypeIds?: string[] | null;
  fatal?: boolean;
  contractor?: boolean | null;
  outcome?: DomainEntitiesEhsEhsInjuryOutcome;
  daysAway?: number | null;
  daysRestricted?: number | null;
};
export type DomainEntitiesEhsEhsCurrencyChoiceDto = {
  id?: string;
  name?: string | null;
  symbol?: string | null;
};
export type DomainEntitiesEhsEhsIncidentCostDto = {
  id?: string;
  title?: string | null;
  type?: DomainEntitiesEhsEhsChoiceDto;
  currency?: DomainEntitiesEhsEhsCurrencyChoiceDto;
  date?: string;
  rate?: number;
  quantity?: number;
  total?: number;
  notes?: string | null;
  actionId?: string | null;
  action?: string | null;
};
export type DomainEntitiesEhsEhsCostTotalDto = {
  currency?: DomainEntitiesEhsEhsCurrencyChoiceDto;
  total?: number;
};
export type DomainEntitiesEhsEhsIncidentCostsDto = {
  costs?: DomainEntitiesEhsEhsIncidentCostDto[] | null;
  totals?: DomainEntitiesEhsEhsCostTotalDto[] | null;
};
export type DomainEntitiesEhsSaveEhsIncidentCostRequest = {
  title?: string | null;
  typeId?: string;
  currencyId?: string;
  date?: string;
  rate?: number;
  quantity?: number;
  notes?: string | null;
  actionId?: string | null;
  version?: number;
};
export type DomainEntitiesEhsSaveEhsWitnessRequest = {
  employeeId?: string | null;
  name?: string | null;
  company?: string | null;
  version?: number;
};
export type DomainEntitiesEhsEhsInspectionLineDto = {
  id?: string;
  number?: string | null;
  title?: string | null;
  checklistName?: string | null;
  inspectorId?: string;
  inspector?: string | null;
  sites?: DomainEntitiesEhsEhsChoiceDto[] | null;
  dueDate?: string;
  overdue?: boolean;
  status?: DomainEntitiesEhsEhsInspectionStatus;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesEhsEhsInspectionLineDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesEhsEhsInspectionLineDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesEhsCreateEhsInspectionRequest = {
  title?: string | null;
  siteIds?: string[] | null;
  inspectorId?: string;
  dueDate?: string;
  notes?: string | null;
  checklistId?: string;
};
export type DomainEntitiesEhsEhsInspectionDto = {
  id?: string;
  number?: string | null;
  title?: string | null;
  checklistName?: string | null;
  inspectorId?: string;
  inspector?: string | null;
  sites?: DomainEntitiesEhsEhsChoiceDto[] | null;
  dueDate?: string;
  overdue?: boolean;
  status?: DomainEntitiesEhsEhsInspectionStatus;
  notes?: string | null;
  createdBy?: string | null;
  createdAt?: string;
  submittedAt?: string | null;
  returnReason?: string | null;
  version?: number;
  isMine?: boolean;
  hasFollowUp?: boolean;
  questions?: DomainEntitiesEhsEhsInspectionAnswerDto[] | null;
  files?: DomainEntitiesEhsEhsReportFileDto[] | null;
  missingToClose?: string[] | null;
  closureRequestedAt?: string | null;
  closureRequestedBy?: string | null;
  mayDecideClosure?: boolean;
  closedAt?: string | null;
  closedBy?: string | null;
  statusReason?: string | null;
};
export type DomainEntitiesEhsUpdateEhsInspectionRequest = {
  title?: string | null;
  siteIds?: string[] | null;
  inspectorId?: string;
  dueDate?: string;
  notes?: string | null;
  reason?: string | null;
  version?: number;
};
export type DomainEntitiesEhsEhsAnswerRequest = {
  questionId?: string;
  answer?: string | null;
  choices?: string[] | null;
  comment?: string | null;
};
export type DomainEntitiesEhsSaveEhsAnswersRequest = {
  answers?: DomainEntitiesEhsEhsAnswerRequest[] | null;
  version?: number;
};
export type DomainEntitiesEhsEhsLicenceStatus = 0 | 1 | 2 | 3 | 4;
export type DomainEntitiesEhsEhsLicenceLineDto = {
  id?: string;
  name?: string | null;
  regulation?: DomainEntitiesEhsEhsChoiceDto;
  issuedBy?: DomainEntitiesEhsEhsChoiceDto;
  sites?: DomainEntitiesEhsEhsChoiceDto[] | null;
  responsibleId?: string;
  responsible?: string | null;
  status?: DomainEntitiesEhsEhsLicenceStatus;
  documentNumber?: string | null;
  startsOn?: string | null;
  endsOn?: string | null;
  renewalAppliedOn?: string | null;
  ended?: boolean;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesEhsEhsLicenceLineDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesEhsEhsLicenceLineDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesEhsSaveEhsLicenceRequest = {
  name?: string | null;
  regulationId?: string | null;
  issuedById?: string | null;
  siteIds?: string[] | null;
  responsibleId?: string;
  notes?: string | null;
};
export type DomainEntitiesEhsEhsTypeChoiceDto = {
  id?: string;
  name?: string | null;
  active?: boolean;
};
export type DomainEntitiesEhsEhsLicenceOptionsDto = {
  sites?: DomainEntitiesEhsEhsChoiceDto[] | null;
  governingBodies?: DomainEntitiesEhsEhsTypeChoiceDto[] | null;
  regulations?: DomainEntitiesEhsEhsChoiceDto[] | null;
  people?: DomainEntitiesEhsEhsPersonChoiceDto[] | null;
};
export type DomainEntitiesEhsEhsLicenceTermDto = {
  id?: string;
  documentNumber?: string | null;
  firstDay?: string;
  lastDay?: string | null;
  current?: boolean;
  gapDaysBefore?: number;
  recordedBy?: string | null;
  recordedAt?: string;
  withdrawnAt?: string | null;
  withdrawnBy?: string | null;
  withdrawReason?: string | null;
  files?: DomainEntitiesEhsEhsReportFileDto[] | null;
};
export type DomainEntitiesEhsEhsLicenceDto = {
  id?: string;
  name?: string | null;
  regulation?: DomainEntitiesEhsEhsChoiceDto;
  issuedBy?: DomainEntitiesEhsEhsChoiceDto;
  sites?: DomainEntitiesEhsEhsChoiceDto[] | null;
  responsibleId?: string;
  responsible?: string | null;
  status?: DomainEntitiesEhsEhsLicenceStatus;
  documentNumber?: string | null;
  startsOn?: string | null;
  endsOn?: string | null;
  renewalAppliedOn?: string | null;
  ended?: boolean;
  notes?: string | null;
  renewalNote?: string | null;
  endedAt?: string | null;
  used?: boolean;
  version?: number;
  terms?: DomainEntitiesEhsEhsLicenceTermDto[] | null;
};
export type DomainEntitiesEhsUpdateEhsLicenceRequest = {
  name?: string | null;
  regulationId?: string | null;
  issuedById?: string | null;
  siteIds?: string[] | null;
  responsibleId?: string;
  notes?: string | null;
  version?: number;
};
export type DomainEntitiesEhsCreateEhsLicenceTermRequest = {
  documentNumber?: string | null;
  firstDay?: string;
  lastDay?: string | null;
  version?: number;
};
export type DomainEntitiesEhsEhsRenewalAppliedRequest = {
  day?: string | null;
  note?: string | null;
  version?: number;
};
export type DomainEntitiesEhsSaveEhsObservationPersonRequest = {
  employeeId?: string | null;
  name?: string | null;
  company?: string | null;
  version?: number;
  role?: DomainEntitiesEhsEhsPersonRole;
};
export type DomainEntitiesEhsEhsPrintActionDto = {
  id?: string;
  number?: string | null;
  title?: string | null;
  description?: string | null;
  findingId?: string | null;
  status?: DomainEntitiesEhsEhsActionStatus;
  responsible?: string | null;
  dueDate?: string;
  overdue?: boolean;
  doneAt?: string | null;
  closedAt?: string | null;
  closedBy?: string | null;
  files?: DomainEntitiesEhsEhsReportFileDto[] | null;
};
export type DomainEntitiesEhsEhsReportPrintDto = {
  withInjuryDetails?: boolean;
  filesLeftOut?: boolean;
  findings?: DomainEntitiesEhsEhsFindingDto[] | null;
  actions?: DomainEntitiesEhsEhsPrintActionDto[] | null;
  report?: DomainEntitiesEhsEhsReportDto;
  costs?: DomainEntitiesEhsEhsIncidentCostsDto;
};
export type DomainEntitiesEhsPrintEhsRequest = {
  withInjuryDetails?: boolean;
  withCosts?: boolean;
};
export type DomainEntitiesEhsEhsInspectionPrintDto = {
  withInjuryDetails?: boolean;
  filesLeftOut?: boolean;
  findings?: DomainEntitiesEhsEhsFindingDto[] | null;
  actions?: DomainEntitiesEhsEhsPrintActionDto[] | null;
  inspection?: DomainEntitiesEhsEhsInspectionDto;
};
export type DomainEntitiesEhsEhsAuditPrintDto = {
  withInjuryDetails?: boolean;
  filesLeftOut?: boolean;
  findings?: DomainEntitiesEhsEhsFindingDto[] | null;
  actions?: DomainEntitiesEhsEhsPrintActionDto[] | null;
  audit?: DomainEntitiesEhsEhsAuditDto;
};
export type DomainEntitiesEhsEhsRegulationStatus = 0 | 1 | 2 | 3 | 4;
export type DomainEntitiesEhsEhsRegulationLineDto = {
  id?: string;
  reference?: string | null;
  title?: string | null;
  types?: DomainEntitiesEhsEhsChoiceDto[] | null;
  governingBody?: DomainEntitiesEhsEhsChoiceDto;
  sites?: DomainEntitiesEhsEhsChoiceDto[] | null;
  responsibleId?: string;
  responsible?: string | null;
  status?: DomainEntitiesEhsEhsRegulationStatus;
  lastChecked?: string | null;
  nextCheck?: string | null;
  checkDue?: boolean;
  ended?: boolean;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesEhsEhsRegulationLineDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesEhsEhsRegulationLineDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesEhsSaveEhsRegulationRequest = {
  title?: string | null;
  reference?: string | null;
  typeIds?: string[] | null;
  governingBodyId?: string | null;
  requirements?: string | null;
  siteIds?: string[] | null;
  responsibleId?: string;
  notes?: string | null;
};
export type DomainEntitiesEhsEhsRegulationOptionsDto = {
  sites?: DomainEntitiesEhsEhsChoiceDto[] | null;
  types?: DomainEntitiesEhsEhsTypeChoiceDto[] | null;
  governingBodies?: DomainEntitiesEhsEhsTypeChoiceDto[] | null;
  people?: DomainEntitiesEhsEhsPersonChoiceDto[] | null;
};
export type DomainEntitiesEhsEhsAssessmentResult = 0 | 1 | 2;
export type DomainEntitiesEhsEhsAssessmentDto = {
  id?: string;
  day?: string;
  result?: DomainEntitiesEhsEhsAssessmentResult;
  comment?: string | null;
  nextCheck?: string;
  by?: string | null;
  at?: string;
  mayAddFiles?: boolean;
  files?: DomainEntitiesEhsEhsReportFileDto[] | null;
};
export type DomainEntitiesEhsEhsRegulationDto = {
  id?: string;
  reference?: string | null;
  title?: string | null;
  types?: DomainEntitiesEhsEhsChoiceDto[] | null;
  governingBody?: DomainEntitiesEhsEhsChoiceDto;
  sites?: DomainEntitiesEhsEhsChoiceDto[] | null;
  responsibleId?: string;
  responsible?: string | null;
  status?: DomainEntitiesEhsEhsRegulationStatus;
  lastChecked?: string | null;
  nextCheck?: string | null;
  checkDue?: boolean;
  ended?: boolean;
  requirements?: string | null;
  notes?: string | null;
  endedAt?: string | null;
  expiredLicences?: string[] | null;
  used?: boolean;
  version?: number;
  assessments?: DomainEntitiesEhsEhsAssessmentDto[] | null;
  files?: DomainEntitiesEhsEhsReportFileDto[] | null;
};
export type DomainEntitiesEhsUpdateEhsRegulationRequest = {
  title?: string | null;
  reference?: string | null;
  typeIds?: string[] | null;
  governingBodyId?: string | null;
  requirements?: string | null;
  siteIds?: string[] | null;
  responsibleId?: string;
  notes?: string | null;
  version?: number;
};
export type DomainEntitiesEhsCreateEhsAssessmentRequest = {
  day?: string;
  result?: DomainEntitiesEhsEhsAssessmentResult;
  comment?: string | null;
  nextCheck?: string;
  version?: number;
};
export type DomainEntitiesEhsEhsOwnReportDto = {
  id?: string;
  kind?: DomainEntitiesEhsEhsReportKind;
  number?: string | null;
  title?: string | null;
  details?: string | null;
  happenedAt?: string;
  site?: DomainEntitiesEhsEhsChoiceDto;
  exactPlace?: string | null;
  reportedAt?: string;
  reportedForId?: string | null;
  reportedFor?: string | null;
  somebodyHurt?: boolean;
  stillDangerous?: boolean;
  status?: DomainEntitiesEhsEhsReportStatus;
  version?: number;
  files?: DomainEntitiesEhsEhsReportFileDto[] | null;
};
export type DomainEntitiesEhsFinishEhsActionRequest = {
  comment?: string | null;
  version?: number;
};
export type DomainEntitiesEhsEhsOverviewKindDto = {
  kind?: DomainEntitiesEhsEhsReportKind;
  reported?: number;
  inProgress?: number;
  awaitingClosure?: number;
};
export type DomainEntitiesEhsEhsOverviewInspectionsDto = {
  toDo?: number;
  overdue?: number;
  submitted?: number;
  awaitingClosure?: number;
};
export type DomainEntitiesEhsEhsOverviewDto = {
  kinds?: DomainEntitiesEhsEhsOverviewKindDto[] | null;
  inspections?: DomainEntitiesEhsEhsOverviewInspectionsDto;
  openActions?: number;
  overdueActions?: number;
  actionsToCheck?: number;
};
export type DomainEntitiesEhsEhsOverviewLineDto = {
  id?: string;
  kind?: DomainEntitiesEhsEhsReportKind;
  number?: string | null;
  title?: string | null;
  site?: string | null;
  happenedAt?: string;
  status?: DomainEntitiesEhsEhsReportStatus;
  stillDangerous?: boolean;
  openActions?: number;
  closedActions?: number;
  overdueActions?: number;
};
export type AppUtilsPaginateable601SystemCollectionsGenericIEnumerable601DomainEntitiesEhsEhsOverviewLineDto20Domain20Version100020CultureNeutral20PublicKeyTokenNull20SystemPrivateCoreLib20Version900020CultureNeutral20PublicKeyToken7Cec85D7Bea7798E =
  {
    data?: DomainEntitiesEhsEhsOverviewLineDto[] | null;
    pageIndex?: number;
    pageCount?: number;
    totalRecordCount?: number;
    numberOfPagesToShow?: number;
    startPageIndex?: number;
    stopPageIndex?: number;
  };
export type DomainEntitiesEhsEhsOptionsDto = {
  sites?: DomainEntitiesEhsEhsChoiceDto[] | null;
  departments?: DomainEntitiesEhsEhsChoiceDto[] | null;
  incidentTypes?: DomainEntitiesEhsEhsTypeChoiceDto[] | null;
  observationTypes?: DomainEntitiesEhsEhsTypeChoiceDto[] | null;
  severities?: DomainEntitiesEhsEhsTypeChoiceDto[] | null;
  injuryTypes?: DomainEntitiesEhsEhsTypeChoiceDto[] | null;
  findingTypes?: DomainEntitiesEhsEhsTypeChoiceDto[] | null;
  causeTypes?: DomainEntitiesEhsEhsTypeChoiceDto[] | null;
  effectTypes?: DomainEntitiesEhsEhsTypeChoiceDto[] | null;
  costTypes?: DomainEntitiesEhsEhsTypeChoiceDto[] | null;
  currencies?: DomainEntitiesEhsEhsCurrencyChoiceDto[] | null;
};
export const {
  useGetApiV1EhsActionsQuery,
  useLazyGetApiV1EhsActionsQuery,
  usePostApiV1EhsActionsMutation,
  useGetApiV1EhsActionsOfReportByReportIdQuery,
  useLazyGetApiV1EhsActionsOfReportByReportIdQuery,
  useGetApiV1EhsActionsOfInspectionByInspectionIdQuery,
  useLazyGetApiV1EhsActionsOfInspectionByInspectionIdQuery,
  useGetApiV1EhsActionsOfAuditByAuditIdQuery,
  useLazyGetApiV1EhsActionsOfAuditByAuditIdQuery,
  useGetApiV1EhsActionsOfRegulationByRegulationIdQuery,
  useLazyGetApiV1EhsActionsOfRegulationByRegulationIdQuery,
  useGetApiV1EhsActionsOfLicenceByLicenceIdQuery,
  useLazyGetApiV1EhsActionsOfLicenceByLicenceIdQuery,
  useGetApiV1EhsActionsByIdQuery,
  useLazyGetApiV1EhsActionsByIdQuery,
  usePutApiV1EhsActionsByIdMutation,
  useGetApiV1EhsActionsPeopleQuery,
  useLazyGetApiV1EhsActionsPeopleQuery,
  usePutApiV1EhsActionsByIdCloseMutation,
  usePutApiV1EhsActionsByIdReturnMutation,
  usePutApiV1EhsActionsByIdCancelMutation,
  usePostApiV1EhsActionsByIdCommentsMutation,
  useGetApiV1EhsAuditsQuery,
  useLazyGetApiV1EhsAuditsQuery,
  usePostApiV1EhsAuditsMutation,
  useGetApiV1EhsAuditsByIdQuery,
  useLazyGetApiV1EhsAuditsByIdQuery,
  usePutApiV1EhsAuditsByIdMutation,
  useGetApiV1EhsAuditsByIdHistoryQuery,
  useLazyGetApiV1EhsAuditsByIdHistoryQuery,
  useGetApiV1EhsAuditsChecklistsQuery,
  useLazyGetApiV1EhsAuditsChecklistsQuery,
  useGetApiV1EhsAuditsPeopleQuery,
  useLazyGetApiV1EhsAuditsPeopleQuery,
  usePutApiV1EhsAuditsByIdReturnMutation,
  usePutApiV1EhsAuditsByIdCancelMutation,
  usePutApiV1EhsAuditsByIdRequestClosureMutation,
  usePutApiV1EhsAuditsByIdCloseMutation,
  usePutApiV1EhsAuditsByIdReturnClosureMutation,
  usePutApiV1EhsAuditsByIdReopenMutation,
  useGetApiV1EhsMyWorkAuditsQuery,
  useLazyGetApiV1EhsMyWorkAuditsQuery,
  useGetApiV1EhsMyWorkAuditsByIdQuery,
  useLazyGetApiV1EhsMyWorkAuditsByIdQuery,
  usePutApiV1EhsMyWorkAuditsByIdAnswersMutation,
  usePutApiV1EhsMyWorkAuditsByIdSubmitMutation,
  useGetApiV1EhsCertificatesQuery,
  useLazyGetApiV1EhsCertificatesQuery,
  usePostApiV1EhsCertificatesMutation,
  useGetApiV1EhsCertificatesOptionsQuery,
  useLazyGetApiV1EhsCertificatesOptionsQuery,
  useGetApiV1EhsCertificatesPeopleQuery,
  useLazyGetApiV1EhsCertificatesPeopleQuery,
  usePutApiV1EhsCertificatesByIdWithdrawMutation,
  useGetApiV1EhsMyWorkCertificatesQuery,
  useLazyGetApiV1EhsMyWorkCertificatesQuery,
  useGetApiV1EhsChecklistsQuery,
  useLazyGetApiV1EhsChecklistsQuery,
  usePostApiV1EhsChecklistsMutation,
  useGetApiV1EhsChecklistsByIdQuery,
  useLazyGetApiV1EhsChecklistsByIdQuery,
  usePutApiV1EhsChecklistsByIdMutation,
  useDeleteApiV1EhsChecklistsByIdMutation,
  useGetApiV1EhsChecklistsByIdHistoryQuery,
  useLazyGetApiV1EhsChecklistsByIdHistoryQuery,
  useGetApiV1EhsListsByKindQuery,
  useLazyGetApiV1EhsListsByKindQuery,
  usePostApiV1EhsListsMutation,
  usePutApiV1EhsListsItemsByIdMutation,
  useDeleteApiV1EhsListsItemsByIdMutation,
  useGetApiV1EhsRulesQuery,
  useLazyGetApiV1EhsRulesQuery,
  usePutApiV1EhsRulesMutation,
  usePostApiV1EhsFilesByOwnerAndRecordIdMutation,
  useGetApiV1EhsFilesByIdQuery,
  useLazyGetApiV1EhsFilesByIdQuery,
  useDeleteApiV1EhsFilesByIdMutation,
  useGetApiV1EhsFindingsOfReportByReportIdQuery,
  useLazyGetApiV1EhsFindingsOfReportByReportIdQuery,
  useGetApiV1EhsFindingsOfInspectionByInspectionIdQuery,
  useLazyGetApiV1EhsFindingsOfInspectionByInspectionIdQuery,
  useGetApiV1EhsFindingsOfAuditByAuditIdQuery,
  useLazyGetApiV1EhsFindingsOfAuditByAuditIdQuery,
  usePostApiV1EhsFindingsMutation,
  usePutApiV1EhsFindingsByIdMutation,
  useDeleteApiV1EhsFindingsByIdMutation,
  useGetApiV1EhsHoursByYearQuery,
  useLazyGetApiV1EhsHoursByYearQuery,
  useGetApiV1EhsHoursByYearAndMonthClockedQuery,
  useLazyGetApiV1EhsHoursByYearAndMonthClockedQuery,
  usePutApiV1EhsHoursMutation,
  usePostApiV1EhsIncidentsMutation,
  useGetApiV1EhsIncidentsQuery,
  useLazyGetApiV1EhsIncidentsQuery,
  usePostApiV1EhsIncidentsRecordMutation,
  usePutApiV1EhsIncidentsByIdOwnReportMutation,
  useGetApiV1EhsIncidentsByIdQuery,
  useLazyGetApiV1EhsIncidentsByIdQuery,
  usePutApiV1EhsIncidentsByIdMutation,
  useGetApiV1EhsIncidentsByIdHistoryQuery,
  useLazyGetApiV1EhsIncidentsByIdHistoryQuery,
  usePutApiV1EhsIncidentsByIdStartMutation,
  usePostApiV1EhsIncidentsByIdInvolvedMutation,
  usePutApiV1EhsIncidentsByIdInvolvedAndPersonIdMutation,
  useDeleteApiV1EhsIncidentsByIdInvolvedAndPersonIdMutation,
  useGetApiV1EhsIncidentsByIdCostsQuery,
  useLazyGetApiV1EhsIncidentsByIdCostsQuery,
  usePostApiV1EhsIncidentsByIdCostsMutation,
  usePutApiV1EhsIncidentsByIdCostsAndCostIdMutation,
  useDeleteApiV1EhsIncidentsByIdCostsAndCostIdMutation,
  usePostApiV1EhsIncidentsByIdWitnessesMutation,
  usePutApiV1EhsIncidentsByIdWitnessesAndPersonIdMutation,
  useDeleteApiV1EhsIncidentsByIdWitnessesAndPersonIdMutation,
  usePutApiV1EhsIncidentsByIdRequestClosureMutation,
  usePutApiV1EhsIncidentsByIdCloseMutation,
  usePutApiV1EhsIncidentsByIdReturnMutation,
  usePutApiV1EhsIncidentsByIdReopenMutation,
  usePutApiV1EhsIncidentsByIdCancelMutation,
  useGetApiV1EhsInspectionsQuery,
  useLazyGetApiV1EhsInspectionsQuery,
  usePostApiV1EhsInspectionsMutation,
  useGetApiV1EhsInspectionsByIdQuery,
  useLazyGetApiV1EhsInspectionsByIdQuery,
  usePutApiV1EhsInspectionsByIdMutation,
  useGetApiV1EhsInspectionsByIdHistoryQuery,
  useLazyGetApiV1EhsInspectionsByIdHistoryQuery,
  useGetApiV1EhsInspectionsChecklistsQuery,
  useLazyGetApiV1EhsInspectionsChecklistsQuery,
  useGetApiV1EhsInspectionsPeopleQuery,
  useLazyGetApiV1EhsInspectionsPeopleQuery,
  usePutApiV1EhsInspectionsByIdReturnMutation,
  usePutApiV1EhsInspectionsByIdCancelMutation,
  usePutApiV1EhsInspectionsByIdRequestClosureMutation,
  usePutApiV1EhsInspectionsByIdCloseMutation,
  usePutApiV1EhsInspectionsByIdReturnClosureMutation,
  usePutApiV1EhsInspectionsByIdReopenMutation,
  useGetApiV1EhsMyWorkInspectionsQuery,
  useLazyGetApiV1EhsMyWorkInspectionsQuery,
  useGetApiV1EhsMyWorkInspectionsByIdQuery,
  useLazyGetApiV1EhsMyWorkInspectionsByIdQuery,
  usePutApiV1EhsMyWorkInspectionsByIdAnswersMutation,
  usePutApiV1EhsMyWorkInspectionsByIdSubmitMutation,
  useGetApiV1EhsLicencesQuery,
  useLazyGetApiV1EhsLicencesQuery,
  usePostApiV1EhsLicencesMutation,
  useGetApiV1EhsLicencesOptionsQuery,
  useLazyGetApiV1EhsLicencesOptionsQuery,
  useGetApiV1EhsLicencesByIdQuery,
  useLazyGetApiV1EhsLicencesByIdQuery,
  usePutApiV1EhsLicencesByIdMutation,
  useDeleteApiV1EhsLicencesByIdMutation,
  useGetApiV1EhsLicencesByIdHistoryQuery,
  useLazyGetApiV1EhsLicencesByIdHistoryQuery,
  usePutApiV1EhsLicencesByIdEndMutation,
  usePutApiV1EhsLicencesByIdResumeMutation,
  usePostApiV1EhsLicencesByIdTermsMutation,
  usePutApiV1EhsLicencesByIdRenewalAppliedMutation,
  usePutApiV1EhsLicencesByIdTermsAndTermIdWithdrawMutation,
  usePostApiV1EhsObservationsMutation,
  useGetApiV1EhsObservationsQuery,
  useLazyGetApiV1EhsObservationsQuery,
  usePostApiV1EhsObservationsRecordMutation,
  usePutApiV1EhsObservationsByIdOwnReportMutation,
  useGetApiV1EhsObservationsByIdQuery,
  useLazyGetApiV1EhsObservationsByIdQuery,
  usePutApiV1EhsObservationsByIdMutation,
  useGetApiV1EhsObservationsByIdHistoryQuery,
  useLazyGetApiV1EhsObservationsByIdHistoryQuery,
  usePutApiV1EhsObservationsByIdStartMutation,
  usePutApiV1EhsObservationsByIdMakeIncidentMutation,
  usePostApiV1EhsObservationsByIdPeopleMutation,
  usePutApiV1EhsObservationsByIdPeopleAndPersonIdMutation,
  useDeleteApiV1EhsObservationsByIdPeopleAndPersonIdMutation,
  usePutApiV1EhsObservationsByIdRequestClosureMutation,
  usePutApiV1EhsObservationsByIdCloseMutation,
  usePutApiV1EhsObservationsByIdReturnMutation,
  usePutApiV1EhsObservationsByIdReopenMutation,
  usePutApiV1EhsObservationsByIdCancelMutation,
  usePostApiV1EhsIncidentsByIdPrintMutation,
  usePostApiV1EhsObservationsByIdPrintMutation,
  usePostApiV1EhsInspectionsByIdPrintMutation,
  usePostApiV1EhsAuditsByIdPrintMutation,
  useGetApiV1EhsRegulationsQuery,
  useLazyGetApiV1EhsRegulationsQuery,
  usePostApiV1EhsRegulationsMutation,
  useGetApiV1EhsRegulationsOptionsQuery,
  useLazyGetApiV1EhsRegulationsOptionsQuery,
  useGetApiV1EhsRegulationsByIdQuery,
  useLazyGetApiV1EhsRegulationsByIdQuery,
  usePutApiV1EhsRegulationsByIdMutation,
  useDeleteApiV1EhsRegulationsByIdMutation,
  useGetApiV1EhsRegulationsByIdHistoryQuery,
  useLazyGetApiV1EhsRegulationsByIdHistoryQuery,
  usePutApiV1EhsRegulationsByIdEndMutation,
  usePutApiV1EhsRegulationsByIdResumeMutation,
  usePostApiV1EhsRegulationsByIdAssessmentsMutation,
  useGetApiV1EhsMyWorkReportsQuery,
  useLazyGetApiV1EhsMyWorkReportsQuery,
  useGetApiV1EhsMyWorkReportsByIdQuery,
  useLazyGetApiV1EhsMyWorkReportsByIdQuery,
  useGetApiV1EhsMyWorkActionsQuery,
  useLazyGetApiV1EhsMyWorkActionsQuery,
  usePutApiV1EhsMyWorkActionsByIdStartMutation,
  usePutApiV1EhsMyWorkActionsByIdDoneMutation,
  usePostApiV1EhsMyWorkActionsByIdCommentsMutation,
  useGetApiV1EhsOverviewQuery,
  useLazyGetApiV1EhsOverviewQuery,
  useGetApiV1EhsOverviewRecordsQuery,
  useLazyGetApiV1EhsOverviewRecordsQuery,
  useGetApiV1EhsOptionsQuery,
  useLazyGetApiV1EhsOptionsQuery,
  useGetApiV1EhsPeopleQuery,
  useLazyGetApiV1EhsPeopleQuery,
} = injectedRtkApi;
