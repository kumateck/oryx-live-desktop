import { api } from "../base-api";
const injectedRtkApi = api.injectEndpoints({
  endpoints: (build) => ({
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
export type DomainEntitiesEhsEhsListKind = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type DomainEntitiesEhsEhsListItemDto = {
  id?: string;
  kind?: DomainEntitiesEhsEhsListKind;
  name?: string | null;
  order?: number;
  active?: boolean;
  used?: boolean;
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
  version?: number;
};
export type DomainEntitiesEhsEhsFileDto = {
  id?: string;
  name?: string | null;
  contentType?: string | null;
  size?: number;
  showsInjury?: boolean;
};
export type DomainEntitiesEhsEhsFileOwner = 0 | 1 | 2 | 3;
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
export type DomainEntitiesEhsEhsReportKind = 0 | 1;
export type DomainEntitiesEhsEhsReportStatus = 0 | 1 | 2 | 3 | 4;
export type DomainEntitiesEhsEhsReportLineDto = {
  id?: string;
  kind?: DomainEntitiesEhsEhsReportKind;
  number?: string | null;
  title?: string | null;
  happenedAt?: string;
  reportedAt?: string;
  reportedBy?: string | null;
  site?: string | null;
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
export type DomainEntitiesEhsEhsChoiceDto = {
  id?: string;
  name?: string | null;
};
export type DomainEntitiesEhsEhsWorkRelated = 0 | 1 | 2;
export type DomainEntitiesEhsEhsPersonRole = 0 | 1;
export type DomainEntitiesEhsEhsPersonDto = {
  id?: string;
  role?: DomainEntitiesEhsEhsPersonRole;
  employeeId?: string | null;
  name?: string | null;
  company?: string | null;
  fatal?: boolean;
  injuries?: DomainEntitiesEhsEhsChoiceDto[] | null;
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
export type DomainEntitiesEhsEhsReportDto = {
  id?: string;
  kind?: DomainEntitiesEhsEhsReportKind;
  number?: string | null;
  title?: string | null;
  details?: string | null;
  happenedAt?: string;
  site?: DomainEntitiesEhsEhsChoiceDto;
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
  version?: number;
};
export type DomainEntitiesEhsEhsHistoryDto = {
  id?: string;
  change?: string | null;
  oldValue?: string | null;
  newValue?: string | null;
  reason?: string | null;
  by?: string | null;
  at?: string;
};
export type DomainEntitiesEhsEhsVersionRequest = {
  version?: number;
};
export type DomainEntitiesEhsSaveEhsInvolvedRequest = {
  employeeId?: string | null;
  name?: string | null;
  company?: string | null;
  version?: number;
  injuryTypeIds?: string[] | null;
  fatal?: boolean;
};
export type DomainEntitiesEhsSaveEhsWitnessRequest = {
  employeeId?: string | null;
  name?: string | null;
  company?: string | null;
  version?: number;
};
export type DomainEntitiesEhsSaveEhsObservationPersonRequest = {
  employeeId?: string | null;
  name?: string | null;
  company?: string | null;
  version?: number;
  role?: DomainEntitiesEhsEhsPersonRole;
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
export type DomainEntitiesEhsEhsTypeChoiceDto = {
  id?: string;
  name?: string | null;
  active?: boolean;
};
export type DomainEntitiesEhsEhsOptionsDto = {
  sites?: DomainEntitiesEhsEhsChoiceDto[] | null;
  departments?: DomainEntitiesEhsEhsChoiceDto[] | null;
  incidentTypes?: DomainEntitiesEhsEhsTypeChoiceDto[] | null;
  observationTypes?: DomainEntitiesEhsEhsTypeChoiceDto[] | null;
  severities?: DomainEntitiesEhsEhsTypeChoiceDto[] | null;
  injuryTypes?: DomainEntitiesEhsEhsTypeChoiceDto[] | null;
};
export type DomainEntitiesEhsEhsPersonChoiceDto = {
  id?: string;
  name?: string | null;
  department?: string | null;
};
export const {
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
  usePostApiV1EhsIncidentsMutation,
  useGetApiV1EhsIncidentsQuery,
  useLazyGetApiV1EhsIncidentsQuery,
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
  usePostApiV1EhsIncidentsByIdWitnessesMutation,
  usePutApiV1EhsIncidentsByIdWitnessesAndPersonIdMutation,
  useDeleteApiV1EhsIncidentsByIdWitnessesAndPersonIdMutation,
  usePostApiV1EhsObservationsMutation,
  useGetApiV1EhsObservationsQuery,
  useLazyGetApiV1EhsObservationsQuery,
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
  useGetApiV1EhsMyWorkReportsQuery,
  useLazyGetApiV1EhsMyWorkReportsQuery,
  useGetApiV1EhsMyWorkReportsByIdQuery,
  useLazyGetApiV1EhsMyWorkReportsByIdQuery,
  useGetApiV1EhsOptionsQuery,
  useLazyGetApiV1EhsOptionsQuery,
  useGetApiV1EhsPeopleQuery,
  useLazyGetApiV1EhsPeopleQuery,
} = injectedRtkApi;
