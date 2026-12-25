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
} = injectedRtkApi;
