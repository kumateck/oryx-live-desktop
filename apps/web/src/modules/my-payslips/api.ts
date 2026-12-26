import type { z } from "zod";
import { api } from "@/shared/api/base-api";
import { slipSchema, slipsSchema, type Payslip } from "@/shared/payroll/payslip-contract";

const headers = { Module: "HR Management", SubModule: "My Payslips" };
export const myPayslipsRoot = "/my-payslips";
/** The server decides whose payslips these are, so nobody's name or number is sent. */
export const myPayslipsApi = api.injectEndpoints({
  endpoints: (build) => ({
    myPayslips: build.query<z.infer<typeof slipsSchema>, { page: number; pageSize: number }>({
      query: (params) => ({ url: "/api/v1/payroll/my-payslips", params, headers }), rawResponseSchema: slipsSchema, keepUnusedDataFor: 0,
      catchSchemaFailure: () => ({ status: "CUSTOM_ERROR", error: "The server returned payslips the app could not read." }),
    }),
    myPayslip: build.query<Payslip, string>({
      query: (id) => ({ url: `/api/v1/payroll/my-payslips/${encodeURIComponent(id)}`, headers }), rawResponseSchema: slipSchema, keepUnusedDataFor: 0,
      catchSchemaFailure: () => ({ status: "CUSTOM_ERROR", error: "The server returned a payslip the app could not read." }),
    }),
  }),
});
