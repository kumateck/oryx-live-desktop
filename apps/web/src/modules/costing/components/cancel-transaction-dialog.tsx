import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useCancelCommercialTransactionMutation } from "../api/commercial-transaction-api";
import { cancelSchema, commercialAudit, commercialKeys, type TransactionSummary } from "../lib/commercial-transactions";

type Values = { reason: string };
const fields: readonly WizardField<Values>[] = [{ type: InputTypes.TEXTAREA, name: "reason", label: "Reason", required: true }];

export function CancelTransactionDialog({ transaction, onClose }: { transaction: TransactionSummary; onClose: () => void }) {
  const permission = usePermissionAction(commercialKeys.cancel);
  const [cancel, cancelling] = useCancelCommercialTransactionMutation();
  const [message, setMessage] = useState("");
  const form = useForm<Values>({ resolver: zodResolver(cancelSchema), defaultValues: { reason: "" } });
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const result = await cancel({ ...commercialAudit, id: transaction.id,
      domainEntitiesCommercialTransactionsCancelCommercialTransactionRequest: { version: transaction.version, reason: values.reason.trim() } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    onClose();
  });
  return <FormDialog allowed={permission.allowed} title={`Cancel ${transaction.code}?`}
    description="Its packing lists return to Pending Packing Lists. The transaction and its prices are kept as a record."
    form={form} fields={fields} columns="grid-cols-1" submitLabel="Cancel transaction" busy={cancelling.isLoading} message={message}
    onSubmit={(event) => void submit(event)} onClose={onClose} />;
}
