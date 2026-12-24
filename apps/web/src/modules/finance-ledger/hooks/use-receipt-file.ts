import type { AttachedFile } from "@/shared/attachments/file-type";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useOpenExpenseReceiptMutation } from "../api/expense-receipts-api";
import type { Receipt } from "../lib/expenses";
import type { LedgerCompany } from "../lib/ledger";

/** A receipt as a file the shared viewer can open. It is read with the person's own sign-in each time, after the server checked who asks. */
export function useReceiptFile(company: LedgerCompany) {
  const [open] = useOpenExpenseReceiptMutation();
  return (receipt: Receipt): AttachedFile => ({ id: receipt.id, name: receipt.name, link: null, read: async (signal) => {
    signal.throwIfAborted();
    const request = open({ companyId: company.id, id: receipt.id }); const stop = () => request.abort();
    signal.addEventListener("abort", stop, { once: true });
    try {
      const result = await request;
      if ("error" in result) throw new Error(apiErrorMessage(result.error));
      try {
        const file = await fetch(result.data, { signal, credentials: "omit" });
        if (!file.ok) throw new Error("The receipt could not be read. Try again.");
        return await file.blob();
      } finally { URL.revokeObjectURL(result.data); }
    } finally { signal.removeEventListener("abort", stop); }
  } });
}
