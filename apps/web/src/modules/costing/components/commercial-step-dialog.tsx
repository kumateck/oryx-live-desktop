import { toast } from "sonner";
import { ConfirmActionDialog, ReasonDialog } from "@/shared/actions";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useApproveCustomerOrderMutation, useGenerateInvoiceMutation, useGeneratePfiMutation, useRejectCustomerOrderMutation,
  useSendPfiMutation } from "../api/commercial-transaction-api";
import { commercialAudit, commercialKeys, type TransactionSummary } from "../lib/commercial-transactions";

export type CommercialStep = "pfi" | "invoice" | "send" | "approve" | "reject";

const copy = {
  pfi: { title: "Generate PFI", confirm: "Generate PFI", busy: "Generating…", require: commercialKeys.generatePfi,
    description: "The proforma invoice is produced from this transaction's stored prices. It is generated once." },
  invoice: { title: "Generate invoice", confirm: "Generate invoice", busy: "Generating…", require: commercialKeys.generateInvoice,
    description: "The invoice is produced from the PFI's prices, before the customer's purchase order. It is generated once." },
  send: { title: "Send PFI", confirm: "Mark PFI as sent", busy: "Saving…", require: commercialKeys.sendPfi,
    description: "Record that the PFI has gone to the customer. Their purchase order can then be recorded against it." },
  approve: { title: "Approve customer order", confirm: "Approve", busy: "Approving…", require: commercialKeys.approve,
    description: "Approve the PFI, invoice, customer PO and packing lists together. The transaction moves to Approved to customer orders." },
} as const;

/** One step of a commercial transaction, confirmed first. Each step sends the version the user saw. */
export function CommercialStepDialog({ step, transaction, onClose }: { step: CommercialStep; transaction: TransactionSummary; onClose: () => void }) {
  const [pfi] = useGeneratePfiMutation();
  const [invoice] = useGenerateInvoiceMutation();
  const [send] = useSendPfiMutation();
  const [approve] = useApproveCustomerOrderMutation();
  const [reject] = useRejectCustomerOrderMutation();
  const base = { ...commercialAudit, id: transaction.id };
  if (step === "reject") return <ReasonDialog title={`Reject ${transaction.code}?`} label="Reason" confirmLabel="Reject" busyLabel="Rejecting…"
    description="The PFI stays sent and the customer's PO can be recorded again. The reason is kept." require={commercialKeys.reject} onClose={onClose}
    onConfirm={async (reason) => {
      const result = await reject({ ...base, domainEntitiesCommercialTransactionsDecideCommercialTransactionRequest: { version: transaction.version, comments: reason } });
      return "error" in result ? apiErrorMessage(result.error) : null;
    }} />;
  const text = copy[step];
  const run = async (): Promise<string | null> => {
    const body = { version: transaction.version };
    const result = step === "pfi" ? await pfi({ ...base, domainEntitiesCommercialTransactionsCommercialTransactionStepRequest: body })
      : step === "invoice" ? await invoice({ ...base, domainEntitiesCommercialTransactionsCommercialTransactionStepRequest: body })
      : step === "send" ? await send({ ...base, domainEntitiesCommercialTransactionsCommercialTransactionStepRequest: body })
      : await approve({ ...base, domainEntitiesCommercialTransactionsDecideCommercialTransactionRequest: { ...body, comments: null } });
    if ("error" in result) return apiErrorMessage(result.error);
    const code = result.data && typeof result.data === "object" && "code" in result.data ? result.data.code : null;
    toast.success(code ? `${text.title}: ${code}` : `${transaction.code}: done`);
    return null;
  };
  return <ConfirmActionDialog title={`${text.title} · ${transaction.code}`} description={text.description} confirmLabel={text.confirm}
    busyLabel={text.busy} destructive={false} require={text.require} onConfirm={run} onClose={onClose} />;
}
