import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { usePostLandedCostMutation, usePreviewLandedCostMutation } from "../api/landed-cost-api";
import { costingAudit } from "../lib/costing";
import { airMode, costDetailSchema, landedCostFormSchema, landedCostKeys, localMode, seaMode, type CostDetail, type LandedCostFormValues, type PendingCost } from "../lib/landed-costs";
import { LandedCostCharges, LandedCostLines } from "./landed-cost-lines";

/** Works the cost out first, then posts exactly what was shown. Changing an entry asks for the figures again. */
export function PostLandedCostDialog({ invoice, onClose }: { invoice: PendingCost; onClose: () => void }) {
  const permission = usePermissionAction(landedCostKeys.post);
  const [work, working] = usePreviewLandedCostMutation();
  const [post, posting] = usePostLandedCostMutation();
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState<{ key: string; cost: CostDetail } | null>(null);
  const form = useForm<LandedCostFormValues>({ resolver: zodResolver(landedCostFormSchema),
    defaultValues: { mode: invoice.local ? String(localMode) : "", containers: null, freight: invoice.local ? 0 : invoice.suggestedFreight, insurance: invoice.local ? 0 : invoice.suggestedInsurance } });
  const values = form.watch();
  const sea = values.mode === String(seaMode);
  const shown = preview?.key === JSON.stringify(values) ? preview.cost : null;
  const currency = invoice.currency ? ` (${invoice.currency})` : "";
  // A local invoice needs no entries: it costs its invoice price.
  const fields: WizardField<LandedCostFormValues>[] = invoice.local ? [] : [
    { type: InputTypes.RADIO, name: "mode", label: "Received by", required: true, options: [{ value: String(seaMode), label: "Sea" }, { value: String(airMode), label: "Air" }],
      description: "For air, the free zones fee is entered on the billing sheet." },
    ...(sea ? [{ type: InputTypes.NUMBER, name: "containers", label: "Containers", min: 1, step: 1, required: true,
      description: "20 and 40 foot containers count the same." } satisfies WizardField<LandedCostFormValues>] : []),
    { type: InputTypes.NUMBER, name: "freight", label: `Freight${currency}`, min: 0, required: true, description: "From the purchase order. Check it against the invoice." },
    { type: InputTypes.NUMBER, name: "insurance", label: `Insurance${currency}`, min: 0, required: true },
  ];
  const submit = form.handleSubmit(async (entered) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const body = { ...costingAudit, domainEntitiesCostingLandedCostRequest: { shipmentInvoiceId: invoice.shipmentInvoiceId, mode: invoice.local ? localMode : entered.mode === String(airMode) ? airMode : seaMode,
      containers: entered.mode === String(seaMode) ? entered.containers ?? 0 : 0, freight: entered.freight, insurance: entered.insurance } } as const;
    if (!shown) {
      const result = await work(body);
      if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
      const parsed = costDetailSchema.safeParse(result.data);
      if (parsed.success) setPreview({ key: JSON.stringify(form.getValues()), cost: parsed.data }); else setMessage("The cost could not be read.");
      return;
    }
    const result = await post(body);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Landed cost posted");
    onClose();
  });
  return <FormDialog wide allowed={permission.allowed} title={`Cost invoice ${invoice.invoiceCode ?? ""}`}
    description={invoice.local ? "Local goods cost their invoice price, without tax, delivery or other charges, at the exchange rate of the day they arrived."
      : "Every charge is shared over all the materials on the invoice by value, at the exchange rate of the clearing date."}
    form={form} fields={fields} submitLabel={shown ? "Post landed cost" : "Work out cost"} busy={working.isLoading || posting.isLoading} message={message}
    footnote={shown ? <section aria-label="Worked out cost" className="space-y-3 border-t pt-3"><LandedCostCharges cost={shown} /><LandedCostLines cost={shown} /></section> : null}
    onSubmit={(event) => void submit(event)} onClose={onClose} />;
}
