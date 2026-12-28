import { api } from "@/shared/api/base-api";
import { ledgerAudit } from "../lib/ledger";
import { uploadAnswerSchema, type UploadAnswer } from "../lib/payroll";

export interface PayrollSheet { companyId: string; requestId: string; kind: number; reference: string; staffGroup: string; periodStart: string; periodEnd: string; payDate: string; currencyId: string; people: number; netPay: number; correctsId: string | null; file: File }

/** The sheet is multipart, which the generated client cannot express. What is shown of the company is read again after it. */
export const payrollSheetsApi = api.injectEndpoints({ endpoints: (build) => ({
  uploadPayrollSheet: build.mutation<UploadAnswer, PayrollSheet>({
    query: ({ companyId, file, correctsId, ...sheet }) => {
      const body = new FormData();
      for (const [name, value] of Object.entries(sheet)) body.append(name, String(value));
      if (correctsId) body.append("correctsId", correctsId);
      body.append("file", file, file.name);
      return { url: `/api/v1/finance-ledger/companies/${encodeURIComponent(companyId)}/payroll/sheets`, method: "POST", body, headers: { Module: ledgerAudit.payroll.module, SubModule: ledgerAudit.payroll.subModule } };
    },
    transformResponse: (response: object) => uploadAnswerSchema.parse(response),
    invalidatesTags: (result, _error, { companyId }) => result?.id ? [{ type: "finance-ledger/company", id: companyId }] : [],
  }),
}) });
export const { useUploadPayrollSheetMutation } = payrollSheetsApi;
