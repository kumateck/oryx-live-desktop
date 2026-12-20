import { useState } from "react";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { utcBoundary } from "@/shared/format/date-boundary";
import { useCreateQuotationMutation, useUpdateQuotationMutation } from "../api/quotation-api";
import { audit, quotationPermissions } from "../lib/quotations";
import type { QuotationFormValues } from "../schemas/quotation-schema";

export type SaveKind = "draft" | "submit" | "changes";

/**
 * Saves the quotation form: a new or draft quotation as a draft or submitted, or a submitted quotation's changes.
 * Each save checks its own key just before it is sent. Returns the saved quotation's id, or the reason it failed.
 */
export function useQuotationSave(quotationId: string | null) {
  const [create, creating] = useCreateQuotationMutation();
  const [update, updating] = useUpdateQuotationMutation();
  const [message, setMessage] = useState("");
  const draft = usePermissionAction(quotationPermissions.create);
  const submit = usePermissionAction({ kind: "all", permissions: [quotationPermissions.create, quotationPermissions.submit] });
  const changes = usePermissionAction(quotationPermissions.editSubmitted);
  const save = async (values: QuotationFormValues, kind: SaveKind): Promise<string | null> => {
    setMessage("");
    const denied = (kind === "draft" ? draft : kind === "submit" ? submit : changes).check();
    if (denied) { setMessage(denied); return null; }
    if (!values.customer || !values.quotationDate || !values.requiredDeliveryDate) return null;
    const body = {
      customerId: values.customer.value, quotationDate: utcBoundary(values.quotationDate), requiredDeliveryDate: utcBoundary(values.requiredDeliveryDate),
      notes: values.notes.trim() || null, submit: kind === "submit",
      lines: values.lines.flatMap((line) => line.product && line.packing ? [{ productId: line.product.value, productPackingId: line.packing.value,
        shippers: line.perShipper > 0 && Number.isFinite(line.shippers) ? line.shippers : 0, loose: Number.isFinite(line.loose) ? line.loose : 0 }] : []),
    };
    const result = quotationId
      ? await update({ ...audit, id: quotationId, domainEntitiesCustomersSaveCrmQuotationRequest: body })
      : await create({ ...audit, domainEntitiesCustomersSaveCrmQuotationRequest: body });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return null; }
    return result.data.id ?? quotationId;
  };
  return { save, message, saving: creating.isLoading || updating.isLoading, allowed: { draft: draft.allowed, submit: submit.allowed, changes: changes.allowed } };
}
