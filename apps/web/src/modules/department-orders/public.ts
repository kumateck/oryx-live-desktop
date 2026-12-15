// The department order module's contract for other modules.
export { generateDepartmentOrdersPath } from "./lib/department-orders";
export { useGetApiV1DepartmentProductionOrdersQuery, useLazyGetApiV1DepartmentProductionOrdersByIdQuery } from "./api/department-order-api";
export { departmentOrderRowsSchema, departmentOrderSchema, type DepartmentOrder, type DepartmentOrderRow } from "./schemas/department-order-schema";
