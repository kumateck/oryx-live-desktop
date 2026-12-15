import { addTags } from "@/shared/api/add-tags";
import { productionApi } from "@/shared/api/generated/production";

const orders = { type: "ProductionOrders" as const, id: "all" };
const customers = { type: "Customers" as const, id: "all" };

export const departmentOrderApi = productionApi.enhanceEndpoints({ endpoints: {
  getApiV1DepartmentProductionOrders: (definition) => { definition.providesTags = addTags(definition.providesTags, [orders]); },
  getApiV1DepartmentProductionOrdersById: (definition) => { definition.providesTags = addTags(definition.providesTags, [orders]); },
  getApiV1DepartmentProductionOrdersSources: (definition) => { definition.providesTags = addTags(definition.providesTags, [orders, customers]); },
  // Generating makes customer orders from quotations and the department orders over them.
  postApiV1DepartmentProductionOrders: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, (_result, error) => error ? [] : [orders, customers]); },
} });
export const { useGetApiV1DepartmentProductionOrdersQuery, useGetApiV1DepartmentProductionOrdersByIdQuery, useLazyGetApiV1DepartmentProductionOrdersByIdQuery, useGetApiV1DepartmentProductionOrdersSourcesQuery,
  usePostApiV1DepartmentProductionOrdersPreviewMutation, usePostApiV1DepartmentProductionOrdersMutation, usePostApiV1ProductionScheduleBatchPlanMutation } = departmentOrderApi;
/** The organisation's departments, a signed-in lookup; production departments are type 0. */
export { useGetApiV1DepartmentQuery } from "@/shared/api/generated/identity";
