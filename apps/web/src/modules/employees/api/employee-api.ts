import { api } from "@/shared/api/base-api";
import { hrApi, type DomainEntitiesEmployeesEmployeeDto, type DomainEntitiesEmployeesUpdateEmployeeStatus } from "@/shared/api/generated/hr";
export { hrApi as employeeApi };
/** `exitDate` is newer than the last API export; drop these additions once the generated types carry it. */
export type Employee = DomainEntitiesEmployeesEmployeeDto & { exitDate?: string | null };
export type EmployeeStatusChange = DomainEntitiesEmployeesUpdateEmployeeStatus & { exitDate?: string };
const changed = (_result: unknown, error: unknown, arg: { id: string }) => error ? [] : [{ type: "employee" as const, id: arg.id }, { type: "employee" as const, id: "LIST" }];
/** Bank and identity numbers are saved on their own, each with its own permission. */
export const employeeNumbersApi = api.injectEndpoints({ endpoints: (build) => ({
  saveEmployeeBankDetails: build.mutation<void, { id: string; bankAccountNumber: string | null }>({
    query: ({ id, ...body }) => ({ url: `/api/v1/employee/${encodeURIComponent(id)}/bank-details`, method: "PUT", body, headers: { Module: "HR Management", SubModule: "Employee management" } }), invalidatesTags: changed,
  }),
  saveEmployeeIdentityNumbers: build.mutation<void, { id: string; ssnitNumber: string | null; ghanaCardNumber: string | null }>({
    query: ({ id, ...body }) => ({ url: `/api/v1/employee/${encodeURIComponent(id)}/identity-numbers`, method: "PUT", body, headers: { Module: "HR Management", SubModule: "Employee management" } }), invalidatesTags: changed,
  }),
}) });
export const employeeFileApi = api.injectEndpoints({ endpoints: (build) => ({
  uploadEmployeePhoto: build.mutation<void, { id: string; file: File }>({
    query: ({ id, file }) => { const body = new FormData(); body.append("files", file, file.name); return { url: `/api/v1/file/Employee/${encodeURIComponent(id)}`, method: "POST", body, headers: { Module: "HR Management", SubModule: "Employee photograph" } }; },
    invalidatesTags: (_result, error, arg) => error ? [] : [{ type: "employee", id: arg.id }],
  }),
}) });
