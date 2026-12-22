import { useState } from "react";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useGenerateInvoiceMutation, useGeneratePfiMutation } from "../api/commercial-transaction-api";
import { commercialAudit, commercialKeys, type TransactionSummary } from "../lib/commercial-transactions";

export type DirectStep = "pfi" | "invoice";
const titles: Record<DirectStep, string> = { pfi: "PFI generated", invoice: "Invoice generated" };

/** The process document's buttons act at once: generating the PFI or invoice needs no confirmation. */
export function useCommercialStep(transaction: TransactionSummary) {
  const [pfi] = useGeneratePfiMutation();
  const [invoice] = useGenerateInvoiceMutation();
  const pfiAccess = usePermissionAction(commercialKeys.generatePfi);
  const invoiceAccess = usePermissionAction(commercialKeys.generateInvoice);
  const [busy, setBusy] = useState<DirectStep | null>(null);
  const run = async (step: DirectStep) => {
    const denied = (step === "pfi" ? pfiAccess : invoiceAccess).check();
    if (denied) { toast.error(denied); return; }
    setBusy(step);
    const args = { ...commercialAudit, id: transaction.id, domainEntitiesCommercialTransactionsCommercialTransactionStepRequest: { version: transaction.version } };
    const result = step === "pfi" ? await pfi(args) : await invoice(args);
    setBusy(null);
    if ("error" in result) { toast.error(apiErrorMessage(result.error)); return; }
    const code = result.data && typeof result.data === "object" && "code" in result.data ? result.data.code : null;
    toast.success(code ? `${titles[step]}: ${code}` : `${transaction.code}: ${titles[step]}`);
  };
  return { busy, run };
}
