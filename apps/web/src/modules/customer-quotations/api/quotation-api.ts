import { addTags } from "@/shared/api/add-tags";
import { salesApi } from "@/shared/api/generated/sales";

const quotations = { type: "crm/quotation" as const, id: "LIST" };
const productionOrders = { type: "crm/production-order" as const, id: "LIST" };
const orders = { type: "ProductionOrders" as const, id: "all" };
const changed = (_result: unknown, error: unknown) => error ? [] : [quotations, productionOrders, orders];

/** CRM quotations. Every change can move the customer order and the department production orders, so each refreshes them. */
export const quotationApi = salesApi.enhanceEndpoints({ endpoints: {
  getApiV1CrmQuotationsById: (definition) => { definition.providesTags = addTags(definition.providesTags, [quotations]); },
  postApiV1CrmQuotations: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
  putApiV1CrmQuotationsById: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
  deleteApiV1CrmQuotationsById: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
  postApiV1CrmQuotationsByIdCopy: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
  postApiV1CrmQuotationsByIdHold: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
  postApiV1CrmQuotationsByIdRelease: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, changed); },
  getApiV1CrmProductionOrders: (definition) => { definition.providesTags = addTags(definition.providesTags, [productionOrders]); },
  getApiV1CrmProductionOrdersMyDepartment: (definition) => { definition.providesTags = addTags(definition.providesTags, [productionOrders]); },
} });
export const { useGetApiV1CrmQuotationsQuery: useQuotationsQuery, useGetApiV1CrmQuotationsByIdQuery: useQuotationQuery,
  usePostApiV1CrmQuotationsMutation: useCreateQuotationMutation, usePutApiV1CrmQuotationsByIdMutation: useUpdateQuotationMutation,
  useDeleteApiV1CrmQuotationsByIdMutation: useDeleteQuotationMutation, usePostApiV1CrmQuotationsByIdCopyMutation: useCopyQuotationMutation,
  usePostApiV1CrmQuotationsByIdHoldMutation: useHoldQuotationMutation, usePostApiV1CrmQuotationsByIdReleaseMutation: useReleaseQuotationMutation,
  useGetApiV1CrmProductionOrdersQuery: useCompanyProductionOrdersQuery, useGetApiV1CrmProductionOrdersMyDepartmentQuery: useMyDepartmentProductionOrdersQuery,
  useLazyGetApiV1CustomersQuery: useLazyCustomersQuery } = quotationApi;
