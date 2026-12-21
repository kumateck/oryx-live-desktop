import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { usePostApiV1FinishedGoodsAllocationsByIdReviseMutation } from "../api/goods-api";
import { audit } from "../lib/dispatch";
import type { Allocation } from "../schemas/dispatch-schema";

export const revisePackingListKey = "CanReviseFinishedGoodsPackingList";
const schema = z.object({ evidence: z.string() });
type Values = z.infer<typeof schema>;
const fields: WizardField<Values>[] = [{ type: InputTypes.TEXTAREA, name: "evidence", label: "Unloading and count-back evidence", required: true }];

/** Retires a packing list the customer's changed order no longer matches, so fulfilment starts again from a new one. */
export function RevisePackingListDialog({ allocation, onClose }: { allocation: Allocation; onClose: () => void }) {
  const permission = usePermissionAction(revisePackingListKey);
  const [message, setMessage] = useState("");
  const [revise, revising] = usePostApiV1FinishedGoodsAllocationsByIdReviseMutation();
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { evidence: "" } });
  const submit = form.handleSubmit(async ({ evidence }) => {
    const denied = permission.check();
    if (denied) { setMessage(denied); return; }
    setMessage("");
    const result = await revise({ ...audit, id: allocation.id, domainEntitiesFinishedGoodsRecallEvidenceRequest: { evidence } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    onClose();
  });
  return <FormDialog allowed={permission.allowed} title={`Revise packing list · ${allocation.orderCode ?? "order"}`}
    description="The customer's order changed. This voids the list's unpaid invoice and its waybills, returns its packs to their batches and retires it. Fulfilment then starts again from a new packing list. Any increase must still be in stock, or the list is kept."
    form={form} fields={fields} submitLabel="Revise packing list" busy={revising.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}
