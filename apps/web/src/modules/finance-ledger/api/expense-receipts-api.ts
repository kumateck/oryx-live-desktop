import { api } from "@/shared/api/base-api";
import { ledgerAudit } from "../lib/ledger";
import { receiptSchema, type Receipt } from "../lib/expenses";

const headers = { Module: ledgerAudit.expenses.module, SubModule: ledgerAudit.expenses.subModule };
const address = (companyId: string) => `/api/v1/finance-ledger/companies/${encodeURIComponent(companyId)}/expense-receipts`;

/** The upload is multipart and a receipt is a download, which the generated client cannot express. */
export const expenseReceiptsApi = api.injectEndpoints({ endpoints: (build) => ({
  addExpenseReceipt: build.mutation<Receipt, { companyId: string; file: File }>({
    query: ({ companyId, file }) => { const body = new FormData(); body.append("file", file, file.name); return { url: address(companyId), method: "POST", body, headers }; },
    transformResponse: (response: object) => receiptSchema.parse(response),
  }),
  /** Resolves to an object URL for the file; the caller revokes it once used. A receipt is private, so there is no address to share. */
  openExpenseReceipt: build.mutation<string, { companyId: string; id: string }>({
    query: ({ companyId, id }) => ({ url: `${address(companyId)}/${encodeURIComponent(id)}`, headers, responseHandler: (response: Response) => response.blob() }),
    transformResponse: (blob: Blob) => URL.createObjectURL(blob),
  }),
}) });
export const { useAddExpenseReceiptMutation, useOpenExpenseReceiptMutation } = expenseReceiptsApi;
